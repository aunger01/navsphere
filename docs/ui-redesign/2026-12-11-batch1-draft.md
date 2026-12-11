# 第一批实施草稿（待审阅 · 未动手）

> 建立：2026-12-11
> 基线：`5eaf62e`（`main`，业务源码干净；工作区仅 `docs/ui-redesign/` 未跟踪）
> 状态：**草稿，供审阅**。业务源码零改动，未提交、未推送。
> 范围：设计变量 + 页面骨架 + 移动端溢出修复（对应评估文档第 9 节第一批）

---

## 0. 总原则（红线）

- 只改展示层；禁碰 `navigation.json`、搜索匹配、外链/`_blank`/锚点、登录/后台/投稿/API、React/Next 大版本、部署配置。
- 新增 CSS 变量**不覆盖现有变量值**，避免波及后台、登录、投稿等共用组件。
- 每处改动可单独回滚；改完先本地预览 + 完整回归，再谈提交。

## 1. 拟改文件（第一批）

| 文件 | 改动性质 | 风险 |
|---|---|---|
| `src/styles/globals.css` | 追加品牌设计变量（局部作用域） | 低 |
| `src/components/navigation-content.tsx` | 页面骨架 className 追加 + 移动端溢出裁剪 | 中 |
| `src/components/navigation-card.tsx` | 卡片紧凑化（**建议挪到第二批**，此处仅标记） | 中 |

> 第一批核心其实只有前两个文件。卡片/分类区/搜索栏按评估留到第二批，草稿末尾列了清单但不实施。

## 2. 设计变量（globals.css）

策略：**首页局部作用域**，用 `.home-shell` 包住首页根容器，变量挂在其下，不污染 `:root` / `.dark` 全局。

研究稿关键色 → 项目 HSL 格式（供直接套用）：

| 变量 | 深色值 | 浅色值 | 用途 |
|---|---|---|---|
| `--brand-accent` | `164 79% 72%` | `170 88% 26%` | 电光青强调 |
| `--brand-accent-2` | `81 91% 70%` | `74 100% 25%` | 柠檬绿点缀 |
| `--brand-bg` | `218 33% 5%` | `75 17% 95%` | 主背景 |
| `--brand-panel` | `217 36% 10%` | `0 0% 100%` | 卡片/面板底 |
| `--brand-text` | `210 50% 97%` | `214 28% 10%` | 主文字 |
| `--brand-muted` | `215 17% 61%` | `214 12% 42%` | 次级文字 |
| `--brand-line` | `215 17% 61% / .12` | `214 12% 42% / .12` | 细边框 |

- 深色为默认视觉：`:root` 下 `.home-shell` 用深色组；`.dark .home-shell` 同组（保持一致）；`html:not(.dark) .home-shell` 用浅色组。
  - ⚠️ 决策点 A：是否改**全站默认主题为深色**？改 theme-provider 默认值会影响后台/登录。臣妾建议第一批**不改全局默认**，只在首页层面让深色成为主视觉，浅色仍可切换。
- `--radius` 系列不动（避免破坏 shadcn 组件圆角）。

## 3. 页面骨架（navigation-content.tsx）

只追加 className 与包裹层，不动任何逻辑（搜索、外链、锚点、侧栏开关原样保留）：

1. 根容器 `<div className="flex flex-col sm:flex-row min-h-screen">` → 加 `home-shell` 类，作为变量作用域锚点。
2. `<main>` 顶部 sticky 工具条：保留 6 个功能按钮与顺序，仅收紧间距（`gap-3`→`gap-2`，`px-3`→`px-3` 不变），不改 href/target/aria-label。
3. 分类区 `<section>` 标题：加编号标记（如 `01 /`）与站点数 `small`——纯展示，数据来自现有 `category.title` 与 `items.length`，不新增数据字段。
   - ⚠️ 首屏品牌区（hero）与 Featured 精选区：**建议挪到第二批**。它们要新增 JSX 结构与展示数据，工作量大，且 Featured 涉及「选哪些站点」的价值判断，需圣上单独钦定名单，不宜混在第一批。

## 4. 移动端溢出修复（同文件）

- 现状：`navigation-content.tsx` 第 117–131 行，移动端侧栏外层为 `fixed inset-0`，内层 `fixed right-0 w-3/4 max-w-xs translate-x-full`（关闭态推到视口右侧外）。
- 评估实测：390px 视口 `scrollWidth≈432`，横向溢出约 42px。
- 根因判断（**静态分析，实施阶段需起服务实测复核**）：`fixed` 元素被 transform 推出视口后，在部分浏览器仍计入文档可滚动宽度；关闭态虽 `opacity-0 pointer-events-none`，但容器仍在。
- 修复方案（按稳妥优先）：
  1. **首选**：给该移动端侧栏外层加 `overflow-hidden`，把越界的 transform 子元素裁掉——不动交互、不动 `isSidebarOpen` 逻辑，最安全。
  2. 备选：关闭态内层追加 `invisible`（`translate-x-full invisible`），打开态 `visible`。
  3. 兜底：根容器加 `overflow-x-hidden`（最后手段，可能影响 sticky，需回归验证）。
- 验收：390px 下 `document.documentElement.scrollWidth === 390`。

## 5. 明确不改（第一批）

- 任何 `navigation.json` / 数据层
- 搜索匹配与结果逻辑（navigation-content 的 `searchResults` useMemo、search-bar 的打开方式）
- 卡片外链 `target`/`rel`/锚点 `handleAnchorClick`
- 侧栏展开/收起、锚点滚动 `scrollIntoView`
- 登录 `/admin`、投稿 `/submit`、视频 `/videos`、API、主题切换组件
- 依赖版本、React/Next 大版本、部署配置

## 6. 回滚点

- 改前：确认 `git status` 仅有 `docs/ui-redesign/` 未跟踪，`git rev-parse HEAD == 5eaf62e`。
- 回滚：逐文件 `git checkout -- <file>`；或整体 `git stash`。研究稿目录不受影响。

## 7. 验收清单（第一批）

- [ ] 390px 视口无横向溢出（scrollWidth=390）
- [ ] 搜索、锚点、外链行为与改前一致
- [ ] 943 站点全部渲染
- [ ] 后台/投稿/登录/视频页无样式回归（变量未污染全局）
- [ ] 深色/浅色对比度合格、切换正常
- [ ] 键盘焦点清晰、控制台无新增错误
- [ ] 改动仅限展示层，未提交未推送

## 8. 待圣上钦定的决策点

- **A**：全站默认主题是否改深色？（臣妾建议：否，仅首页深色为主）
- **B**：首屏品牌区 + Featured 是否留在第一批？（臣妾建议：挪第二批，Featured 名单单独定）
- **C**：溢出修复是否先用「加 `overflow-hidden`」最稳妥方案？（臣妾建议：是）

---

## 附：第二批/第三批清单（仅登记，本批不动）

- 第二批：卡片紧凑化（`navigation-card.tsx`）、分类区编号与分组节奏、搜索栏视觉（`search-bar.tsx`）、首屏品牌区、Featured 精选区（名单待定）。
- 第三批：深色/浅色完整回归、响应式断点、性能与可访问性验收。
