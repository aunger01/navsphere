# 首页 UI 改版说明（Aunger Index · 私人情报台）

- 日期：2026-12-11
- 起点基线：`5eaf62e`（本地快照）；因远端被 force push 重写，最终基于 `origin/main`（`0eda13a`）**重放**改版补丁
- 性质：**展示层为主**，另含一处数据层收敛（删 g1）与站点配置补充（`logoDark` / `favicon`）；全程未改数据读写链路、未改业务逻辑、未动登录投稿
- 设计依据：[`mockup.html`](./mockup.html)（研究稿）

### 本次提交清单（均已上线 main，CF Pages 构建成功）

| 提交 | 内容 |
|---|---|
| `63f3dee` | 首页 UI 改版 Aunger Index（展示层，样式全部收敛 `.home-shell`；后台补 `logoDark` 字段防 zod strip 丢失） |
| `b63ed01` | 数据层删 g1「常用推荐」（12/71/961 → 11/70/952，口径对齐） |
| `fd1f78a` | Hero 标语 →「千挑万选，只留好站。」 |
| `f9e6e08` | 深浅双 favicon 与 logo 同源 + 修复 `/favicon.ico` 404 |

## 1. 改了什么

| 模块 | 文件 | 变更 |
|---|---|---|
| 首页容器 | `src/app/page.tsx` | 使用 `<Container fluid>`，让侧栏贴死视口左边 |
| 容器组件 | `src/components/ui/container.tsx` | 新增可选 `fluid`（默认 false，其它页面行为不变） |
| 首页内容 | `src/components/navigation-content.tsx` | Hero 首屏、8 个快捷胶囊、本周精选、三段式标题；顶栏折叠按钮；统计改为按数据实时计算 |
| 侧栏 | `src/components/sidebar.tsx` | 新增 `decorated` 开关（仅首页启用）：编号 / 计数 / 底部署名 / 双 logo / 折叠图标轨 / 滚动高亮 |
| 站点卡 | `src/components/navigation-card.tsx` | 换成研究稿「单字色块」图标、标题单行截断、外链箭头 |
| 单字图标 | `src/components/letter-avatar.tsx` | 由 360 色相哈希改为研究稿六色（青/柠檬/蓝/紫/橙/粉），仍按标题确定性取色 |
| 搜索栏 | `src/components/search-bar.tsx` | 仅加样式类 `cmd-search` / `cmd-kbd` |
| 样式 | `src/styles/globals.css` | 新增首页品牌变量与样式，全部限定 `.home-shell` 作用域 |
| 站点配置 | `src/navsphere/content/site.json` | `logo` 换 `alogo-index-light.png`，新增 `logoDark` 指向 `alogo-index-dark.png` |
| 类型 | `src/types/site.ts` | `appearance.logoDark?: string`（可选，旧数据回落到 `logo`） |
| 后台 | `src/app/admin/site/page.tsx` | 补 `logoDark` 字段与「深色模式 Logo URL（可选）」输入框 |
| 资源 | `public/assets/images/alogo-index-light.png` / `alogo-index-dark.png` | 深浅两套 logo（同形状不同配色） |

数据层 `src/navsphere/content/navigation.json` 先同步为现网 `main` 版本：**12 类 / 71 子类 / 961 站**（本地旧快照 943 站，缺「工具聚合 → 仿真系统」等），随后在 1.1 节删除 g1，最终为 **11 类 / 70 子类 / 952 站**。

### 1.1 数据层收敛：删除 g1「常用推荐」

顶部 8 个快捷胶囊接管了原 g1 的全部有效入口后，该分类已无独立价值，故整类删除（含 1 个子分类、9 个站点）：

| 项 | 删除前 | 删除后 |
|---|---|---|
| 一级分类 | 12 | **11** |
| 二级分组 | 71 | **70** |
| 收录站点 | 961 | **952** |
| Hero 统计 | 961 / 12 / 71 | **952 / 11 / 70** |
| 页面卡片 | 952 | 952（不变） |
| 侧栏 | 11 项 | 11 项（编号自动重排为 01–11） |
| 搜索可命中条目 | 961 | 952（少的就是这 9 条入口） |

被删的 9 条去向：安杰主页、智能AI、影音阅读、传送文件、办公设计、PDF编辑、天气预报 7 条已由胶囊承载；邮箱短信、聚合网盘搜索 为明确不再收录项。
同时清理了为「隐藏 g1」而写的死代码：`SHOW_FAVORITES_SECTION` 常量、`filter(c => c.id !== 'g1')`、`SECTION_META.g1`。


### 1.2 站点图标（favicon）与 logo 统一

改版前标签页图标是**旧品牌色（黄）+ 深灰方块底**，与青绿系 logo 不是一套；且 `layout.tsx` 指向的 `/favicon.ico` 文件并不存在，`/submit`、`/auth/signin` 的图标实测 **404**。

现改为**直接沿用 logo 图形**（A + 放大镜，透明底、原渐变、原粉点，不加底板不改造型），并利用 logo 本身的深浅两版做主题自适应：

| 文件 | 用途 |
|---|---|
| `public/assets/images/favicon-light-{16,32,48,64,180,512}.png` | 浅色主题（深橄榄绿版 logo） |
| `public/assets/images/favicon-dark-{16,32,48,64,180,512}.png` | 深色主题（柠檬绿版 logo） |
| `public/assets/images/apple-touch-icon.png` | iOS 主屏 180px（米白底，iOS 不吃透明底） |
| `public/favicon.ico` | 多尺寸（16/32/48）打包，兜底旧浏览器 / 直连访问 |
| `src/lib/favicons.ts` | 统一生成 `icons` 元数据：浅色 + 深色两条 `media` 记录 + ico + apple |

`layout.tsx` / `page.tsx` / `videos/page.tsx` / `videos/player/page.tsx` / `admin/layout.tsx` 全部改走 `buildFavicons()`；`site.json` 的 `appearance.favicon` 指向浅色版，后台仍可替换（深色版固定走 `favicon-dark-32.png`）。

> 图标缓存很顽固：换完后普通刷新往往仍是旧图，需强刷（Ctrl+F5）或清站点数据。这是浏览器行为，不是部署问题。

## 2. 行为边界

- `Container` 的 `fluid` 默认关闭，`/submit`、`/videos`、`/videos/player` 布局不变。
- `Sidebar` 的 `decorated` 默认关闭，`/videos` 侧栏仍为原结构：宽 256、logo 24、行高 36、无编号与底部署名。
- 后台 `admin/` 使用独立布局，不引用 `sidebar` / `navigation-card` / `navigation-content`；后台 logo 仍为硬编码 `alogo.webp`，不受 `site.json` 影响。
- 搜索覆盖全部 **11 类 / 952 站**，结果点击直接打开外链，不依赖页面锚点。
- 原 `g1「常用推荐」`分类已整类删除（入口由 Hero 胶囊 + 本周精选承载），数据层与页面可见量口径一致。

## 3. 维护须知

1. **Hero 快捷胶囊锚点写死**：`#64`（国内大模型）、`#agent_skills`、`#4`（影视聚合）、`#25`（云盘空间）、`#39`（在线设计）、`#24`（格式转换）。若后台删改这些子分类 id，胶囊会变死锚点，需同步改 `navigation-content.tsx` 的 `HERO_SHORTCUTS`。
2. **一级标题英文副标写死**：`SECTION_META` 按 `g2`–`g12` 映射。后台新增分类（g13）不会报错，但会显示 `Collection`、右侧说明为空，需补一行。
3. **本周精选 4 张卡硬编码**（DaedalOS / wasmdroid / 沙雕APP / 奇趣网站收藏家），不随数据层增删变化，换站需改源码。
4. **站点卡不再显示真实 favicon**，改用首字母色块；如需恢复，把 `NavigationCard` 中的 `LetterAvatar` 换回 `SiteFavicon` 即可。
5. **后台保存外观设置**：`logoDark` 已加入表单 schema；若留空，`site.json` 写入空串，首页自动回落到 `logo`。**不要**从 schema 中删除该字段，否则 zod 会 strip 掉它，保存后深色 logo 配置丢失。
6. **统计口径**：Hero 与侧栏底部均为数据层实算，现为 **952 站 / 11 分类 / 70 子类**，页面卡片数同值（g1 删除后已无口径差）。
7. 其它页面（`/videos`、`/submit`）深色模式下仍使用浅色版 logo，偏暗但可见；只有首页做了深浅双 logo。

## 4. 验证记录

- `npx tsc --noEmit`：0 错误。
- 路由：`/` 200、`/videos` 200、`/videos/player` 200、`/submit` 200、`/auth/signin` 200、`/admin` 307（未登录跳转）、`/api/site` 200、`/api/navigation` 200。
- 首页侧栏：11 项、编号 01–11 / 图标 / 计数齐全、底部「11 个分类 / 952 个站点」；折叠后槽位宽 72px 且图标可见。
- `/videos` 与线上对比：侧栏宽 256、logo 24×24、条目高 36、无 `nav-num` / `nav-foot` / `nav-label`。
- 数据层：在 `origin/main`（同现网，961 站）基础上删除 g1，现 **11 类 / 70 子类 / 952 站**；本地 `python -m json.tool` 校验通过。
- 首页实测：Hero `952 / 11 / 70`、分类标题编号 `01–11`、`.site-card` 952 张、无 `#g1` 锚点、控制台 0 报错。
- 非首页作用域 CSS 泄漏扫描：0 条。
- 标语改动后线上实测：`千挑万选， / 只留好站。`，高亮词「好站」，统计仍 `952 / 11 / 70`，控制台 0 报错。
- 图标：`/`、`/videos`、`/submit` 三页 head 均输出 4 条 icon 记录 + `apple-touch-icon`；四个资源 URL 全 200（`/favicon.ico` 原 404 已修复）。
- 线上部署：四次提交均可查 `CF Pages completed success`。

## 5. 回滚

按提交粒度回滚（互不牵连，均已上线）：

```bash
git revert f9e6e08   # 图标：回退到旧黄 favicon（/favicon.ico 会重新 404）
git revert fd1f78a   # 标语：回到「把好用的，留在手边。」
git revert b63ed01   # 数据层：恢复 g1，回到 12 类 / 71 子类 / 961 站
git revert 63f3dee   # 首页 UI 改版整体
```

数据层如需回到改版前快照，可用 `_tmp/backup-navsphere-local-20261211-160442.json`（943 站旧版，仅本地留存，未入库）。
若只想恢复 g1「常用推荐」，可从提交 `63f3dee` 取回 `navigation.json` 中 `"id": "g1"` 的整段对象，并同步恢复 `SECTION_META.g1`。

## 6. 过程稿

同目录下 `2026-12-11-*.md` 为本次改版的分批实施草稿与评估记录，正文中的「未提交 / 待审阅」为当时状态，最终以本文件为准。

图标 head 记录明细：`shortcut icon(/favicon.ico)`、`icon(light, media=light)`、`icon(dark, media=dark)`、`icon(/favicon.ico, sizes=any)`、`apple-touch-icon`。资源体积：`/favicon.ico` 3674B、`favicon-light-32.png` 1137B、`favicon-dark-32.png` 1156B、`apple-touch-icon.png` 9741B；16px 在浅/深标签栏下均可辨出 A 字形轮廓。
