export type SubmissionStatus =
  | 'Pending' | 'Compiling' | 'Executing' | 'Testing' | 'Completed'
  | 'Failed' | 'Timeout' | 'Cancelled' | 'UnderReview' | 'Rejected'
  | 'PartialPass' | 'SystemError';

export type ChallengeType =
  | 'Algorithm' | 'Database' | 'Sql' | 'Architecture'
  | 'Refactoring' | 'Security' | 'Testing' | 'DesignPrinciples';

export type Difficulty = 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert';

export interface TestCaseDto {
  name: string;
  input: string;
  expectedOutput: string;
  isPublic: boolean;
  weight: number;
}

export interface ChallengeDto {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  difficulty: Difficulty;
  category: string;
  initialCode: string;
  xpReward: number;
  gemReward: number;
  timeLimitSeconds: number;
  memoryLimitMb: number;
  successRate: number;
  totalSubmissions: number;
  isSolved: boolean;
  hints: string[];
  testCases: TestCaseDto[];
}

/** POST /api/challenge/{id}/reveal — 消耗 1 次全局 reveal，返回参考答案与剩余次数。 */
export interface RevealSolutionResultDto {
  solutionCode: string;
  revealsRemaining: number;
}

export interface TestResultDto {
  name: string;
  passed: boolean;
  score: number;
  message?: string | null;
  executionTimeMs: number;
}

export interface ExecutionResultDto {
  isSuccessful: boolean;
  output?: string | null;
  error?: string | null;
  executionTimeMs: number;
  memoryAllocatedBytes: number;
  queryPlan?: string | null;
  queryCost?: number | null;
  score: number;
  totalScore: number;
  testResults: TestResultDto[];
  status: SubmissionStatus;
}

export interface SubmissionResultDto {
  submissionId: string;
  status: SubmissionStatus;
  isSuccessful: boolean;
  score: number;
  totalScore: number;
  scorePercentage: number;
  executionTimeMs: number;
  memoryUsedKB: number;
  testResults: TestResultDto[];
  errorMessage?: string | null;
  completedAt?: string | null;
}

/** GET /api/submission/history 列表项（/activity 页消费）。已裁剪为列表视图所需字段。 */
export interface SubmissionHistoryItemDto {
  id: string;
  challengeId: string;
  status: SubmissionStatus;
  isSuccessful: boolean;
  score: number;
  totalScore: number;
  scorePercentage: number;
  executionTimeMs: number;
  memoryUsedBytes: number;
  submittedAt: string;
  completedAt?: string | null;
}

export interface StatusHistoryDto {
  status: SubmissionStatus;
  reason?: string | null;
  timestamp: string;
}

/** GET /api/submission/{id} — 单次提交的完整详情。异步评判下，提交返回 202 后前端据此轮询直到终态。
 *  注意 memoryUsedBytes（GET）与 SubmissionResultDto.memoryUsedKB（POST）单位不同，渲染前需换算。 */
export interface SubmissionDetailDto {
  id: string;
  userId: string;
  challengeId: string;
  code: string;
  status: SubmissionStatus;
  isSuccessful: boolean;
  score: number;
  totalScore: number;
  scorePercentage: number;
  executionTimeMs: number;
  memoryUsedBytes: number;
  errorMessage?: string | null;
  queryPlan?: string | null;
  submittedAt: string;
  completedAt?: string | null;
  testResults: TestResultDto[];
  statusHistory: StatusHistoryDto[];
}

export interface UserDto {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  xp: number;
  gems: number;
  level: number;
  submissionsCount: number;
  successfulSubmissions: number;
  achievementsCount: number;
  currentStreak: number;
  createdAt: string;
  lastActiveAt?: string | null;
  /** 全局 reveal 剩余次数（终身 3 次，跨题共用）。0 时前端禁用 Reveal 按钮。 */
  revealsRemaining: number;
}

/** /api/user/me/statistics —— 注意 TotalChallenges/LearningPathsCompleted/CategoryStats 后端目前是占位/空，勿依赖 */
export interface UserStatisticsDto {
  totalXp: number;
  level: number;
  gems: number;
  submissions: number;
  solvedChallenges: number;
  totalChallenges: number;
  successRate: number;
  currentStreak: number;
  maxStreak: number;
  achievements: number;
  learningPathsCompleted: number;
  categoryStats: Record<string, number>;
}

// 后端枚举以字符串序列化（JsonStringEnumConverter），这里用 string 宽松接收、按需映射。
export type AchievementRarity = string;
export type AchievementCategory = string;

export interface UserAchievementDto {
  id: string;
  achievementId: string;
  name: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  icon: string;
  badgeColor: string;
  progress: number;
  requiredProgress: number;
  isCompleted: boolean;
  unlockedAt: string;
  completedAt?: string | null;
}

/** 稀有度枚举名（后端 JsonStringEnumConverter 以字符串返回）。 */
export type AchievementRarityName = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

/** 成就分类枚举名。 */
export type AchievementCategoryName =
  | 'General' | 'Coding' | 'Challenges' | 'Learning' | 'Community'
  | 'Streak' | 'Mastery' | 'Speed' | 'Quality' | 'Special' | 'Seasonal' | 'Event';

/** 成就定义（GET /api/achievement，public 端点）。 */
export interface AchievementDto {
  id: string;
  name: string;
  description: string;
  category: AchievementCategoryName;
  rarity: AchievementRarityName;
  icon: string;
  badgeColor: string;
  xpReward: number;
  gemReward: number;
  requiredProgress: number;
  isHidden: boolean;
}

/** 成就墙条目：定义全集与用户进度合并后的视图模型（前端组装）。 */
export interface AchievementWallItem extends AchievementDto {
  progress: number;
  isCompleted: boolean;
  unlockedAt?: string | null;
  completedAt?: string | null;
}

export interface LeaderboardEntryDto {
  id: string;
  name: string;
  rank: number;
  score: number;
  xp: number;
  level: number;
  solvedChallenges: number;
  achievements: number;
  avatarUrl?: string | null;
  lastActiveAt?: string | null;
}

/** 排行榜时段口径：all=总榜 / month=本月 / week=本周 / last30=近30天 / last7=近7天。 */
export type LeaderboardPeriod = 'all' | 'month' | 'week' | 'last30' | 'last7';

// ── Quest system ─────────────────────────────────────────────────────────────
// 后端枚举以字符串序列化（JsonStringEnumConverter）。
export type QuestCadence = 'Daily' | 'Weekly';
export type QuestMetric = 'Submissions' | 'SolvedChallenges' | 'DistinctDifficulties';

/** id 为全零 GUID 表示虚拟行——当前窗口尚未开始，前端按 progress 0 渲染且不显示领取按钮。 */
export interface UserQuestDto {
  id: string;
  questId: string;
  name: string;
  description: string;
  cadence: QuestCadence;
  metric: QuestMetric;
  progress: number;
  threshold: number;
  xpReward: number;
  gemReward: number;
  icon: string;
  isCompleted: boolean;
  isClaimed: boolean;
  completedAt?: string | null;
  claimedAt?: string | null;
  windowStart: string;
  windowEnd: string;
}

// ── Activity heatmap ─────────────────────────────────────────────────────────
/** date 为后端 UTC 当天 00:00；前端按 UTC 日期分桶，勿按浏览器时区重定位（否则格子漂一天）。 */
export interface ActivityDayDto {
  date: string;
  count: number;
}

export interface ActivityDto {
  days: ActivityDayDto[];
}

// ── Daily challenge ──────────────────────────────────────────────────────────
export interface DailyChallengeDto {
  date: string;
  challenge: ChallengeDto;
}

// ── Learning paths ───────────────────────────────────────────────────────────
// level 为后端自由字符串（Beginner/Intermediate/...），非 Difficulty 枚举，勿强转。
export interface LearningPathDto {
  id: string;
  name: string;
  description: string;
  icon?: string | null;
  coverImage?: string | null;
  level: string;
  isPublished: boolean;
  challengeCount: number;
  xpReward: number;
  gemReward: number;
  createdAt: string;
  publishedAt?: string | null;
  // 每路径完成进度：列表端点 GET /api/learningpath 按当前用户已解题实时算出（匿名用户为 0/false）。
  progress?: number;
  isCompleted?: boolean;
  completedChallenges?: number;
  totalChallenges?: number;
}

export interface ChallengeBriefDto {
  id: string;
  title: string;
  description: string;
  /** 后端为 ChallengeType 枚举的字符串名（Algorithm/Security/Architecture/...） */
  type: ChallengeType;
  /** 后端为 Difficulty 枚举的字符串名（Beginner/Easy/Medium/Hard/Expert），渲染时 as Difficulty */
  difficulty: string;
  xpReward: number;
  isCompleted: boolean;
}

export interface LearningPathDetailDto extends LearningPathDto {
  challenges: ChallengeBriefDto[];
  progress: number;
  isCompleted: boolean;
  completedChallenges: number;
  totalChallenges: number;
}

// ── Reward shop ──────────────────────────────────────────────────────────────
// 后端枚举以字符串序列化（JsonStringEnumConverter）。
export type RewardCategory = 'Title' | 'Theme' | 'StreakFreeze';

/** 奖励商店单项（GET /api/reward 已与当前用户的拥有/装备状态合并）。 */
export interface RewardDto {
  id: string;
  key: string;
  name: string;
  description: string;
  category: RewardCategory;
  cost: number;
  isProOnly: boolean;
  icon: string;
  isOwned: boolean;
  isEquipped: boolean;
}

export interface RewardStoreDto {
  rewards: RewardDto[];
}

// ── Admin dashboard ──────────────────────────────────────────────────────────
// 后端 UserRole 枚举以字符串序列化（JsonStringEnumConverter）。前端按 role === 'Admin' 放行 /admin。
export type UserRole =
  | 'User' | 'PremiumUser' | 'ContentCreator' | 'Moderator'
  | 'Admin' | 'SuperAdmin' | 'EnterpriseUser' | 'System';

/** 成就类型枚举名（后端 JsonStringEnumConverter 以字符串返回）。 */
export type AchievementTypeName =
  | 'Count' | 'Streak' | 'Milestone' | 'Speed'
  | 'Perfect' | 'Collection' | 'Chain' | 'Unique';

// Challenge（完整 CRUD）
export interface AdminChallengeDto {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  difficulty: Difficulty;
  category: string;
  initialCode: string;
  solutionCode: string;
  hints: string[];
  xpReward: number;
  gemReward: number;
  timeLimitSeconds: number;
  memoryLimitMb: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
  learningPathId?: string | null;
  orderInPath: number;
  testCases: TestCaseDto[];
}

/** POST/PUT /api/admin/challenge 共用载荷（update 额外带 isActive）。 */
export interface ChallengeWriteDto {
  title: string;
  description: string;
  type: ChallengeType;
  difficulty: Difficulty;
  category: string;
  initialCode: string;
  solutionCode: string;
  xpReward: number;
  gemReward: number;
  timeLimitSeconds: number;
  memoryLimitMb: number;
  isActive?: boolean;
  testCases: TestCaseDto[];
  hints: string[];
  learningPathId?: string | null;
}

// LearningPath（完整 CRUD）
export interface AdminPathChallengeDto {
  id: string;
  title: string;
  orderInPath: number;
}
export interface PathChallengeInput {
  id: string;
  order: number;
}
export interface AdminLearningPathDto {
  id: string;
  name: string;
  description: string;
  icon?: string | null;
  coverImage?: string | null;
  level: string;
  order: number;
  isPublished: boolean;
  xpReward: number;
  gemReward: number;
  createdAt: string;
  publishedAt?: string | null;
  createdBy?: string | null;
  challenges: AdminPathChallengeDto[];
}
export interface LearningPathWriteDto {
  name: string;
  description: string;
  level: string;
  icon?: string | null;
  coverImage?: string | null;
  xpReward: number;
  gemReward: number;
  order: number;
  isPublished: boolean;
  challenges: PathChallengeInput[];
}

// Quest（列表 + 新建 + 开关）
export interface AdminQuestDto {
  id: string;
  name: string;
  description: string;
  cadence: QuestCadence;
  metric: QuestMetric;
  threshold: number;
  xpReward: number;
  gemReward: number;
  icon: string;
  isActive: boolean;
  order: number;
}
export interface QuestCreateDto {
  id: string;
  name: string;
  description: string;
  cadence: QuestCadence;
  metric: QuestMetric;
  threshold: number;
  xpReward: number;
  gemReward: number;
  icon: string;
  order: number;
  criteria?: Record<string, unknown>;
}

// Achievement（列表 + 新建 + 显隐开关；Xp/Gem 由 Rarity 派生，只读展示）
export interface AdminAchievementDto {
  id: string;
  name: string;
  description: string;
  category: AchievementCategoryName;
  rarity: AchievementRarityName;
  requiredProgress: number;
  xpReward: number;
  gemReward: number;
  icon: string;
  badgeColor: string;
  type: AchievementTypeName;
  isHidden: boolean;
  order: number;
}
export interface AchievementCreateDto {
  id: string;
  name: string;
  description: string;
  category: AchievementCategoryName;
  rarity: AchievementRarityName;
  requiredProgress: number;
  type: AchievementTypeName;
  icon: string;
  badgeColor: string;
  isHidden: boolean;
  order: number;
  criteria?: Record<string, unknown>;
}

// Reward（列表 + 新建 + 开关）
export interface AdminRewardDto {
  id: string;
  key: string;
  name: string;
  description: string;
  category: RewardCategory;
  cost: number;
  isProOnly: boolean;
  isDefault: boolean;
  icon: string;
  order: number;
  isActive: boolean;
}
export interface RewardCreateDto {
  key: string;
  name: string;
  description: string;
  category: RewardCategory;
  cost: number;
  isProOnly: boolean;
  icon: string;
  order: number;
  isDefault: boolean;
}

