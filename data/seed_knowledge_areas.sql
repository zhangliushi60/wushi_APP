-- ============================================
-- 十大知识领域基础数据
-- 用于软考高级信息系统项目管理师
-- ============================================
-- 说明：
--   knowledgeArea 字段以英文 snake_case 存储，
--   前端通过 constants/knowledgeAreas.ts 映射为中文标签。
--   questions 表直接存储此英文 key。
-- ============================================

-- 如果存在旧表则删除（可选，首次执行时生效）
DROP TABLE IF EXISTS `knowledge_areas`;

CREATE TABLE IF NOT EXISTS `knowledge_areas` (
  `id`         INT           NOT NULL AUTO_INCREMENT  COMMENT '主键ID',
  `key`        VARCHAR(64)   NOT NULL                 COMMENT '英文标识(snake_case)',
  `label`      VARCHAR(32)   NOT NULL                 COMMENT '中文显示名',
  `color`      CHAR(7)       NOT NULL DEFAULT '#006EFF' COMMENT '前端对应主题色',
  `description` VARCHAR(255) DEFAULT NULL             COMMENT '简要描述',
  `sort_order` INT           NOT NULL DEFAULT 0       COMMENT '排序序号',
  `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='十大知识领域基础表（前端映射参照）';

-- ============================================
-- 插入十大知识领域
-- ============================================
INSERT INTO `knowledge_areas` (`key`, `label`, `color`, `description`, `sort_order`) VALUES
('integration_management',    '整合管理', '#07C160', '项目章程、项目管理计划、变更管理、收尾管理', 1),
('scope_management',          '范围管理', '#006EFF', 'WBS分解、范围确认、范围控制', 2),
('schedule_management',       '进度管理', '#FA9D3B', '关键路径法(CPM)、网络图、甘特图、资源优化', 3),
('cost_management',           '成本管理', '#9B59B6', '挣值分析(EVM)、估算技术、预算制定、成本控制', 4),
('quality_management',        '质量管理', '#E74C3C', 'QA/QC、七种质量工具、质量成本、过程改进', 5),
('resource_management',       '资源管理', '#1ABC9C', '资源计划、团队建设、冲突解决、Tuckman模型', 6),
('communication_management',  '沟通管理', '#3498DB', '沟通渠道计算(n*(n-1)/2)、沟通方式、干系人参与', 7),
('risk_management',           '风险管理', '#E67E22', '风险识别→定性定量分析→应对策略→监控', 8),
('procurement_management',    '采购管理', '#2ECC71', '合同类型(FFP/CPFF/T&M)、招投标流程、供方选择', 9),
('stakeholder_management',    '干系人管理', '#95A5A6', '识别→分析→规划→参与→监督干系人', 10);

-- ============================================
-- 验证插入结果
-- ============================================
SELECT
  id,
  `key`,
  label,
  color,
  description
FROM `knowledge_areas`
ORDER BY sort_order;
