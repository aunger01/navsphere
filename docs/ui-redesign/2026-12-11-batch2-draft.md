# NavSphere UI 改版 · 第二批改动草稿（卡片 / 分类区 / 搜索栏）

- 日期：2026-12-11
- 状态：**草稿，待圣上审阅；未动源码、未提交、未推送**
- 基线：本地仓 `_tmp/NavSphere-apply`，HEAD=`5eaf62e`；第一批改动仍在工作区（未提交）
- 依据：`2026-12-11-ui-redesign-assessment.md` + 研究稿 `mockup.html`（Aunger Index · 私人情报台）
- 目标：把第一批埋下的 `.home-shell` 品牌变量**接上组件**，让站点视觉从「工具后台」向「情报台」推进——这是圣上反馈「只变了几个字」后，肉眼可见变化真正落地的一批。

---

## 一、本批范围总览

| 文件 | 改动性质 | 肉眼变化 |
|---|---|---|
| `globals.css` | 追加少量展示型 class（消费第一批变量） | 卡片/分类头/搜索栏换肤 |
| `navigation-card.tsx` | 只加 class，不动任何逻辑/字段 | 卡片重绘为紧凑情报卡 |
| `search-bar.tsx` | 只加 class，不动搜索/快捷键/外链逻辑 | 搜索框换肤 + ⌘K 徽标精修 |
| `navigation-content.tsx` | 只加 class 到分类头/子分类头/卡片网格 | 分区标题分层、子分类细线分隔 |

**硬边界（与第一批一致，绝不越界）**
- 不碰 `navigation.json` 及任何数据字段；不碰搜索匹配、排序、过滤逻辑。
- 不碰外链 / `target` / `_blank` / 页内锚点 `handleAnchorClick` / `⌘K` / `Escape` 逻辑。
- 不碰投稿 / 登录 / 后台 / API / 依赖版本 / 部署配置。
- 变量改动只在 `.home-shell` 作用域，`.dark .home-shell` 一套，**不覆盖**全局 `:root`/`.dark`，后台登录投稿不受影响；全站默认主题 `system` 不动。
- 所有改动均为展示层 class 追加；逐文件可回滚。

---

## 二、逐项改动说明

### 1. `globals.css` —— 追加展示型 class（消费第一批变量）

在文件末尾第一批变量之后追加：

- `.home-shell .site-card`：卡片底用 `hsl(var(--brand-panel))`、边框用 `color-mix(in srgb, hsl(var(--brand-line)) 22%, transparent)`（低对比细边框）、中等圆角（`12px`）、轻微内高光；**不叠加 `backdrop-filter`**（943 卡全量 blur 有性能风险，研究稿红线）。
- `.home-shell .site-card:hover`：仅位移 `-2px` + 边框高亮为 `hsl(var(--brand-accent))`，动效 ≤180ms；沿用现有 hover 语义，不新增持续动画。
- `.home-shell .site-card .site-title`：字重 650、`letter-spacing:-.01em`，颜色 `hsl(var(--brand-text))`。
- `.home-shell .site-card .site-desc`：颜色 `hsl(var(--brand-muted))`，保留单行截断。
- `.home-shell .site-card .site-icon`：图标容器淡色底 `color-mix(in srgb, hsl(var(--brand-accent)) 10%, transparent)`，圆角 12px。
- `.home-shell .site-card .site-ext`：外链提示箭头，`opacity:0`、hover 显形（纯装饰，不影响点击）。
- `.home-shell .section-head`：分类头 flex 基线对齐、底部分隔；`.section-note` 分类副标题用 `--brand-muted`。
- `.home-shell .subhead`：二级分类细线分隔（研究稿 `.subhead::after` 效果）。
- `.home-shell .cmd-search`：搜索框圆角、边框、聚焦态用 `--brand-accent`；`.cmd-kbd` 徽标精修。

> 说明：以上全部走 CSS class， Tailwind v4 的 `@theme` 已把 `--color-*` 映射好，class 内直接用 `hsl(var(--brand-*))` 取色，深浅主题靠 `.dark .home-shell` 自动切换。

### 2. `navigation-card.tsx` —— 卡片换肤（只加 class）

- `Card` 追加 `site-card`（替换/叠加现有 `rounded-xl border ... shadow` 的视觉，逻辑不动）。
- `<div className="space-y-0.5 sm:space-y-1">` 内的 `CardTitle` 追加 `site-title`、`CardDescription` 追加 `site-desc`。
- 图标容器 `<div className="flex-shrink-0 w-8 h-8 sm:w-11 sm:h-11">` 追加 `site-icon`。
- 在标题行加一个纯装饰的外链箭头 `<span className="site-ext">↗</span>`（`aria-hidden`，不改 `href`/`target`）。
- **`isAnchor` 分支、tooltip、`linkTarget`、`handleAnchorClick` 全部原样**。

### 3. `search-bar.tsx` —— 搜索栏换肤（只加 class）

- `Input` 追加 `cmd-search`（圆角/边框/聚焦态）。
- `⌘K` 徽标 `kbd` 追加 `cmd-kbd`。
- **`useEffect` 里的 `⌘K`/`Escape` 监听、`handleItemSelect`、`clearSearch`、`highlightText`、搜索结果渲染全部原样**。

### 4. `navigation-content.tsx` —— 分区标题分层（只加 class）

- 一级分类 `h2` 已带编号/计数（第一批）；外层再套 `section-head`，右侧按需放 `section-note`（若该分类有描述字段则用之，没有则留空，不新增字段）。
- 二级分类 `h3` 追加 `subhead`，呈现细线分隔（研究稿效果）。
- 卡片网格 `grid` 容器追加 `site-grid` 以套卡片间距/内边距（不改列数断点 `grid-cols-1 sm:2 lg:3`）。

---

## 三、本批不做（明确排除，防范围蔓延）

- **品牌首屏 Hero / Featured 精选区**：涉及钦定站点名单（价值取舍），留到第三批或单独定；本批不动。
- **左侧分类轨导航**：属"页面骨架"，第一批已定局部作用域，本批不改其结构。
- **全站默认主题**：仍不改，系统随 `system`。
- **任何功能逻辑**：搜索、锚点、投稿、登录、外链、快捷键，一行不动。

---

## 四、验收清单（本批完成后逐项验）

- [ ] 深色模式（`.dark`）下卡片/分类头/搜索栏换肤生效，浅色模式同样协调。
- [ ] 卡片无 `backdrop-filter`、无多层阴影堆叠（性能红线）。
- [ ] hover 仅位移/边框高亮/淡入，无持续动画。
- [ ] 390px 视口 `scrollWidth === clientWidth`（第一批溢出修复不被本批破坏）。
- [ ] 搜索 `⌘K`、Escape、`handleItemSelect`、外链 `_blank`、页内锚点滚动——功能全部回归通过。
- [ ] 分类计数仍为 943 合计口径，编号 01–12 正常。
- [ ] `tsc --noEmit` 零错误；`next build` 编译通过（警告为项目原有 jose/Edge Runtime）。
- [ ] 后台/登录/投稿页面样式不受 `.home-shell` 变量影响。

---

## 五、回滚点

- 逐文件 `git checkout -- <file>` 即可撤销本批；或 `git stash`（第一批改动一并暂存，需谨慎区分）。
- 本批基于第一批工作区（HEAD=`5eaf62e` + 第一批未提交改动）；未提交前可随时回到第一批状态。

---

## 六、请圣上钦定

1. **卡片换肤力度**：按研究稿「紧凑情报卡」（淡底细边框 + 图标容器淡色底 + hover 微位移）落地，是否认可？
2. **二级分类细线分隔**：`subhead` 效果是否要？还是保持现状的文字标题？
3. **外链箭头 `↗`**：hover 显形的纯装饰箭头是否要？不要可省。
4. **Hero/Featured 仍不做**：本批只做卡片/分类/搜索栏，确认？

圣上若四点依臣妾所议，回「可」字即可；臣妾再动手，仍先出改动、本地实测、完整回归，绝不提交推送。
