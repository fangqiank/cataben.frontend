# Cataben 前端 · 阶段 1 设计 spec（核心刷题闭环）

- 日期：2026-08-07
- 范围：阶段 1（核心刷题闭环）。全功能是最终目标，分阶段交付，本 spec 只覆盖阶段 1。
- 后端：Cataben.Backend，开发地址 `http://localhost:5277`，已验证可用（含 Clerk 鉴权链路）。
- 视觉参考：力扣中国 leetcode.cn（浅色、力扣绿、表格化题库、左右分栏 IDE）。

---

## 1. 目标与范围

**阶段 1 目标**：用户能登录 → 浏览题库表格 → 进入刷题 IDE → 在 Monaco 写 C# → Run 跑公共样例 / Submit 全量评分 → 看到通过率、用时、内存、测试用例结果。顶栏显示当前用户 XP/等级。

**验收标准**：
1. Clerk 登录/注册可用（实例 `faithful-dassie-64`）。
2. `/problems` 表格读取后端 `GET /api/challenge`，显示 seed 的 Hello World / Fibonacci（难度色标、分类、已解状态）。
3. `/problems/[id]` 左右分栏：左侧题目描述 + 公共测试用例；右侧 Monaco 编辑器（预填 `initialCode`）+ Run/Submit。
4. Run 调 `POST /api/code/execute`，结果面板显示 output / error / 测试用例通过情况。
5. Submit 调 `POST /api/submission/submit/{id}`，显示 score%、通过/失败、用时、内存；`isSolved` 为真后禁用提交按钮。
6. 新 Clerk 用户首次访问受保护端点遇 404（无本系统用户行）→ 前端自动建行后重试，无需手动 curl。
7. 顶栏 `/api/auth/me` 显示 XP/等级/Gems/用户名。
8. 关键 lib（token 注入、内存单位换算、结果解析）有 vitest 单测通过。

**明确不做（留给阶段 2/3）**：用户主页统计页、提交历史列表/详情、成就系统、学习路径、排行榜、SQL 挑战查询计划展示、深色模式、题解/评论。

---

## 2. 技术栈

| 项 | 选择 | 备注 |
|---|---|---|
| 框架 | Next.js 16.3.0（App Router） | 已存在脚手架；**16 有 breaking changes，实现时读 `node_modules/next/dist/docs/`** |
| UI 运行时 | React 19.2.8 | 已存在 |
| 样式 | Tailwind CSS v4 | 已存在；v4 用 CSS-based `@theme` 配置，无 `tailwind.config.js` |
| 语言 | TypeScript | 已存在 |
| 包管理 | pnpm 11.10 | 已存在 |
| 鉴权 | `@clerk/nextjs` | 已验证兼容 Next 16 / React 19 |
| 代码编辑器 | `@monaco-editor/react` | 需最新版支持 React 19；**`"use client"` + `next/dynamic {ssr:false}`** |
| 数据获取/状态 | `@tanstack/react-query` v5 | 纯客户端模型 |
| 测试 | vitest + @testing-library/react | 仅 lib 层单测（阶段 1） |

**需新增依赖**：`@clerk/nextjs`、`@monaco-editor/react`、`monaco-editor`、`@tanstack/react-query`、`vitest`、`@testing-library/react`、`@vitejs/plugin-react`（devDep）。

---

## 3. 项目结构

```
cataben.frontend/
├── app/
│   ├── layout.tsx                  # ClerkProvider + QueryClientProvider + TopNav 壳
│   ├── globals.css                 # Tailwind v4 @theme（力扣绿等 token）
│   ├── page.tsx                    # redirect → /problems
│   ├── providers.tsx               # 'use client' 客户端 Providers 聚合
│   ├── (auth)/
│   │   ├── sign-in/[[...rest]]/page.tsx   # <SignIn />
│   │   └── sign-up/[[...rest]]/page.tsx   # <SignUp />
│   ├── problems/
│   │   ├── page.tsx                # 题库表格
│   │   └── [id]/page.tsx           # 刷题 IDE 页
│   └── error.tsx                   # 路由级错误边界
├── components/
│   ├── layout/TopNav.tsx
│   ├── challenge/
│   │   ├── ChallengeTable.tsx
│   │   └── DifficultyBadge.tsx
│   ├── editor/
│   │   ├── CodeEditor.tsx          # Monaco（dynamic ssr:false）
│   │   └── RunSubmitBar.tsx
│   └── result/
│       ├── ResultPanel.tsx
│       ├── TestCaseTab.tsx
│       └── RunResultTab.tsx
├── lib/
│   ├── api/
│   │   ├── client.ts               # fetch 封装：注入 Bearer、BASE_URL、错误归一化
│   │   ├── types.ts                # 后端 DTO 的 TS 类型（camelCase）
│   │   ├── challenges.ts           # list/detail
│   │   ├── code.ts                 # execute
│   │   ├── submission.ts           # submit
│   │   ├── user.ts                 # me
│   │   └── auth.ts                 # ensureUserExists（404→建行重试）
│   ├── hooks/
│   │   ├── useChallenges.ts
│   │   ├── useChallenge.ts
│   │   ├── useExecuteCode.ts       # mutation
│   │   ├── useSubmitChallenge.ts   # mutation
│   │   └── useCurrentUser.ts
│   └── format.ts                   # 内存/时间格式化（bytes/KB 换算）
├── middleware.ts                   # Clerk auth（保护 /problems/[id]）
├── .env.local                      # 不提交（.gitignore）
├── .env.example                    # 提交（占位）
└── vitest.config.ts
```

**设计原则**：`lib/api/*` 纯数据访问（可单测，不依赖 React）；`lib/hooks/*` 是 TanStack Query 适配层；`components/*` 只管渲染 + 调 hook。文件单一职责，便于在上下文内推理与可靠编辑。

---

## 4. 刷题 IDE 页（/problems/[id]）—— 核心

### 4.1 布局（力扣式左右分栏）

```
┌─ TopNav ──────────────────────────────────────────────────────┐
│  Cataben    题库              🔔   Lv.3 · 250 XP · 💎12 · 头像 │
├──────────────────────────┬────────────────────────────────────┤
│ [描述] 评论 题解           │ Solution.cs   [C# ▾]    Run  Submit │
│ 1. 两数之和               │ ┌── Monaco Editor ───────────────┐ │
│ [Easy] +10XP ·10💎 · 算法 │ │ public class Solution {        │ │
│                          │ │   public int Fib(int n){...}    │ │
│ 给定 ... 求第 n 个 ...     │ │ }                               │ │
│                          │ └─────────────────────────────────┘ │
│ 示例 1：                  │ [测试用例 | 运行结果]              │
│  输入: 10                 │  ✓ Test 1  通过   12ms   1.2 KB    │
│  输出: 55                 │  ────────────────────────────     │
│                          │  提交结果: 100%  ✓ 通过(3/3)       │
└──────────────────────────┴────────────────────────────────────┘
```

- 左右两栏可拖拽分隔（阶段 1 可先用固定比例 40/60，拖拽留阶段 2）。
- 左侧 Tab：阶段 1 只实现「描述」；评论/题解为占位禁用 Tab。
- 右侧底部 Tab：「测试用例」（公共样例输入/预期）、「运行结果」（Run 或 Submit 的输出）。

### 4.2 组件与交互

| 组件 | 职责 | 数据 |
|---|---|---|
| `CodeEditor` | Monaco，C#，预填 `challenge.initialCode`，受控 `code` state | challenge.initialCode |
| `RunSubmitBar` | Run / Submit 按钮，loading 态，`isSolved` 时禁用 Submit 并提示「已通过」 | isSolved, mutation pending |
| `ResultPanel` | Tab 切换；展示 Run（output/error）或 Submit（score%/通过/用时/内存） | ExecutionResultDto / SubmissionResultDto |
| `TestCaseTab` | 展示公共测试用例（input/expectedOutput） | challenge.testCases |
| `RunResultTab` | 逐条 testResult（✓/✗ name, message, ms）；Run 显示 stdout；Submit 显示 score% | testResults[] |

**交互流程**：
1. 进页 → 取 `GET /api/challenge/{id}` → 填充左侧描述 + 编辑器初始码。
2. Run → `POST /api/code/execute` `{code, challengeId, type}` → 结果填「运行结果」Tab（Run 模式：显示 stdout / 编译错误）。
3. Submit → `POST /api/submission/submit/{id}` `{code}` → 结果填「运行结果」Tab（Submit 模式：score%、逐条用例、用时、内存 KB）。
4. Submit 成功后若该题 `isSolved` 变真 → 禁用 Submit。
5. Run/Submit 期间按钮 loading，结果区 skeleton。

---

## 5. 数据获取与状态（纯客户端 + TanStack Query）

- **QueryClientProvider** 在 `app/providers.tsx`（'use client'），`app/layout.tsx` 引入。
- `staleTime` 适当（题库 1min；/me 0，提交后 invalidate）。
- **Query keys**：`['challenges']`、`['challenge', id]`、`['currentUser']`。
- **Mutations**：`useExecuteCode`、`useSubmitChallenge`，onSuccess 不缓存结果（结果只在结果区临时展示，由组件 local state 持有）；Submit 成功后 `invalidateQueries(['challenges'])` 与 `['currentUser']`（XP 可能变）。
- **token 注入**：`lib/api/client.ts` 的 `apiFetch(path, init)` 内部 `await useAuth` 不能在非组件层调用 → 改用一个 **token getter 注入**：在 `providers.tsx` 把 Clerk `getToken` 注册到模块级 `setTokenGetter(fn)`；`client.ts` 调 `tokenGetter()` 取最新 JWT。受保护端点自动加 `Authorization: Bearer <jwt>`。

---

## 6. API 客户端与 TS 类型

### 6.1 命名约定
- 线上 JSON = **camelCase**，TS 类型同 camelCase。
- enum 全部字符串字面量联合类型（与后端 `JsonStringEnumConverter` 对齐）。
- `Guid` → TS `string`（形如 UUID）。

### 6.2 关键类型（lib/api/types.ts，节选）
```ts
export type SubmissionStatus =
  | 'Pending'|'Compiling'|'Executing'|'Testing'|'Completed'|'Failed'
  | 'Timeout'|'Cancelled'|'UnderReview'|'Rejected'|'PartialPass'|'SystemError';
export type ChallengeType = 'Algorithm'|'Database'|'Sql'|'Architecture'|'Refactoring'|'Security'|'Testing'|'DesignPrinciples';
export type Difficulty = 'Beginner'|'Easy'|'Medium'|'Hard'|'Expert';

export interface TestCaseDto { name:string; input:string; expectedOutput:string; isPublic:boolean; weight:number; }
export interface ChallengeDto {
  id:string; title:string; description:string; type:ChallengeType; difficulty:Difficulty;
  category:string; initialCode:string; xpReward:number; gemReward:number;
  timeLimitSeconds:number; memoryLimitMb:number;
  successRate:number; totalSubmissions:number; isSolved:boolean; testCases:TestCaseDto[];
}
export interface TestResultDto { name:string; passed:boolean; score:number; message?:string|null; executionTimeMs:number; }
export interface ExecutionResultDto {      // POST /api/code/execute
  isSuccessful:boolean; output?:string|null; error?:string|null; executionTimeMs:number;
  memoryAllocatedBytes:number; queryPlan?:string|null; queryCost?:number|null;
  score:number; totalScore:number; testResults:TestResultDto[]; status:SubmissionStatus;
}
export interface SubmissionResultDto {     // POST /api/submission/submit/{id}
  submissionId:string; status:SubmissionStatus; isSuccessful:boolean; score:number;
  totalScore:number; scorePercentage:number; executionTimeMs:number;
  memoryUsedKB:number; testResults:TestResultDto[]; errorMessage?:string|null; completedAt?:string|null;
}
export interface UserDto {
  id:string; username:string; email:string; role:string; xp:number; gems:number; level:number;
  submissionsCount:number; successfulSubmissions:number; achievementsCount:number;
  currentStreak:number; createdAt:string; lastActiveAt?:string|null;
}
```

### 6.3 ⚠️ 单位不一致（lib/format.ts 单测覆盖）
- `SubmissionResultDto.memoryUsedKB` = **KB**
- `ExecutionResultDto.memoryAllocatedBytes` = **字节** → 显示时 `/1024` 转 KB
- （阶段 1 不用 `SubmissionDto.memoryUsedBytes`，但类型层注明为字节）

### 6.4 错误归一化（client.ts）
`apiFetch` 非 2xx 时抛 `ApiError { status, body, message }`：
- 401 → 调用方引导登录
- 404（受保护端点）→ 触发「自动建行」流程（见 §7）
- 400 且 message 含 "already solved" → 标记该题已解
- 429 → 「操作过于频繁，请稍后再试」

---

## 7. 鉴权（Clerk）

- 实例：`faithful-dassie-64`（`https://faithful-dassie-64.clerk.accounts.dev`）。
- `app/layout.tsx` 包 `<ClerkProvider>`。
- `middleware.ts`：Clerk `clerkMiddleware()`，保护 `/problems/*` 写流程（题库列表可公开，但为简单阶段 1 统一要求登录也可——**采用：列表公开可读，IDE 页要求登录**）。
- 登录/注册页用 Clerk `<SignIn/>` / `<SignUp/>` 托管组件。
- **404 自动建行**（`lib/api/auth.ts: ensureUserExists()`）：
  1. **触发条件：仅 `GET /api/auth/me` 返回 404 时**（即 JWT 有效但本系统无该用户行）才建行 → `POST /api/auth/webhook/clerk`，body 由 Clerk `useUser()` 的 `user` 构造 `{type:'user.created', data:{id:user.id, username, emailAddresses:[{emailAddress}]}}`。其他端点（如 `/api/challenge/{id}`）的 404 视为资源不存在，**不**触发建行。
  2. 建行成功后重试原请求（query/mutation `retry` 一次）。
  3. 这是本地开发的便利；生产环境 Clerk webhook 会自动建行（前端这步对已存在用户是幂等 no-op）。
- **密钥**（全局规则：真实密钥不硬编码进提交文件）：
  - `.env.local`（不提交）：`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`、`NEXT_PUBLIC_API_BASE_URL=http://localhost:5277`。
  - `.env.example`（提交）：占位。
  - Clerk publishable key 是公开的（前端用），非密钥；secret key 后端用，不进前端。

---

## 8. 视觉设计（力扣风格）

- **基底**：浅色（白/`#f7f8fa` 内容区背景、白卡片）。
- **主色**：力扣绿 `#009966`（成功/通过/主按钮/Logo 强调）；辅以 `#2da44e`。
- **状态色**：通过绿 `#009966`、失败红 `#ef4242`、警告黄 `#ffb800`。
- **难度色标**：Beginner `#00af9b`、Easy `#00b8a3`、Medium `#ffb800`、Hard `#ff2d55`、Expert `#a020f0`（力扣式绿/黄/红，加 Beginner/Expert 扩展）。
- **顶栏**：白底/浅灰，左 Logo「Cataben」+「题库」，右用户区（等级/XP/宝石/头像下拉→登出）。
- **题库表格**：列 `状态(✓/—) · 题目标题 · 分类 · 难度(色标) · 通过奖励(XP)`；行 hover 高亮；点击行进 IDE。
- **字体**：Geist（脚手架已配）+ 中文系统字体回退。
- 用 Tailwind v4 `@theme` 在 `globals.css` 定义上述 token（如 `--color-brand: #009966`），组件用 `bg-brand`/`text-success` 等。

---

## 9. 错误处理与加载态

- **路由级**：`app/error.tsx` 捕获未处理异常，显示友好错误 + 重试。
- **页面级**：题库/IDE 取数 `isLoading` → skeleton；`isError` → 错误卡片 + 重试按钮。
- **交互级**：Run/Submit 按钮 `isPending` → 禁用 + spinner；结果区 skeleton。
- **限流 429**：mutation `onError` 识别 429 → toast「操作过于频繁（执行类每 30s 10 次）」。
- **已解禁用**：`isSolved` → Submit 按钮禁用 + 提示「本题已通过」。
- **Roslyn 限制**：后端沙箱仍 mock/可能返编译错误——前端如实展示 `ExecutionResultDto.error` / `errorMessage`，不做额外掩盖。

---

## 10. 测试策略（阶段 1 轻量）

- **单测（vitest）**：`lib/format.ts`（bytes↔KB、时间格式）、`lib/api/client.ts`（token 注入、状态码→ApiError 归一化、404/400/429 分支）、`lib/api/auth.ts`（ensureUserExists 重试逻辑，mock fetch）。
- **手动验证**：题库列表渲染、IDE 编辑/Run/Submit 流程（用后端真实接口；后端 Roslyn 返回错误时验证错误展示）。
- 暂不引入 E2E（阶段 2+ 再加 Playwright）。

---

## 11. 技术风险与对策

| 风险 | 对策 |
|---|---|
| Next 16 breaking changes（非训练数据版本） | 实现前读 `node_modules/next/dist/docs/` 相关章节；遵循 `AGENTS.md` 警告 |
| Monaco + Next 16 默认 Turbopack 冲突（Issue #72613） | 先用 `next/dynamic {ssr:false}` + `"use client"`；若 Turbopack 仍报错，dev 用 `next dev --webpack`（或按 issue workaround）|
| `@monaco-editor/react` 对 React 19 支持 | 装最新版；若 peer 警告用 `--legacy-peer-deps`/pnpm overrides 评估 |
| Clerk session token 60s 生命周期 | 每次 mutation/请求经 `getToken()` 取最新，不缓存 token |
| 404 自动建行误触发 | 仅在受保护端点 404 且 `useUser()` 已加载时触发，且只重试一次 |
| seed 题目少且 Hello World 用例误 seed（期望 55） | 前端如实展示；如需真实刷题体验，后续在后端补 first-missing-positive 等题（阶段 1 不动后端）|

---

## 12. 后续阶段（不在本 spec）

- 阶段 2：用户主页（/me 统计）、提交历史、成就、学习路径。
- 阶段 3：排行榜、SQL 查询计划展示、深色模式、题解/评论。

---

## 附录：后端阶段 1 用到的端点

| 端点 | 方法 | 鉴权 | 用途 |
|---|---|---|---|
| `/api/challenge` | GET | 公开 | 题库列表 |
| `/api/challenge/{id}` | GET | 公开 | 题目详情（含公共测试用例）|
| `/api/code/execute` | POST | 需登录 | Run 代码 |
| `/api/submission/submit/{id}` | POST | 需登录 | 提交评分 |
| `/api/auth/me` | GET | 需登录 | 当前用户（顶栏）|
| `/api/auth/webhook/clerk` | POST | 公开 | 404 自动建行 |
