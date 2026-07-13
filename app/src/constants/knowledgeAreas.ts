/**
 * 十大知识领域枚举数据（信息系统项目管理师 - 高项）
 */
export interface KnowledgeAreaItem {
  key: string;       // 英文标识
  label: string;     // 中文显示名
  color: string;     // 对应主题色值
  icon?: string;     // 图标名称（可选）
  description?: string; // 简要描述
}

export const KNOWLEDGE_AREAS: KnowledgeAreaItem[] = [
  {
    key: 'integration_management',
    label: '整合管理',
    color: '#07C160',
    description: '项目章程、变更管理、收尾管理',
  },
  {
    key: 'scope_management',
    label: '范围管理',
    color: '#006EFF',
    description: 'WBS分解、范围确认、范围控制',
  },
  {
    key: 'schedule_management',
    label: '进度管理',
    color: '#FA9D3B',
    description: '关键路径法、网络图、甘特图',
  },
  {
    key: 'cost_management',
    label: '成本管理',
    color: '#9B59B6',
    description: '挣值分析(EVM)、估算技术、预算制定',
  },
  {
    key: 'quality_management',
    label: '质量管理',
    color: '#E74C3C',
    description: 'QA/QC、七种工具、质量成本',
  },
  {
    key: 'resource_management',
    label: '资源管理',
    color: '#1ABC9C',
    description: '资源计划、团队建设、冲突解决',
  },
  {
    key: 'communication_management',
    label: '沟通管理',
    color: '#3498DB',
    description: '沟通渠道计算、沟通方式、干系人参与',
  },
  {
    key: 'risk_management',
    label: '风险管理',
    color: '#E67E22',
    description: '风险识别/定性定量分析/应对/监控',
  },
  {
    key: 'procurement_management',
    label: '采购管理',
    color: '#2ECC71',
    description: '合同类型、招投标、供方选择',
  },
  {
    key: 'stakeholder_management',
    label: '干系人管理',
    color: '#95A5A6',
    description: '识别/分析/规划/参与/监督干系人',
  },
];

/** 知识领域key到中文标签的Map */
export const KNOWLEDGE_AREA_MAP = Object.fromEntries(
  KNOWLEDGE_AREAS.map(area => [area.key, area.label])
);

/** 知识领域中文标签列表（用于下拉筛选等） */
export const KNOWLEDGE_AREA_LABELS = KNOWLEDGE_AREAS.map(area => area.label);

/** 难度等级 */
export const DIFFICULTY_LEVELS = [
  { value: 1, label: '入门' },
  { value: 2, label: '简单' },
  { value: 3, label: '中等' },
  { value: 4, label: '较难' },
  { value: 5, label: '困难' },
] as const;

/** 科目类型 */
export const SUBJECTS = [
  { key: 'COMPREHENSIVE', label: '综合知识' },
  { key: 'CASE_ANALYSIS', label: '案例分析' },
  { key: 'ESSAY', label: '论文写作' },
] as const;
