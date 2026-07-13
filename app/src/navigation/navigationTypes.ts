/**
 * 导航参数类型定义
 * 
 * 定义每个页面的路由参数类型，确保类型安全的导航传参。
 */
export type RootStackParamList = {
  // 千人千面：首次启动引导
  Onboarding: undefined;

  // 认证流程
  Splash: undefined;
  Login: undefined;

  // 主界面
  MainTabs: undefined;
  Home: undefined;
  Quizzes: undefined; // Tab内题库入口(=ChapterList)
  Profile: undefined;

  // 刷题核心流程
  ChapterList: {
    /** 知识领域ID (如 INTEGRATION, SCOPE...) */
    chapterId?: string;
    chapterName?: string;
  };
  Quiz: {
    /** 选中的知识领域ID */
    chapterId: string;
    /** 领域显示名称 */
    chapterName: string;
  };
  Explanation: {
    /** 题目ID */
    questionId: string;
    /** 判分结果 */
    result: {
      isCorrect: boolean;
      correctAnswer: string;
      userAnswer: string;
      questionKnowledgeArea?: string;
    };
    /** 题目详情（题干、选项、解析等） */
    question?: {
      stem: string;
      options: string[];
      difficulty: number;
      year: number;
      tags?: string;
    };
    /** 服务端返回的基础解析 */
    basicExplanation?: {
      hints: string[];
      knowledgePoints: string[];
    };
  };

  // 错题本
  ErrorBook: undefined;

  // AI相关
  Membership: { source?: string } | undefined;
};

/** 导出方便使用的泛型导航Props类型 */
export type StackNavigationProp<T extends keyof RootStackParamList> =
  import('@react-navigation/stack').StackNavigationProp<RootStackParamList, T>;

export type RouteProp<T extends keyof RootStackParamList> =
  import('@react-navigation/native').RouteProp<RootStackParamList, T>;
