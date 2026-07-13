/**
 * 备考计划服务层
 * 处理用户偏好收集、计划生成、任务反馈
 */
import { PrismaClient } from '@prisma/client';
import aiClient from '../ai/client.js';
import {
  buildPlanSystemPrompt,
  buildPlanUserMessage,
  PlanOutputJSON,
  PlanPromptInput,
} from '../ai/prompts/plan.prompt.js';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

/**
 * 保存/更新用户备考偏好
 */
export async function savePreferences(userId: string, data: {
  examType: string;
  targetDate?: string;
  availableMinutesPerDay: number;
  weakAreas: string[];
  learningGoal: string;
}) {
  const pref = await prisma.userPreference.upsert({
    where: { userId },
    create: {
      userId,
      examType: data.examType,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      availableMinutesPerDay: data.availableMinutesPerDay,
      weakAreas: JSON.stringify(data.weakAreas),
      learningGoal: data.learningGoal,
      onboardingCompleted: true,
    },
    update: {
      examType: data.examType,
      targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      availableMinutesPerDay: data.availableMinutesPerDay,
      weakAreas: JSON.stringify(data.weakAreas),
      learningGoal: data.learningGoal,
      onboardingCompleted: true,
      updatedAt: new Date(),
    },
  });
  return pref;
}

/**
 * 获取用户备考偏好
 */
export async function getPreferences(userId: string) {
  const pref = await prisma.userPreference.findUnique({ where: { userId } });
  if (!pref) return null;
  return {
    ...pref,
    weakAreas: JSON.parse(pref.weakAreas) as string[],
  };
}

/**
 * 收集用户数据用于 AI 计划生成
 */
async function collectUserData(userId: string): Promise<PlanPromptInput> {
  const [pref, totalAnswered, correctCount, errorBook, existingPlans, recentFeedback] = await Promise.all([
    prisma.userPreference.findUnique({ where: { userId } }),
    prisma.userAnswer.count({ where: { userId } }),
    prisma.userAnswer.count({ where: { userId, isCorrect: true } }),
    prisma.errorBook.groupBy({
      by: ['knowledgeArea'],
      where: { userId, status: 'ACTIVE' },
      _count: true,
    }),
    prisma.studyPlan.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 7,
      select: {
        date: true,
        status: true,
        totalTaskCount: true,
        completedTaskCount: true,
        tasks: { select: { type: true, completed: true, feedback: true, knowledgeArea: true } },
      },
    }),
    // 获取最近3天的任务反馈
    (async () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      const tasks = await prisma.studyTask.findMany({
        where: {
          plan: { userId, date: { gte: threeDaysAgo } },
          feedback: { not: null },
        },
        select: { feedback: true, knowledgeArea: true },
      });
      const grouped: Record<string, { feedback: string; area: string; count: number }> = {};
      for (const t of tasks) {
        const key = `${t.feedback}_${t.knowledgeArea || '未知'}`;
        if (!grouped[key]) grouped[key] = { feedback: t.feedback!, area: t.knowledgeArea || '未知', count: 0 };
        grouped[key].count++;
      }
      return Object.values(grouped);
    })(),
  ]);

  if (!pref) throw new Error('尚未完成备考偏好设置');

  const weakAreas = JSON.parse(pref.weakAreas) as string[];
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  // 错题最严重的领域 Top3
  const topWeakAreas = errorBook
    .sort((a, b) => b._count - a._count)
    .slice(0, 3)
    .map(e => ({
      area: e.knowledgeArea,
      count: e._count,
      accuracy: 0, // 领域级正确率后续可细化
    }));

  // 最近7天是否有计划
  const hasRecentPlan = existingPlans.length > 0;

  // 最近计划中未完成的任务类型
  const uncompletedTypes = existingPlans
    .filter(p => p.status === 'ACTIVE' || p.status === 'PARTIAL')
    .flatMap(p => p.tasks.filter(t => !t.completed))
    .map(t => t.type);

  const learningDays = existingPlans.length > 0
    ? existingPlans.length
    : Math.max(1, Math.ceil(totalAnswered / 30));

  return {
    examType: pref.examType,
    targetDate: pref.targetDate?.toISOString(),
    availableMinutesPerDay: pref.availableMinutesPerDay,
    weakAreas,
    learningGoal: pref.learningGoal,
    totalAnswered,
    accuracy,
    topWeakAreas,
    recentFeedback: recentFeedback.length > 0 ? recentFeedback : undefined,
    hasRecentPlan,
    uncompletedTypes: [...new Set(uncompletedTypes)],
    learningDays,
  };
}

/**
 * 生成今日备考计划（AI驱动）
 */
export async function generateTodayPlan(userId: string): Promise<any> {
  // 1. 检查今日是否已有计划
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const existingPlan = await prisma.studyPlan.findFirst({
    where: { userId, date: { gte: today, lt: tomorrow } },
    include: { tasks: { orderBy: { order: 'asc' } } },
  });

  if (existingPlan) {
    return existingPlan;
  }

  // 2. 收集用户数据
  let userData: PlanPromptInput;
  try {
    userData = await collectUserData(userId);
  } catch (e: any) {
    if (e.message === '尚未完成备考偏好设置') throw e;
    // 降级：如果没有偏好数据，使用默认值
    userData = {
      examType: '信息系统项目管理师',
      availableMinutesPerDay: 60,
      weakAreas: ['整合管理', '范围管理'],
      learningGoal: 'PASS',
      totalAnswered: 0,
      accuracy: 0,
      topWeakAreas: [],
      hasRecentPlan: false,
      learningDays: 1,
    };
  }

  // 3. 调用 AI 生成计划
  let planJson: PlanOutputJSON;
  try {
    const messages = [
      { role: 'system' as const, content: buildPlanSystemPrompt() },
      { role: 'user' as const, content: buildPlanUserMessage(userData) },
    ];

    const result = await aiClient.complete({
      messages,
      temperature: 0.8,
      maxTokens: 2000,
      timeoutMs: 30000,
    });

    planJson = JSON.parse(result.content);
  } catch (e: any) {
    logger.error('[Plan] AI 生成计划失败，使用模板计划', e.message);
    // 降级：使用模板计划
    planJson = generateTemplatePlan(userData);
  }

  // 4. 存入数据库
  const plan = await prisma.studyPlan.create({
    data: {
      userId,
      date: today,
      status: 'ACTIVE',
      aiGenerated: planJson as any,
      overview: planJson.overview,
      focusTip: planJson.focusTip,
      totalEstimatedMinutes: planJson.totalEstimatedMinutes,
      totalTaskCount: planJson.tasks.length,
      tasks: {
        create: planJson.tasks.map(t => ({
          type: t.type as any,
          title: t.title,
          description: t.description,
          knowledgeArea: t.knowledgeArea,
          estimatedMinutes: t.estimatedMinutes,
          questionCount: t.questionCount,
          order: t.order,
        })),
      },
    },
    include: { tasks: { orderBy: { order: 'asc' } } },
  });

  return plan;
}

/**
 * 获取今日计划
 */
export async function getTodayPlan(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return prisma.studyPlan.findFirst({
    where: { userId, date: { gte: today, lt: tomorrow } },
    include: { tasks: { orderBy: { order: 'asc' } } },
  });
}

/**
 * 获取历史计划列表
 */
export async function getPlanHistory(userId: string, limit = 7) {
  return prisma.studyPlan.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: limit,
    include: { tasks: { orderBy: { order: 'asc' } } },
  });
}

/**
 * 完成任务打卡
 */
export async function completeTask(taskId: string, userId: string, actualMinutes?: number) {
  const task = await prisma.studyTask.findFirst({
    where: { id: taskId },
    include: { plan: true },
  });

  if (!task || task.plan.userId !== userId) {
    throw new Error('任务不存在或无权操作');
  }

  const updated = await prisma.studyTask.update({
    where: { id: taskId },
    data: { completed: true, completedAt: new Date(), actualMinutes: actualMinutes || task.estimatedMinutes },
  });

  // 更新计划的计数
  const planTasks = await prisma.studyTask.count({
    where: { planId: task.planId, completed: true },
  });

  const planStatus = planTasks === task.plan.totalTaskCount ? 'COMPLETED' : 'ACTIVE';

  await prisma.studyPlan.update({
    where: { id: task.planId },
    data: { completedTaskCount: planTasks, status: planStatus as any },
  });

  return updated;
}

/**
 * 提交任务反馈（自适应调整）
 */
export async function submitTaskFeedback(taskId: string, userId: string, feedback: 'TOO_EASY' | 'TOO_HARD' | 'JUST_RIGHT') {
  const task = await prisma.studyTask.findFirst({
    where: { id: taskId },
    include: { plan: true },
  });

  if (!task || task.plan.userId !== userId) {
    throw new Error('任务不存在或无权操作');
  }

  return prisma.studyTask.update({
    where: { id: taskId },
    data: { feedback: feedback as any },
  });
}

/**
 * 降级模板：当 AI 不可用时生成基础计划
 */
function generateTemplatePlan(data: PlanPromptInput): PlanOutputJSON {
  const { weakAreas, availableMinutesPerDay, accuracy, learningDays } = data;
  const primaryWeak = weakAreas[0] || '整合管理';
  const secondaryWeak = weakAreas[1] || '范围管理';

  const isNewUser = learningDays <= 2;
  const isStruggling = accuracy < 60;

  const tasks: PlanOutputJSON['tasks'] = [];
  let remainingMinutes = availableMinutesPerDay;

  if (isNewUser) {
    // 新用户：从薄弱领域开始学习+练习
    const studyMin = Math.min(25, Math.round(remainingMinutes * 0.4));
    const practiceMin = Math.min(20, Math.round(remainingMinutes * 0.4));
    const reviewMin = remainingMinutes - studyMin - practiceMin;

    tasks.push({ order: 1, type: 'STUDY', title: `${primaryWeak} - 基础概念学习`, description: `学习${primaryWeak}领域的核心概念和关键知识点`, knowledgeArea: primaryWeak, estimatedMinutes: studyMin, questionCount: Math.round(studyMin / 5 * 3) });
    tasks.push({ order: 2, type: 'PRACTICE', title: `${primaryWeak} - 随堂练习`, description: `完成${primaryWeak}相关的单选题，巩固刚才学习的内容`, knowledgeArea: primaryWeak, estimatedMinutes: practiceMin, questionCount: Math.round(practiceMin / 5 * 5) });
    if (reviewMin >= 5) {
      tasks.push({ order: 3, type: 'REVIEW', title: `今日知识点回顾`, description: `回顾今天学习的${primaryWeak}关键知识点，整理笔记`, knowledgeArea: primaryWeak, estimatedMinutes: reviewMin, questionCount: Math.round(reviewMin / 5 * 3) });
    }
  } else if (isStruggling) {
    // 正确率低：复习为主
    const reviewMin = Math.min(30, Math.round(remainingMinutes * 0.5));
    const practiceMin = Math.round(remainingMinutes * 0.35);
    const studyMin = remainingMinutes - reviewMin - practiceMin;

    tasks.push({ order: 1, type: 'REVIEW', title: `${primaryWeak} - 错题回顾`, description: `复习${primaryWeak}的错题，重新理解错误原因`, knowledgeArea: primaryWeak, estimatedMinutes: reviewMin, questionCount: Math.round(reviewMin / 5 * 4) });
    tasks.push({ order: 2, type: 'PRACTICE', title: `${primaryWeak} - 针对性刷题`, description: `针对${primaryWeak}易错题型进行强化训练`, knowledgeArea: primaryWeak, estimatedMinutes: practiceMin, questionCount: Math.round(practiceMin / 5 * 5) });
    if (studyMin >= 5) {
      tasks.push({ order: 3, type: 'STUDY', title: `${secondaryWeak} - 新知识预览`, description: `简要了解${secondaryWeak}的核心框架`, knowledgeArea: secondaryWeak, estimatedMinutes: studyMin, questionCount: Math.round(studyMin / 5 * 2) });
    }
  } else {
    // 正常节奏：均衡分配
    const studyMin = Math.min(20, Math.round(remainingMinutes * 0.25));
    const practiceMin = Math.min(25, Math.round(remainingMinutes * 0.45));
    const reviewMin = remainingMinutes - studyMin - practiceMin;

    tasks.push({ order: 1, type: 'STUDY', title: `${primaryWeak} - 进阶学习`, description: `深入学习${primaryWeak}的难点和易混淆概念`, knowledgeArea: primaryWeak, estimatedMinutes: studyMin, questionCount: Math.round(studyMin / 5 * 3) });
    tasks.push({ order: 2, type: 'PRACTICE', title: `${primaryWeak} + ${secondaryWeak} - 混合刷题`, description: `覆盖${primaryWeak}和${secondaryWeak}的真题练习`, knowledgeArea: primaryWeak, estimatedMinutes: practiceMin, questionCount: Math.round(practiceMin / 5 * 5) });
    tasks.push({ order: 3, type: 'REVIEW', title: `错题复盘`, description: `回顾最近错题，重点分析${primaryWeak}的易错点`, knowledgeArea: primaryWeak, estimatedMinutes: reviewMin, questionCount: Math.round(reviewMin / 5 * 4) });
  }

  return {
    overview: isNewUser ? `从${primaryWeak}开始你的备考之旅` : isStruggling ? `重点复习${primaryWeak}，巩固基础` : `今日聚焦${primaryWeak}，稳步推进`,
    focusTip: `重点关注${primaryWeak}领域的核心概念和典型题型`,
    totalEstimatedMinutes: availableMinutesPerDay,
    tasks,
  };
}
