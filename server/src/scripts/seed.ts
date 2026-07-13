/**
 * 种子数据导入脚本
 * 将 data/seed_questions_400.sql 中的题目导入到 SQLite 数据库
 * 运行: npx tsx src/scripts/seed.ts
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

// 直接构建路径，避免 ESM/CJS 兼容问题
const projectRoot = path.resolve(process.cwd(), '..');

const prisma = new PrismaClient();

interface SeedQuestion {
  id: string;
  subject: string;
  knowledgeArea: string;
  difficulty: number;
  type: string;
  year: number;
  chapterOrder: number | null;
  content: any;
  answer: string;
  tags: string | null;
}

function parseSqlValues(sql: string): SeedQuestion[] {
  // 提取 INSERT INTO ... VALUES 后面的内容
  const valuesMatch = sql.match(/INSERT\s+INTO\s+`?questions`?\s*\([^)]+\)\s*VALUES\s*([\s\S]+)/i);
  if (!valuesMatch) {
    console.error('未找到 INSERT VALUES 语句');
    return [];
  }

  const valuesText = valuesMatch[1];
  const questions: SeedQuestion[] = [];

  // 解析每一行 ( 'val1', 'val2', ..., 'valN' ),
  // 处理转义引号、嵌套JSON等问题
  const rowRegex = /\(([^)]*(?:'[^']*'[^)]*)*)\)/g;
  
  // 更好的解析方式：逐字符解析
  let i = 0;
  let inQuote = false;
  let inEscape = false;
  let depth = 0;
  let currentRow = '';
  const rows: string[] = [];

  while (i < valuesText.length) {
    const ch = valuesText[i];
    
    if (inEscape) {
      currentRow += ch;
      inEscape = false;
      i++;
      continue;
    }

    if (ch === '\\') {
      currentRow += ch;
      inEscape = true;
      i++;
      continue;
    }

    if (ch === "'" && !inQuote) {
      inQuote = true;
      currentRow += ch;
      i++;
      continue;
    }

    if (ch === "'" && inQuote) {
      // 检查是否是转义的单引号 ''
      if (i + 1 < valuesText.length && valuesText[i + 1] === "'") {
        currentRow += "''";
        i += 2;
        continue;
      }
      inQuote = false;
      currentRow += ch;
      i++;
      continue;
    }

    if (!inQuote) {
      if (ch === '(') {
        if (depth === 0) {
          // 新行开始
          currentRow = '';
        }
        depth++;
        // 不添加括号到 currentRow
        i++;
        continue;
      }
      if (ch === ')') {
        depth--;
        if (depth === 0) {
          // 行结束
          rows.push(currentRow);
          currentRow = '';
          // 跳过逗号和空白
          while (i + 1 < valuesText.length && /[\s,]/.test(valuesText[i + 1])) {
            i++;
          }
          i++;
          continue;
        }
        // 内层括号，保留
        currentRow += ch;
        i++;
        continue;
      }
    }

    currentRow += ch;
    i++;
  }

  // 解析每一行
  for (const row of rows) {
    const fields = splitRowFields(row);
    if (fields.length < 9) continue;

    const q: SeedQuestion = {
      id: unquote(fields[0]),
      subject: unquote(fields[1]),
      knowledgeArea: unquote(fields[2]),
      difficulty: parseInt(fields[3], 10) || 3,
      type: unquote(fields[4]),
      year: parseInt(fields[5], 10) || 2023,
      chapterOrder: fields[6] === 'NULL' || fields[6] === 'null' ? null : parseInt(fields[6], 10),
      content: parseJson(unquote(fields[7])),
      answer: unquote(fields[8]),
      tags: fields.length > 9 ? unquote(fields[9]) : null,
    };

    questions.push(q);
  }

  return questions;
}

function unquote(s: string): string {
  s = s.trim();
  // 处理 SQL NULL
  if (s === 'NULL' || s === 'null') return '' as any;
  // 去除首尾引号
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    s = s.slice(1, -1);
  }
  // 还原转义引号
  s = s.replace(/\\'/g, "'");
  s = s.replace(/''/g, "'");
  return s;
}

function parseJson(s: string): any {
  try {
    return JSON.parse(s);
  } catch {
    return { stem: s };
  }
}

function splitRowFields(row: string): string[] {
  const fields: string[] = [];
  let i = 0;
  let current = '';
  let inQuote = false;

  while (i < row.length) {
    const ch = row[i];

    if (ch === "'" && !inQuote) {
      inQuote = true;
      current += ch;
      i++;
      continue;
    }

    if (ch === "'" && inQuote) {
      // 转义的单引号
      if (i + 1 < row.length && row[i + 1] === "'") {
        current += "''";
        i += 2;
        continue;
      }
      inQuote = false;
      current += ch;
      i++;
      continue;
    }

    if (ch === ',' && !inQuote) {
      fields.push(current.trim());
      current = '';
      i++;
      continue;
    }

    current += ch;
    i++;
  }

  if (current.trim()) {
    fields.push(current.trim());
  }

  return fields;
}

async function main() {
  console.log('🌱 开始导入种子数据...\n');

  // 读取SQL文件
  const sqlPath = path.resolve(projectRoot, 'data/seed_questions_400.sql');
  const sql = fs.readFileSync(sqlPath, 'utf-8');

  // 解析题目
  const questions = parseSqlValues(sql);
  console.log(`📋 解析到 ${questions.length} 道题目\n`);

  // 清空现有数据
  await prisma.aiExplanation.deleteMany();
  await prisma.errorBook.deleteMany();
  await prisma.userAnswer.deleteMany();
  await prisma.question.deleteMany();
  console.log('🗑️  已清空旧数据');

  // 批量插入（每批50条）
  const batchSize = 50;
  let inserted = 0;

  for (let i = 0; i < questions.length; i += batchSize) {
    const batch = questions.slice(i, i + batchSize);
    await prisma.$transaction(
      batch.map((q) =>
        prisma.question.create({
          data: {
            id: q.id,
            subject: q.subject as any,
            knowledgeArea: q.knowledgeArea,
            difficulty: q.difficulty,
            type: q.type as any,
            year: q.year,
            chapterOrder: q.chapterOrder,
            content: q.content,
            answer: q.answer,
            tags: q.tags,
          },
        })
      )
    );
    inserted += batch.length;
    process.stdout.write(`\r📥 已导入 ${inserted}/${questions.length} 道题目`);
  }

  console.log('\n✅ 种子数据导入完成！');

  // 统计
  const count = await prisma.question.count();
  const areas = await prisma.question.groupBy({
    by: ['knowledgeArea'],
    _count: { id: true },
  });

  console.log(`\n📊 数据库统计:`);
  console.log(`   总题目数: ${count}`);
  console.log(`   知识领域分布:`);
  for (const a of areas) {
    console.log(`     ${a.knowledgeArea}: ${a._count.id} 题`);
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('❌ 导入失败:', e);
  prisma.$disconnect();
  process.exit(1);
});
