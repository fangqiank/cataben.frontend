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
  testCases: TestCaseDto[];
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

export interface UserDto {
  id: string;
  username: string;
  email: string;
  role: string;
  xp: number;
  gems: number;
  level: number;
  submissionsCount: number;
  successfulSubmissions: number;
  achievementsCount: number;
  currentStreak: number;
  createdAt: string;
  lastActiveAt?: string | null;
}
