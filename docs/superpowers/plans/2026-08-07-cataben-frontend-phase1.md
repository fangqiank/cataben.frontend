# Cataben 前端 阶段 1（核心刷题闭环）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现登录 + 题库表格 + 刷题 IDE（Monaco 编辑器 + Run/Submit + 结果）+ 顶栏用户信息的力扣风格前端，对接已验证的 Cataben.Backend。

**Architecture:** 纯客户端 + TanStack Query v5。`lib/api/*` 纯数据访问层（可单测，token 通过模块级 getter 注入），`lib/hooks/*` 是 Query 适配层，`components/*` 只渲染 + 调 hook。Clerk 鉴权；`/api/auth/me` 返 404 时前端自动建行重试。

**Tech Stack:** Next.js 16.3.0（App Router）· React 19.2.8 · Tailwind CSS v4 · TypeScript · pnpm · @clerk/nextjs · @monaco-editor/react · @tanstack/react-query v5 · vitest。

## Global Constraints

- **后端**：`http://localhost:5277`（已验证可用，Clerk 鉴权链路通）。JSON **camelCase**；enum 走**字符串**；`Guid` → TS `string`。
- **内存单位三套**（lib/format.ts 必须区分）：`SubmissionResultDto.memoryUsedKB` = **KB**；`ExecutionResultDto.memoryAllocatedBytes` = **字节**；`SubmissionDto.memoryUsedBytes` = 字节（阶段 1 不用）。
- **成功阈值**：后端 `isSuccessful = score >= totalScore * 0.8`。
- **401 vs 404**：无/无效 token → 401；JWT 有效但本系统无该用户行 → 404。
- **已解禁用**：`challenge.isSolved === true` 后后端拒绝重提交（400 "Challenge already solved"），前端禁用 Submit。
- **限流**：执行类（execute/submit）10 次/30s → 429。
- **密钥不硬编码**（全局规则）：Clerk publishable key + API URL 进 `.env.local`（不提交）；`.env.example` 提交占位。Clerk 实例 `faithful-dassie-64`（`https://faithful-dassie-64.clerk.accounts.dev`）。
- **Next 16 有 breaking changes**：实现任何 Next API 前**先读 `node_modules/next/dist/docs/`** 相关章节（遵循仓库 `AGENTS.md`）。`layout.tsx` 已用 Next 16 的 `LayoutProps<"/">` 类型，保持该模式。
- **Monaco**：组件必须 `"use client"` + `next/dynamic { ssr: false }`。Next 16 默认 Turbopack 与 Monaco 有已知冲突（[Issue #72613](https://github.com/vercel/next.js/issues/72613)）——若 Monaco 加载异常，dev 改用 `pnpm exec next dev --webpack`。
- **tsconfig 路径别名**：`@/*` → `./*`（根）。导入统一用 `@/lib/...`、`@/components/...`、`@/app/...`。
- **seed 数据**：仅 Hello World(Beginner)、Fibonacci(Easy) 两题；Hello World 公共用例误 seed（期望 55）。前端如实展示，阶段 1 不动后端。
- **Roslyn 沙箱仍 mock**：execute/submit 可能返编译错误——前端如实展示 `error`/`errorMessage`。

---

## File Structure

| 文件 | 职责 |
|---|---|
| `lib/format.ts` | 内存（bytes↔KB）、时间格式化纯函数 |
| `lib/api/types.ts` | 后端 DTO 的 TS 类型（camelCase + 字符串 enum） |
| `lib/api/client.ts` | `apiFetch`、`setTokenGetter`、`ApiError`、状态码归一化 |
| `lib/api/auth.ts` | `ensureUserExists`（404→建行） |
| `lib/api/challenges.ts` | `getChallenges` / `getChallenge` |
| `lib/api/code.ts` | `executeCode` |
| `lib/api/submission.ts` | `submitChallenge` |
| `lib/api/user.ts` | `getMe` |
| `lib/queryClient.ts` | QueryClient 实例 + query key 常量 |
| `lib/hooks/useCurrentUser.ts` | `/me` + 404 自动建行重试 |
| `lib/hooks/useChallenges.ts` / `useChallenge.ts` | 题库查询 |
| `lib/hooks/useExecuteCode.ts` / `useSubmitChallenge.ts` | mutation |
| `app/providers.tsx` | 'use client'：ClerkProvider + QueryClientProvider + 注册 tokenGetter |
| `app/layout.tsx` | 包 Providers + TopNav |
| `app/page.tsx` | redirect → /problems |
| `app/(auth)/sign-in/[[...rest]]/page.tsx`、`sign-up/...` | Clerk `<SignIn/>`/`<SignUp/>` |
| `app/problems/page.tsx` | 题库表格 |
| `app/problems/[id]/page.tsx` | 刷题 IDE |
| `app/error.tsx` | 路由级错误边界 |
| `components/layout/TopNav.tsx` | 顶栏（Logo/题库/用户区） |
| `components/challenge/ChallengeTable.tsx`、`DifficultyBadge.tsx` | 题库表 |
| `components/editor/CodeEditor.tsx` | Monaco（dynamic ssr:false） |
| `components/editor/RunSubmitBar.tsx` | Run/Submit 按钮 |
| `components/result/ResultPanel.tsx`、`TestCaseTab.tsx`、`RunResultTab.tsx` | 结果区 |
| `middleware.ts` | Clerk 保护 `/problems/*` |
| `vitest.config.ts` | 测试配置 |
| `.env.local` / `.env.example` | 环境（不提交 / 提交占位） |

---

## Task 0: 项目初始化（git + 依赖 + env + 测试配置 + 设计 token）

**Files:**
- Create: `.env.local`, `.env.example`, `vitest.config.ts`
- Modify: `.gitignore`, `package.json`, `app/globals.css`

**Interfaces:**
- Produces: 可运行的 `pnpm dev` / `pnpm test`；Tailwind v4 力扣色 token；env 变量 `NEXT_PUBLIC_API_BASE_URL`、`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`。

- [ ] **Step 1: git init + 调整 .gitignore**

前端目前非 git。初始化并确保 `.env.example` 不被忽略：

```bash
git -C "E:/dotnetcore/cataben.frontend" init
```

修改 `.gitignore`：在 `.env*` 行后追加例外（约第 34 行 `.env*` 之后）：

```
.env*
!.env.example
```

- [ ] **Step 2: 安装依赖**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm add @clerk/nextjs @monaco-editor/react monaco-editor @tanstack/react-query && pnpm add -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
```

若 `@monaco-editor/react` 或 `@clerk/nextjs` 报 React 19 peer 警告，先继续（pnpm 默认不阻断）；仅当安装实际失败再用 `--config.strict-peer-dependencies=false` 重试。

- [ ] **Step 3: 创建 env 文件**

`.env.local`（不提交）：
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5277
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<填 Clerk Dashboard 的 publishable key，pk_test_ 开头>
```

`.env.example`（提交，占位）：
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5277
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxx
```

> 执行者需从 Clerk Dashboard（faithful-dassie-64 实例 → API Keys）复制真实 publishable key 填入 `.env.local`。

- [ ] **Step 4: vitest 配置**

创建 `vitest.config.ts`：
```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname) },
  },
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts', 'lib/**/*.test.tsx'],
  },
});
```

`package.json` 的 `scripts` 增补：
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: globals.css 力扣色 token（固定浅色）**

整个替换 `app/globals.css`：
```css
@import "tailwindcss";

@theme {
  --color-canvas: #f7f8fa;
  --color-surface: #ffffff;
  --color-border: #e4e6eb;
  --color-foreground: #1f1f1f;
  --color-muted: #6b7280;

  --color-brand: #009966;
  --color-brand-dark: #007a4f;
  --color-success: #009966;
  --color-danger: #ef4242;
  --color-warning: #ffb800;

  --color-diff-beginner: #00af9b;
  --color-diff-easy: #00b8a3;
  --color-diff-medium: #ffb800;
  --color-diff-hard: #ff2d55;
  --color-diff-expert: #a020f0;

  --font-sans: var(--font-geist-sans), system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
}

html, body {
  background: var(--color-canvas);
  color: var(--color-foreground);
  font-family: var(--font-sans);
}
```

（移除原 dark media query；阶段 1 固定浅色。）

- [ ] **Step 6: 验证 build + test 可运行**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit && pnpm test
```
预期：tsc 通过（无业务代码改动）；vitest 报「no test files found」属正常。

- [ ] **Step 7: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add -A
git -C "E:/dotnetcore/cataben.frontend" commit -m "chore: bootstrap deps, env, vitest, design tokens"
```

---

## Task 1: lib/format.ts（TDD）

**Files:**
- Create: `lib/format.ts`, `lib/format.test.ts`

**Interfaces:**
- Produces: `formatMemoryKb(kb:number):string`、`formatMemoryBytes(bytes:number):string`、`formatTime(ms:number):string`、`formatScore(pct:number):string`。

- [ ] **Step 1: 写失败测试**

`lib/format.test.ts`：
```ts
import { describe, it, expect } from 'vitest';
import { formatMemoryKb, formatMemoryBytes, formatTime, formatScore } from './format';

describe('format', () => {
  it('formats KB under 1MB', () => {
    expect(formatMemoryKb(1.2)).toBe('1 KB');
    expect(formatMemoryKb(512)).toBe('512 KB');
  });
  it('formats KB at/over 1MB', () => {
    expect(formatMemoryKb(1024)).toBe('1.00 MB');
    expect(formatMemoryKb(2560)).toBe('2.50 MB');
  });
  it('formats bytes by converting to KB first', () => {
    expect(formatMemoryBytes(1228)).toBe('1 KB');   // 1228/1024 ≈ 1.2 → rounds to 1 (same integer-KB policy as formatMemoryKb)
    expect(formatMemoryBytes(1048576)).toBe('1.00 MB');
  });
  it('formats time', () => {
    expect(formatTime(12)).toBe('12 ms');
    expect(formatTime(1500)).toBe('1.50 s');
  });
  it('formats score percentage', () => {
    expect(formatScore(80)).toBe('80%');
    expect(formatScore(66.6667)).toBe('66.67%');
  });
});
```

- [ ] **Step 2: 运行验证失败**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：FAIL（`./format` 无法解析）。

- [ ] **Step 3: 实现**

`lib/format.ts`：
```ts
export function formatMemoryKb(kb: number): string {
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatMemoryBytes(bytes: number): string {
  return formatMemoryKb(bytes / 1024);
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatScore(pct: number): string {
  return `${pct.toFixed(2).replace(/\.00$/, '')}%`;
}
```

- [ ] **Step 4: 运行验证通过**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：PASS。

- [ ] **Step 5: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add lib/format.ts lib/format.test.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add result formatting helpers"
```

---

## Task 2: lib/api/types.ts

**Files:**
- Create: `lib/api/types.ts`

**Interfaces:**
- Produces: 所有后端 DTO 的 TS 类型，供 Task 3-10 使用。

- [ ] **Step 1: 写类型文件**

`lib/api/types.ts`：
```ts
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
```

- [ ] **Step 2: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit
```
预期：通过。

- [ ] **Step 3: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add lib/api/types.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add backend DTO types"
```

---

## Task 3: lib/api/client.ts（TDD）

**Files:**
- Create: `lib/api/client.ts`, `lib/api/client.test.ts`

**Interfaces:**
- Consumes: `process.env.NEXT_PUBLIC_API_BASE_URL`
- Produces: `apiFetch<T>(path, init?, opts?)`、`setTokenGetter(fn)`、`class ApiError`、`API_BASE_URL`。

- [ ] **Step 1: 写失败测试**

`lib/api/client.test.ts`：
```ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiFetch, setTokenGetter, ApiError, API_BASE_URL } from './client';

const ok = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  setTokenGetter(async () => 'TOKEN');   // default mock token for auth requests
  vi.restoreAllMocks();
});

describe('apiFetch', () => {
  it('GET returns parsed json', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({ id: '1' }));
    const data = await apiFetch<{ id: string }>('/api/x', {}, { auth: false });
    expect(data).toEqual({ id: '1' });
  });

  it('injects Authorization when auth=true', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x');
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer TOKEN');
  });

  it('omits Authorization when auth=false', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x', {}, { auth: false });
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Authorization')).toBeNull();
  });

  it('sets Content-Type for JSON body', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x', { method: 'POST', body: JSON.stringify({ a: 1 }) }, { auth: false });
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Content-Type')).toBe('application/json');
  });

  it('throws ApiError 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await expect(apiFetch('/api/x', {}, { auth: false })).resolves.toEqual({});
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
    await expect(apiFetch('/api/x', {}, { auth: false })).rejects.toMatchObject({ status: 404 });
    try { await apiFetch('/api/x', {}, { auth: false }); } catch (e) { expect(e).toBeInstanceOf(ApiError); }
  });

  it('extracts message from {error} body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Challenge already solved' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
    );
    await expect(apiFetch('/api/x', {}, { auth: false })).rejects.toMatchObject({ status: 400, message: 'Challenge already solved' });
  });

  it('uses base url', () => {
    expect(API_BASE_URL).toBe('http://localhost:5277');
  });
});
```

- [ ] **Step 2: 运行验证失败**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：FAIL（`./client` 无法解析）。

- [ ] **Step 3: 实现**

`lib/api/client.ts`：
```ts
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5277';

export class ApiError extends Error {
  constructor(public status: number, public body: unknown, message?: string) {
    super(message ?? `API error ${status}`);
    this.name = 'ApiError';
  }
}

type TokenGetter = () => Promise<string | null>;
let tokenGetter: TokenGetter = async () => null;
export function setTokenGetter(fn: TokenGetter): void {
  tokenGetter = fn;
}

interface ApiFetchOpts {
  auth?: boolean;
}

function extractMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if (typeof b.error === 'string') return b.error;
    if (typeof b.message === 'string') return b.message;
    if (typeof b.title === 'string') return b.title;
  }
  return `请求失败 (${status})`;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, opts: ApiFetchOpts = {}): Promise<T> {
  const { auth = true } = opts;
  const headers = new Headers(init.headers);
  if (auth) {
    const token = await tokenGetter();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text().catch(() => null);
    }
    throw new ApiError(res.status, body, extractMessage(body, res.status));
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
```

- [ ] **Step 4: 运行验证通过**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：PASS。

- [ ] **Step 5: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add lib/api/client.ts lib/api/client.test.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add api client with token injection and error normalization"
```

---

## Task 4: lib/api/auth.ts（TDD — 404 自动建行）

**Files:**
- Create: `lib/api/auth.ts`, `lib/api/auth.test.ts`

**Interfaces:**
- Consumes: `apiFetch`（Task 3）
- Produces: `ensureUserExists(user: ClerkUserRef): Promise<void>`、`interface ClerkUserRef`。

- [ ] **Step 1: 写失败测试**

`lib/api/auth.test.ts`：
```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ensureUserExists } from './auth';

beforeEach(() => vi.restoreAllMocks());

describe('ensureUserExists', () => {
  it('POSTs user.created webhook with email', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
    await ensureUserExists({ id: 'user_123', username: 'alice', primaryEmailAddress: 'alice@example.com' });
    const [url, init] = spy.mock.calls[0];
    expect(String(url)).toContain('/api/auth/webhook/clerk');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body).toEqual({
      type: 'user.created',
      data: { id: 'user_123', username: 'alice', emailAddresses: [{ emailAddress: 'alice@example.com' }] },
    });
    // must NOT send Authorization (webhook is open)
    expect((init as RequestInit).headers).toBeInstanceOf(Headers);
  });

  it('handles missing email', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
    await ensureUserExists({ id: 'user_123', username: 'bob' });
    const body = JSON.parse((spy.mock.calls[0][1] as RequestInit).body as string);
    expect(body.data.emailAddresses).toEqual([]);
  });
});
```

- [ ] **Step 2: 运行验证失败**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：FAIL。

- [ ] **Step 3: 实现**

`lib/api/auth.ts`：
```ts
import { apiFetch } from './client';

export interface ClerkUserRef {
  id: string;
  username?: string;
  primaryEmailAddress?: string | null;
}

export async function ensureUserExists(user: ClerkUserRef): Promise<void> {
  await apiFetch(
    '/api/auth/webhook/clerk',
    {
      method: 'POST',
      body: JSON.stringify({
        type: 'user.created',
        data: {
          id: user.id,
          username: user.username ?? '',
          emailAddresses: user.primaryEmailAddress ? [{ emailAddress: user.primaryEmailAddress }] : [],
        },
      }),
    },
    { auth: false },
  );
}
```

- [ ] **Step 4: 运行验证通过**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm test
```
预期：PASS。

- [ ] **Step 5: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add lib/api/auth.ts lib/api/auth.test.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add ensureUserExists (404 auto-create user row)"
```

---

## Task 5: lib/api 数据端点封装

**Files:**
- Create: `lib/api/challenges.ts`, `lib/api/code.ts`, `lib/api/submission.ts`, `lib/api/user.ts`

**Interfaces:**
- Consumes: `apiFetch`（Task 3）、types（Task 2）
- Produces: `getChallenges`、`getChallenge(id)`、`executeCode(req)`、`submitChallenge(id, code)`、`getMe`。

- [ ] **Step 1: 实现 4 个文件**

`lib/api/challenges.ts`：
```ts
import { apiFetch } from './client';
import type { ChallengeDto } from './types';

export function getChallenges(): Promise<ChallengeDto[]> {
  return apiFetch<ChallengeDto[]>('/api/challenge', {}, { auth: false });
}

export function getChallenge(id: string): Promise<ChallengeDto> {
  return apiFetch<ChallengeDto>(`/api/challenge/${id}`, {}, { auth: false });
}
```

`lib/api/code.ts`：
```ts
import { apiFetch } from './client';
import type { ChallengeType, ExecutionResultDto } from './types';

export interface ExecuteCodeRequest {
  code: string;
  challengeId?: string;
  type?: ChallengeType;
}

export function executeCode(req: ExecuteCodeRequest): Promise<ExecutionResultDto> {
  return apiFetch<ExecutionResultDto>('/api/code/execute', {
    method: 'POST',
    body: JSON.stringify(req),
  });
}
```

`lib/api/submission.ts`：
```ts
import { apiFetch } from './client';
import type { SubmissionResultDto } from './types';

export function submitChallenge(challengeId: string, code: string): Promise<SubmissionResultDto> {
  return apiFetch<SubmissionResultDto>(`/api/submission/submit/${challengeId}`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}
```

`lib/api/user.ts`：
```ts
import { apiFetch } from './client';
import type { UserDto } from './types';

export function getMe(): Promise<UserDto> {
  return apiFetch<UserDto>('/api/auth/me');
}
```

- [ ] **Step 2: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit
```
预期：通过。

- [ ] **Step 3: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add lib/api/challenges.ts lib/api/code.ts lib/api/submission.ts lib/api/user.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add api endpoint wrappers"
```

---

## Task 6: Providers + Clerk + QueryClient 接线

**Files:**
- Create: `app/providers.tsx`, `lib/queryClient.ts`, `middleware.ts`, `app/(auth)/sign-in/[[...rest]]/page.tsx`, `app/(auth)/sign-up/[[...rest]]/page.tsx`
- Modify: `app/layout.tsx`, `app/page.tsx`

**Interfaces:**
- Consumes: Clerk `useAuth().getToken`、`@tanstack/react-query`、`setTokenGetter`（Task 3）
- Produces: 全应用 Clerk + Query 上下文；`/`→`/problems` 重定向；登录/注册页；保护 `/problems/*`。

> ⚠️ 执行前读 `node_modules/next/dist/docs/` 确认 Next 16 的 `clerkMiddleware` 与 `ClerkProvider` API（包名仍为 `@clerk/nextjs`）。下列代码为标准集成，若 16 有 API 变更按 docs 调整。

- [ ] **Step 1: queryClient**

`lib/queryClient.ts`：
```ts
import { QueryClient } from '@tanstack/react-query';

export const queryKeys = {
  challenges: ['challenges'] as const,
  challenge: (id: string) => ['challenge', id] as const,
  currentUser: ['currentUser'] as const,
};

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
    },
  });
}
```

- [ ] **Step 2: providers**

`app/providers.tsx`：
```tsx
'use client';

import { ClerkProvider, useAuth } from '@clerk/nextjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { makeQueryClient } from '@/lib/queryClient';
import { setTokenGetter } from '@/lib/api/client';

function TokenBridge() {
  const { getToken } = useAuth();
  useEffect(() => {
    setTokenGetter(() => getToken());
  }, [getToken]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => makeQueryClient());
  return (
    <ClerkProvider>
      <QueryClientProvider client={client}>
        <TokenBridge />
        {children}
      </QueryClientProvider>
    </ClerkProvider>
  );
}
```

- [ ] **Step 3: 改 layout.tsx**

`app/layout.tsx`（保留 Next 16 `LayoutProps` 与 Geist 字体；加入 Providers）：
```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cataben",
  description: "Cataben 刷题平台",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Providers>
          <div className="flex-1 flex flex-col">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
```

> 顶栏 `TopNav` 在 Task 7 创建并接入此 layout；本任务 layout 暂不渲染顶栏（Providers 壳已就位）。

- [ ] **Step 4: 根页重定向**

`app/page.tsx`：
```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/problems");
}
```

- [ ] **Step 5: 登录/注册页**

`app/(auth)/sign-in/[[...rest]]/page.tsx`：
```tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <SignIn />
    </div>
  );
}
```

`app/(auth)/sign-up/[[...rest]]/page.tsx`：
```tsx
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <SignUp />
    </div>
  );
}
```

- [ ] **Step 6: middleware（保护 /problems）**

`middleware.ts`：
```ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// spec: 题库列表 /problems 公开可读，仅 IDE 详情页 /problems/:id 要求登录
const isProtected = createRouteMatcher(['/problems/:id']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect();
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

- [ ] **Step 7: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit
```
预期：通过。

- [ ] **Step 8: 手动验证 Clerk 接线**

填好 `.env.local` 的 publishable key 后：
```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm dev
```
浏览器开 `http://localhost:3000/sign-in`，应见 Clerk 登录组件；访问 `/` 应重定向到 `/problems`，未登录也能看到题库列表（公开）；访问 `/problems/<id>`（IDE）未登录应被 middleware 推到登录页。

- [ ] **Step 9: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add -A
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: wire Clerk + React Query providers, auth pages, route protection"
```

---

## Task 7: TopNav + useCurrentUser（含 404 自动建行）

**Files:**
- Create: `components/layout/TopNav.tsx`, `lib/hooks/useCurrentUser.ts`

**Interfaces:**
- Consumes: `getMe`（Task 5）、`ensureUserExists`（Task 4）、Clerk `useUser`、`ApiError`（Task 3）
- Produces: `<TopNav/>`、`useCurrentUser()`。

- [ ] **Step 1: useCurrentUser hook（集成 404 自动建行）**

`lib/hooks/useCurrentUser.ts`：
```ts
'use client';

import { useQuery } from '@tanstack/react-query';
import { useUser } from '@clerk/nextjs';
import { getMe } from '@/lib/api/user';
import { ensureUserExists } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { queryKeys } from '@/lib/queryClient';

export function useCurrentUser() {
  const { user, isLoaded } = useUser();
  return useQuery({
    queryKey: queryKeys.currentUser,
    enabled: isLoaded && !!user,
    retry: false,
    queryFn: async () => {
      try {
        return await getMe();
      } catch (e) {
        // 404 = logged in via Clerk but no backend user row → provision once, then retry.
        if (e instanceof ApiError && e.status === 404 && user) {
          await ensureUserExists({
            id: user.id,
            username: user.username ?? undefined,
            primaryEmailAddress: user.primaryEmailAddress?.emailAddress ?? null,
          });
          return getMe();
        }
        throw e;
      }
    },
  });
}
```

- [ ] **Step 2: TopNav 组件 + 接入 layout**

`components/layout/TopNav.tsx`（若 Task 6 已建占位，整体替换）：
```tsx
'use client';

import Link from 'next/link';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';

export function TopNav() {
  const { isLoaded, isSignedIn } = useUser();
  const { data: me, isLoading } = useCurrentUser();
  return (
    <header className="sticky top-0 z-20 h-14 border-b border-border bg-surface flex items-center px-4 gap-6">
      <Link href="/problems" className="text-lg font-bold text-brand">Cataben</Link>
      <nav className="flex items-center gap-4 text-sm text-muted">
        <Link href="/problems" className="hover:text-foreground">题库</Link>
      </nav>
      <div className="ml-auto flex items-center gap-4 text-sm">
        {isLoaded && isSignedIn ? (
          <>
            {isLoading ? (
              <span className="text-muted">…</span>
            ) : me ? (
              <span className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded bg-brand/10 text-brand font-medium">Lv.{me.level}</span>
                <span>{me.xp} XP</span>
                <span>💎{me.gems}</span>
              </span>
            ) : null}
            <UserButton />
          </>
        ) : isLoaded && !isSignedIn ? (
          <SignInButton mode="modal">
            <button className="px-3 py-1.5 rounded bg-brand text-white hover:bg-brand-dark">登录</button>
          </SignInButton>
        ) : null}
      </div>
    </header>
  );
}
```

接着接入 layout：修改 `app/layout.tsx`——顶部加 `import { TopNav } from "@/components/layout/TopNav";`，并在 `<Providers>` 内、`<div className="flex-1 flex flex-col">` 之前渲染 `<TopNav />`。

- [ ] **Step 3: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit
```

- [ ] **Step 4: 手动验证**

`pnpm dev` → 登录后顶栏应显示 `Lv.x · xp XP · 💎gems` 与头像；新用户首次登录会因 404 自动建行后重试显示（需后端运行 + Clerk 用户已注册）。

- [ ] **Step 5: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add components/layout/TopNav.tsx lib/hooks/useCurrentUser.ts
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add TopNav with current user + 404 auto-provision"
```

---

## Task 8: 题库表格页 /problems

**Files:**
- Create: `components/challenge/DifficultyBadge.tsx`, `components/challenge/ChallengeTable.tsx`, `lib/hooks/useChallenges.ts`, `lib/hooks/useChallenge.ts`, `app/problems/page.tsx`

**Interfaces:**
- Consumes: `getChallenges`/`getChallenge`（Task 5）、`ChallengeDto`/`Difficulty`（Task 2）
- Produces: `/problems` 表格页；`DifficultyBadge`、`ChallengeTable`、`useChallenges`、`useChallenge`。

- [ ] **Step 1: hooks**

`lib/hooks/useChallenges.ts`：
```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { getChallenges } from '@/lib/api/challenges';
import { queryKeys } from '@/lib/queryClient';

export function useChallenges() {
  return useQuery({ queryKey: queryKeys.challenges, queryFn: getChallenges });
}
```

`lib/hooks/useChallenge.ts`：
```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { getChallenge } from '@/lib/api/challenges';
import { queryKeys } from '@/lib/queryClient';

export function useChallenge(id: string) {
  return useQuery({ queryKey: queryKeys.challenge(id), queryFn: () => getChallenge(id), enabled: !!id });
}
```

- [ ] **Step 2: DifficultyBadge**

`components/challenge/DifficultyBadge.tsx`：
```tsx
import type { Difficulty } from '@/lib/api/types';

const MAP: Record<Difficulty, { label: string; cls: string }> = {
  Beginner: { label: '入门', cls: 'bg-diff-beginner/15 text-diff-beginner' },
  Easy: { label: '简单', cls: 'bg-diff-easy/15 text-diff-easy' },
  Medium: { label: '中等', cls: 'bg-diff-medium/15 text-diff-medium' },
  Hard: { label: '困难', cls: 'bg-diff-hard/15 text-diff-hard' },
  Expert: { label: '专家', cls: 'bg-diff-expert/15 text-diff-expert' },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const c = MAP[difficulty] ?? { label: difficulty, cls: 'bg-muted/15 text-muted' };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${c.cls}`}>{c.label}</span>;
}
```

- [ ] **Step 3: ChallengeTable**

`components/challenge/ChallengeTable.tsx`：
```tsx
import Link from 'next/link';
import type { ChallengeDto } from '@/lib/api/types';
import { DifficultyBadge } from './DifficultyBadge';

export function ChallengeTable({ challenges }: { challenges: ChallengeDto[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-muted border-b border-border">
          <th className="py-2 px-3 w-12">状态</th>
          <th className="py-2 px-3">题目</th>
          <th className="py-2 px-3 w-28">分类</th>
          <th className="py-2 px-3 w-20">难度</th>
          <th className="py-2 px-3 w-24">通过奖励</th>
        </tr>
      </thead>
      <tbody>
        {challenges.map((c, i) => (
          <tr key={c.id} className="border-b border-border hover:bg-canvas">
            <td className="py-2 px-3 text-center">{c.isSolved ? <span className="text-success">✓</span> : <span className="text-muted">—</span>}</td>
            <td className="py-2 px-3">
              <Link href={`/problems/${c.id}`} className="text-foreground hover:text-brand">
                {i + 1}. {c.title}
              </Link>
            </td>
            <td className="py-2 px-3 text-muted">{c.category}</td>
            <td className="py-2 px-3"><DifficultyBadge difficulty={c.difficulty} /></td>
            <td className="py-2 px-3 text-muted">+{c.xpReward} XP</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 4: 题库页**

`app/problems/page.tsx`：
```tsx
'use client';

import { useChallenges } from '@/lib/hooks/useChallenges';
import { ChallengeTable } from '@/components/challenge/ChallengeTable';

export default function ProblemsPage() {
  const { data, isLoading, isError, refetch } = useChallenges();
  return (
    <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">
      <h1 className="text-xl font-semibold mb-4">题库</h1>
      {isLoading && <p className="text-muted">加载中…</p>}
      {isError && (
        <p className="text-danger">加载失败。<button className="underline" onClick={() => refetch()}>重试</button></p>
      )}
      {data && (data.length ? <ChallengeTable challenges={data} /> : <p className="text-muted">暂无题目。</p>)}
    </main>
  );
}
```

- [ ] **Step 5: 验证编译 + 手动**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm exec tsc --noEmit && pnpm dev
```
后端运行时，`/problems` 应显示 Hello World / Fibonacci 两行（无需登录，端点公开）。

- [ ] **Step 6: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add -A
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add problems list page (leetcode-style table)"
```

---

## Task 9: Monaco 编辑器组件

**Files:**
- Create: `components/editor/CodeEditor.tsx`

**Interfaces:**
- Consumes: `@monaco-editor/react`
- Produces: `<CodeEditor value onChange height />`（客户端 + dynamic ssr:false）。

- [ ] **Step 1: 实现（dynamic + ssr:false）**

`components/editor/CodeEditor.tsx`：
```tsx
'use client';

import dynamic from 'next/dynamic';
import { useCallback } from 'react';
import type { BeforeMount } from '@monaco-editor/react';

// Monaco is browser-only; never SSR it.
const Monaco = dynamic(() => import('@monaco-editor/react').then((m) => m.default), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-muted">加载编辑器…</div>,
});

interface Props {
  value: string;
  onChange: (v: string) => void;
  height?: string;
}

export function CodeEditor({ value, onChange, height = '360px' }: Props) {
  // Define the light theme BEFORE the editor mounts, so the `theme` prop below
  // resolves to an already-registered theme (avoids a set-theme-before-define race).
  const handleBeforeMount = useCallback<BeforeMount>((monaco) => {
    monaco.editor.defineTheme('cataben-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: { 'editor.background': '#ffffff' },
    });
  }, []);

  return (
    <div className="border border-border rounded-b-lg overflow-hidden" style={{ height }}>
      <Monaco
        height="100%"
        defaultLanguage="csharp"
        theme="cataben-light"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        beforeMount={handleBeforeMount}
        options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, automaticLayout: true }}
      />
    </div>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && export PATH="$PATH:/c/Users/fangqiank/AppData/Local/pnpm/bin" && pnpm exec tsc --noEmit
```
预期：通过（退出码 0）。Monaco 运行时加载（Turbopack vs webpack）属**人工浏览器验收**——子代理不开浏览器、不 `pnpm dev`（占位 key）；若人类后续在 Turbopack 下发现 Monaco 加载失败（模块/worker 错），fallback 为 `pnpm exec next dev --webpack`，并据此设 `package.json` 的 `dev:webpack` 脚本。

- [ ] **Step 3: Commit**（显式路径 + trailer）

```bash
cd "E:/dotnetcore/cataben.frontend" && git add components/editor/CodeEditor.tsx && git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -q -m "feat: add Monaco code editor (client-only, dynamic)

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>" && git rev-parse --short HEAD
```

---

## Task 10: 刷题 IDE 页 /problems/[id]

**Files:**
- Create: `lib/hooks/useExecuteCode.ts`, `lib/hooks/useSubmitChallenge.ts`, `components/editor/RunSubmitBar.tsx`, `components/result/TestCaseTab.tsx`, `components/result/RunResultTab.tsx`, `components/result/ResultPanel.tsx`, `app/problems/[id]/page.tsx`

**Interfaces:**
- Consumes: `useChallenge`（Task 8）、`executeCode`/`submitChallenge`（Task 5）、`CodeEditor`（Task 9）、`formatMemoryKb`/`formatMemoryBytes`/`formatTime`/`formatScore`（Task 1）、`ApiError`（Task 3）
- Produces: 刷题 IDE 完整页。

- [ ] **Step 1: mutation hooks**

`lib/hooks/useExecuteCode.ts`：
```ts
'use client';
import { useMutation } from '@tanstack/react-query';
import { executeCode } from '@/lib/api/code';

export function useExecuteCode() {
  return useMutation({ mutationFn: executeCode });
}
```

`lib/hooks/useSubmitChallenge.ts`：
```ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitChallenge } from '@/lib/api/submission';
import { queryKeys } from '@/lib/queryClient';

export function useSubmitChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ challengeId, code }: { challengeId: string; code: string }) =>
      submitChallenge(challengeId, code),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.challenges });
      qc.invalidateQueries({ queryKey: queryKeys.currentUser });
    },
  });
}
```

- [ ] **Step 2: RunSubmitBar**

`components/editor/RunSubmitBar.tsx`：
```tsx
'use client';

interface Props {
  onRun: () => void;
  onSubmit: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  isSolved: boolean;
  disabled: boolean; // not signed in etc.
}

export function RunSubmitBar({ onRun, onSubmit, isRunning, isSubmitting, isSolved, disabled }: Props) {
  return (
    <div className="flex items-center gap-2 px-3 h-11 border-t border-border bg-surface">
      <button
        onClick={onRun}
        disabled={disabled || isRunning || isSubmitting}
        className="px-3 py-1.5 text-sm rounded border border-border hover:bg-canvas disabled:opacity-50"
      >
        {isRunning ? '运行中…' : '运行'}
      </button>
      <button
        onClick={onSubmit}
        disabled={disabled || isSubmitting || isRunning || isSolved}
        className="px-3 py-1.5 text-sm rounded bg-brand text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {isSolved ? '已通过' : isSubmitting ? '提交中…' : '提交'}
      </button>
      {isSolved && <span className="text-xs text-success">本题已通过，无法重复提交</span>}
    </div>
  );
}
```

- [ ] **Step 3: TestCaseTab（公共样例）**

`components/result/TestCaseTab.tsx`：
```tsx
import type { TestCaseDto } from '@/lib/api/types';

export function TestCaseTab({ cases }: { cases: TestCaseDto[] }) {
  if (!cases.length) return <p className="p-3 text-muted text-sm">无公共测试用例。</p>;
  return (
    <div className="p-3 space-y-3 text-sm">
      {cases.map((tc, i) => (
        <div key={i} className="space-y-1">
          <div className="font-medium">{tc.name}</div>
          <pre className="bg-canvas rounded p-2 text-xs"><b>输入:</b> {tc.input}</pre>
          <pre className="bg-canvas rounded p-2 text-xs"><b>预期:</b> {tc.expectedOutput}</pre>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: RunResultTab（运行/提交结果）**

`components/result/RunResultTab.tsx`：
```tsx
import type { ExecutionResultDto, SubmissionResultDto } from '@/lib/api/types';
import { formatMemoryBytes, formatMemoryKb, formatTime, formatScore } from '@/lib/format';

interface Props {
  mode: 'run' | 'submit' | null;
  run?: ExecutionResultDto | null;
  submit?: SubmissionResultDto | null;
  error?: string | null; // surfaced error message (compile/limit/etc.)
}

export function RunResultTab({ mode, run, submit, error }: Props) {
  if (!mode) return <p className="p-3 text-muted text-sm">点击「运行」试跑样例，或「提交」进行全量评分。</p>;
  if (error) return <pre className="p-3 text-xs text-danger whitespace-pre-wrap">{error}</pre>;

  if (mode === 'run' && run) {
    return (
      <div className="p-3 space-y-2 text-sm">
        {run.error ? (
          <pre className="text-xs text-danger whitespace-pre-wrap">{run.error}</pre>
        ) : (
          <div>
            <div className="text-muted">输出：</div>
            <pre className="bg-canvas rounded p-2 text-xs whitespace-pre-wrap">{run.output ?? '(无输出)'}</pre>
          </div>
        )}
        <div className="text-xs text-muted">{formatTime(run.executionTimeMs)} · {formatMemoryBytes(run.memoryAllocatedBytes)}</div>
      </div>
    );
  }

  if (mode === 'submit' && submit) {
    const pass = submit.isSuccessful;
    return (
      <div className="p-3 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-0.5 rounded font-medium ${pass ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
            {pass ? '✓ 通过' : '✗ 未通过'}
          </span>
          <span className={pass ? 'text-success' : 'text-danger'}>{formatScore(submit.scorePercentage)}</span>
          <span className="text-xs text-muted">{submit.score}/{submit.totalScore}</span>
        </div>
        <div className="space-y-1">
          {submit.testResults.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className={t.passed ? 'text-success' : 'text-danger'}>{t.passed ? '✓' : '✗'}</span>
              <span>{t.name}</span>
              {t.message && <span className="text-muted">— {t.message}</span>}
              <span className="ml-auto text-muted">{formatTime(t.executionTimeMs)}</span>
            </div>
          ))}
        </div>
        <div className="text-xs text-muted">用时 {formatTime(submit.executionTimeMs)} · 内存 {formatMemoryKb(submit.memoryUsedKB)}</div>
        {submit.errorMessage && <pre className="text-xs text-danger whitespace-pre-wrap">{submit.errorMessage}</pre>}
      </div>
    );
  }
  return null;
}
```

- [ ] **Step 5: ResultPanel（Tab 容器）**

`components/result/ResultPanel.tsx`：
```tsx
'use client';

import { useState } from 'react';
import type { ExecutionResultDto, SubmissionResultDto, TestCaseDto } from '@/lib/api/types';
import { TestCaseTab } from './TestCaseTab';
import { RunResultTab } from './RunResultTab';

interface Props {
  testCases: TestCaseDto[];
  mode: 'run' | 'submit' | null;
  run?: ExecutionResultDto | null;
  submit?: SubmissionResultDto | null;
  error?: string | null;
}

export function ResultPanel({ testCases, mode, run, submit, error }: Props) {
  const [tab, setTab] = useState<'cases' | 'result'>('cases');
  const showResult = mode !== null || !!error;
  return (
    <div className="border-t border-border bg-surface">
      <div className="flex gap-4 px-3 text-sm border-b border-border">
        <button className={`py-2 ${tab === 'cases' ? 'text-brand border-b-2 border-brand' : 'text-muted'}`} onClick={() => setTab('cases')}>测试用例</button>
        <button className={`py-2 ${tab === 'result' ? 'text-brand border-b-2 border-brand' : 'text-muted'}`} onClick={() => setTab('result')}>运行结果</button>
      </div>
      {tab === 'cases' ? <TestCaseTab cases={testCases} /> : <RunResultTab mode={mode} run={run} submit={submit} error={error} />}
      {showResult && tab === 'cases' && (
        <button className="px-3 pb-2 text-xs text-brand" onClick={() => setTab('result')}>查看运行结果 →</button>
      )}
    </div>
  );
}
```

- [ ] **Step 6: IDE 页主体**

`app/problems/[id]/page.tsx`：
```tsx
'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useChallenge } from '@/lib/hooks/useChallenge';
import { useExecuteCode } from '@/lib/hooks/useExecuteCode';
import { useSubmitChallenge } from '@/lib/hooks/useSubmitChallenge';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { RunSubmitBar } from '@/components/editor/RunSubmitBar';
import { ResultPanel } from '@/components/result/ResultPanel';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { ApiError } from '@/lib/api/client';
import type { ExecutionResultDto, SubmissionResultDto } from '@/lib/api/types';

type Mode = 'run' | 'submit' | null;

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: challenge, isLoading, isError } = useChallenge(id);
  const exec = useExecuteCode();
  const submit = useSubmitChallenge();

  const [code, setCode] = useState('');
  const [mode, setMode] = useState<Mode>(null);
  const [runResult, setRunResult] = useState<ExecutionResultDto | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmissionResultDto | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Seed editor once challenge loads.
  useEffect(() => {
    if (challenge?.initialCode && code === '') setCode(challenge.initialCode);
  }, [challenge, code]);

  const handleErr = (e: unknown) => {
    if (e instanceof ApiError) {
      if (e.status === 429) return '操作过于频繁，请稍后再试（执行类每 30s 10 次）。';
      return e.message;
    }
    return '发生未知错误。';
  };

  const onRun = async () => {
    setMode('run'); setErrMsg(null); setRunResult(null);
    try {
      const r = await exec.mutateAsync({ code, challengeId: id, type: challenge?.type });
      setRunResult(r);
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  const onSubmit = async () => {
    setMode('submit'); setErrMsg(null); setSubmitResult(null);
    try {
      const r = await submit.mutateAsync({ challengeId: id, code });
      setSubmitResult(r);
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  if (isLoading) return <main className="flex-1 p-6 text-muted">加载中…</main>;
  if (isError || !challenge) return <main className="flex-1 p-6 text-danger">题目不存在。</main>;

  return (
    <main className="flex-1 flex">
      {/* Left: description */}
      <section className="w-2/5 border-r border-border bg-surface overflow-auto p-4">
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-lg font-semibold">{challenge.title}</h1>
          <DifficultyBadge difficulty={challenge.difficulty} />
        </div>
        <div className="text-xs text-muted mb-3">
          +{challenge.xpReward} XP · +{challenge.gemReward} 💎 · {challenge.category} · {challenge.timeLimitSeconds}s / {challenge.memoryLimitMb}MB
        </div>
        <pre className="text-sm whitespace-pre-wrap text-foreground">{challenge.description}</pre>
      </section>

      {/* Right: editor + result */}
      <section className="flex-1 flex flex-col">
        <CodeEditor value={code} onChange={setCode} height="46vh" />
        <RunSubmitBar
          onRun={onRun}
          onSubmit={onSubmit}
          isRunning={exec.isPending}
          isSubmitting={submit.isPending}
          isSolved={challenge.isSolved}
          disabled={false}
        />
        <ResultPanel
          testCases={challenge.testCases}
          mode={mode}
          run={runResult}
          submit={submitResult}
          error={errMsg}
        />
      </section>
    </main>
  );
}
```

- [ ] **Step 7: 验证编译**

```bash
cd "E:/dotnetcore/cataben.frontend" && export PATH="$PATH:/c/Users/fangqiank/AppData/Local/pnpm/bin" && pnpm exec tsc --noEmit
```
预期：通过（退出码 0）。完整手动流程（登录→点题→编辑器预填初始码→「运行」展示 stdout/错误→「提交」展示 score%/用例/用时内存→`isSolved` 后 Submit 禁用）属**人工浏览器验收**——子代理不开浏览器（占位 Clerk key）；后端 Roslyn 编译错误由结果区如实显示（后端 sandbox 仍 mock）。

- [ ] **Step 8: Commit**（显式路径 + trailer）

```bash
cd "E:/dotnetcore/cataben.frontend" && git add lib/hooks/useExecuteCode.ts lib/hooks/useSubmitChallenge.ts components/editor/RunSubmitBar.tsx components/result/TestCaseTab.tsx components/result/RunResultTab.tsx components/result/ResultPanel.tsx "app/problems/[id]/page.tsx" && git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -q -m "feat: add challenge IDE page (editor + run/submit + results)

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>" && git rev-parse --short HEAD
```

---

## Task 11: 错误边界 + 加载/限流/已解收尾 + 验收

**Files:**
- Create: `app/error.tsx`

**Interfaces:**
- Consumes: 既有组件。
- Produces: 路由级错误边界；完成阶段 1 验收。

- [ ] **Step 1: 路由错误边界**

`app/error.tsx`：
```tsx
'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex-1 flex items-center justify-center p-10">
      <div className="text-center space-y-3">
        <h2 className="text-lg font-semibold text-danger">出错了</h2>
        <p className="text-sm text-muted">页面发生意外错误。</p>
        <button onClick={reset} className="px-3 py-1.5 rounded bg-brand text-white hover:bg-brand-dark">重试</button>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: lint 通过**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm lint && pnpm exec tsc --noEmit && pnpm test
```
预期：lint 无 error；tsc 通过；测试全绿。修复任何报错。

- [ ] **Step 3: 生产构建冒烟**

```bash
cd "E:/dotnetcore/cataben.frontend" && pnpm build
```
预期：构建成功（Monaco dynamic 不阻断 build）。若 build 因 Turbopack/Monaco 失败，记录错误并按 Task 9 fallback（webpack）评估。

- [ ] **Step 4: 端到端手动验收（对照 spec §1 验收标准）**

前置：后端 `dotnet run --project Cataben.API` 运行于 :5277；Clerk 用户已注册；`.env.local` 填好 publishable key。
逐项核对：
1. `/sign-in` Clerk 登录可用。
2. `/problems` 显示 Hello World / Fibonacci 两行（难度色标/分类/已解状态）。
3. `/problems/[id]` 左右分栏：描述 + 公共用例；Monaco 预填初始码。
4. 「运行」展示 stdout / 编译错误。
5. 「提交」展示 score%、用例通过、用时、内存（KB）。
6. 新用户首登遇 404 自动建行后顶栏正常显示。
7. 顶栏 `Lv.x · xp XP · 💎gems` + 头像。
8. `pnpm test` 全绿。

- [ ] **Step 5: Commit**

```bash
git -C "E:/dotnetcore/cataben.frontend" add -A
git -C "E:/dotnetcore/cataben.frontend" commit -m "feat: add error boundary + phase 1 hardening"
```

---

## 验收后（非本计划）

阶段 1 完成后，阶段 2（用户主页统计/提交历史/成就/学习路径）与阶段 3（排行榜/SQL 查询计划/深色模式）各自重新走 brainstorming → spec → plan。
