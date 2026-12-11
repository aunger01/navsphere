# NavSphere UI 改版 · 第三批改动草稿（Hero / Featured / 响应式回归）

- 日期：2026-12-11
- 状态：**草稿，待圣上审阅；未动源码、未提交、未推送**
- 基线：本地仓 `_tmp/NavSphere-apply`，HEAD=`5eaf62e`；第一、二批改动仍在工作区（未提交）
- 依据：`2026-12-11-ui-redesign-assessment.md` + 研究稿 `mockup.html`
- 目标：补上品牌首屏（Hero）与精选区（Featured），完成深浅与响应式全面回归；这是三批中的最后一批。

---

## 一、现网数据核实（Hero 口径与锚点）

从 `navigation.json` 实测（与评估文档一致）：

| 指标 | 值 |
|---|---|
| 一级分类 | 12 |
| 站点合计 | 943 |
| 二级分组合计 | 70（1+5+2+4+3+10+4+4+4+9+18+6） |

真实分类 id（Hero chips 锚点必须用这些，否则点了不跳）：

`g1` 常用推荐 · `g2` 智能AI · `g3` 导航搜索 · `g4` 影视阅读 · `g5` 游戏聚合 · `g6` 软件聚合 · `g7` 工具聚合 · `g8` 网盘资源 · `g9` 邮箱短信 · `g10` 代码聚合 · `g11` 办公设计 · `g12` 公共服务

> ⚠️ 研究稿 chips 用的是 `#ai`/`#code` 等**简写占位 id**，线上不存在。落地一律替换为真实 `g*` id——这是功能红线。

---

## 二、本批范围总览

| 文件 | 改动性质 | 肉眼变化 |
|---|---|---|
| `globals.css` | 追加 Hero / Featured 展示 class | 品牌首屏 + 精选区样式 |
| `navigation-content.tsx` | 在分类列表前插入 Hero + Featured 两个展示区块 | 首屏大而醒目、精选区四卡 |
| 其他 | 响应式回归验证（不改逻辑） | — |

**硬边界（延续前两批）**
- 不碰 `navigation.json` 及任何数据字段；不碰搜索/锚点/外链/快捷键逻辑。
- Hero/Featured 的站点链接用现网真实存在的站点数据或公开真实 URL，`target`/`rel` 沿用项目约定（`_blank` + `noopener noreferrer`）。
- 样式全在 `.home-shell` 作用域，深浅随 `.dark .home-shell`；不改全站默认主题。
- Hero chips 用真实 `g*` 锚点 + 平滑滚动（项目已有 `html scroll-smooth`）。
- 不引入新依赖、不动 React/Next 版本。

---

## 三、逐项改动说明

### 1. `globals.css` —— 追加 Hero / Featured class

- `.home-shell .hero`：品牌首屏容器，深色微弱内高光渐变、中等圆角、内边距；参考研究稿 161–188 行。
- `.home-shell .hero-eyebrow` / `.hero-title` / `.hero-title span`（强调字用 `--brand-accent`）/ `.hero-copy` / `.hero-chips` / `.hero-chip`。
- `.home-shell .hero-stats` / `.stat` / `.stat b`（等宽大字）/ `.stat span`；`.stat.accent` 用品牌色。
- `.home-shell .featured` / `.feature-card` / `.feature-top` / `.feature-tag` / `.feature-icon` / `.feature-card h3` / `.feature-card p`。
- 响应式：桌面 Hero 两栏（文案 + 数据）、Featured 四列；中屏两列；手机 Hero 单栏、Featured 单列。断点沿用项目 Tailwind 断点。
- **性能**：Hero/Featured 仅少量卡片，可轻度用渐变；但 Featured 卡片同样不堆多层阴影、不用持续动画。

### 2. `navigation-content.tsx` —— 插入 Hero + Featured 区块

- 位置：`<div className="px-3 sm:px-6 py-3 sm:py-6"><div className="space-y-6">` 之内、分类 `map` 之前。
- **Hero**：
  - eyebrow：`Curated by Aunger / 2026`（沿用研究稿，署名 Aunger 已钦定）
  - 标题：`把好用的，留在手边。`（"手边"用强调色）
  - 定位文案：研究稿那句（人工精选的私人好站集合…）
  - chips：6 个，锚点用真实 id（如 智能AI→`g2`、代码聚合→`g10`、办公设计→`g11`、工具聚合→`g7`、影视阅读→`g4`、网盘资源→`g8`）
  - 数据标记：`943` 精选站点 / `12` 主题分类 / `70` 二级分组 / `01` 持续更新
- **Featured**：4 张精选卡，标题"本周精选"，`Editor's picks` 眉标。

### 3. 响应式回归（不改逻辑，只验证）

- 桌面 1440 / 中屏 900 / 手机 390 三档截图核对 Hero/Featured/分类区布局。
- 390px `scrollWidth === clientWidth`（前两批溢出修复不被破坏）。
- 深浅两色全面核对。
- `tsc --noEmit` 零错误。

---

## 四、两处价值取舍——请圣上钦定（臣妾绝不自选）

### A · Featured 精选哪 4 个站点？

研究稿占位用了 **ChatGPT / GitHub / Figma / Notion**（均为公开真实 URL，仅作示意）。这三批落地必须换成圣上认可的名单。臣妾给三个方向：

- **甲 · 照研究稿**：ChatGPT / GitHub / Figma / Notion（国际知名，但站内用户是否常用存疑）
- **乙 · 站内高频**：从现网 943 站里按分类各挑一个代表（如 豆包 / DeepSeek / GitHub / 某设计工具），需臣妾先列候选清单请圣上圈定
- **丙 · 暂不做 Featured**：只做 Hero，精选区留空或延后——最保守，零价值取舍

臣妾倾向**乙**，但需圣上给 4 个（或更多候选由臣妾列、圣上圈）。若圣上无指定，默认按**甲**落地（研究稿已定、链接真实）。

### B · Hero 标题与 chips 是否照研究稿？

- 标题"把好用的，留在手边。"、文案、eyebrow 均沿用研究稿（署名 Aunger 已钦定）——是否认可？
- chips 6 个分类顺序是否认可（臣妾按研究稿对应到真实 id）？

---

## 五、本批不做（明确排除）

- 不动搜索栏逻辑、分类标题结构（前两批已定）。
- 不新增/删除任何站点数据。
- 不改左侧分类轨、页脚、投稿/登录/后台。
- 不动全站默认主题。

---

## 六、验收清单

- [ ] Hero 品牌首屏在深/浅两色下醒目协调，数据口径 943/12/70 正确。
- [ ] Hero chips 锚点用真实 `g*` id，点击平滑滚动到对应分类（功能回归）。
- [ ] Featured 4 卡链接真实、`target=_blank`+`noopener`、打开方式正确。
- [ ] 1440/900/390 三档布局无溢出、无错乱；390px `scrollWidth===clientWidth`。
- [ ] 前两批功能回归：搜索 ⌘K、锚点滚动、外链、卡片 hover 箭头——全部正常。
- [ ] `tsc --noEmit` 零错误；编译通过。

---

## 七、回滚点

- 逐文件 `git checkout -- <file>` 可撤销；本批基于前两批工作区，未提交前可随时回退。

---

## 八、请圣上钦定

1. **Featured 名单**：甲（研究稿四站）/ 乙（臣妾列站内候选供圈）/ 丙（暂不做）？
2. **Hero 标题文案 + chips 顺序**：照研究稿，认可否？
3. 若两点依臣妾所议（甲 + 照研究稿），回「可」字即可，臣妾即动手。

圣上示下。
