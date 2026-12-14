# dsh-charts

![CI](https://github.com/wunengbiao/dsh-charts/actions/workflows/ci.yml/badge.svg)

在 DSH Web 会话里把 **svg** 与 **mermaid** 代码围栏直接渲染成图表：代码即图表，不落文件、不转 PNG、不额外点开预览。**默认用 SVG 画图**；mermaid 只留给节点少、结构简单的小型流程图 / 状态图 / 时序图。插件同时内置一套**自包含的图表设计技能**（选型、Mono 灰阶、版式、编码诚实、自检），画图技巧随插件走，不依赖外部图表项目，也不需要离线拷贝它的模板。

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 92" width="100%" role="img">
  <title>Write an SVG fence and see it rendered inline</title>
  <desc>SVG by default; mermaid only for small, simple diagrams.</desc>
  <rect width="480" height="92" rx="24" fill="#F0EFEB"/>
  <text x="30" y="40" font-size="17" font-weight="700" fill="#1C1C1A" font-family="Inter, system-ui, sans-serif">Write an SVG fence → see it rendered inline</text>
  <text x="30" y="64" font-size="11" fill="#8F8E88" font-family="Inter, system-ui, sans-serif">SVG by default · mermaid only for small, simple diagrams</text>
</svg>
```

## 支持

| 围栏语言 | 渲染 |
| --- | --- |
| mermaid / mmd | Mermaid 11 引擎：流程图、时序图、类图、状态图、饼图、xychart-beta 柱状/折线图、甘特图、时间线、思维导图、象限图、桑基图、矩形树图等（内置技能只会在小型简单结构图上选用它） |
| svg | 直接内联你写的 SVG（默认画法：统计图、结构图、示意图） |

## 选型规则

- **默认 SVG**：统计图，以及流程图、时序图、状态图、类图、ER、甘特图、时间线、思维导图、架构图、象限图、桑基图、树图、层级图等结构图，都让 agent 手写完整 `<svg>` 放进 ` ```svg ` 围栏。
- **mermaid 仅限小型简单结构图**：只有流程图 / 状态图 / 时序图，且同时满足 ≤8 个节点、≤10 条连线或消息、≤3 层、每个标签 ≤16 个全角字符、无子图 / 泳道 / 分组 / 长跨线 / 密集交叉，才允许用 mermaid 围栏。
- 类图、ER、甘特图、时间线、思维导图、架构图、象限图、桑基图、树图、层级图即使节点很少也用 SVG；超过任一门槛、会显得拥挤或拿不准时同样用 SVG。
- 渲染能力不变：插件仍会渲染任何合法的 mermaid 围栏（历史消息、手写围栏照常显示）；这套限制约束 agent 的新图选型，不拦截已有围栏。

## 内置图表技能

插件启动时会把自己携带的 `dsh-charts` 技能注册进 DSH 技能目录（`ctx.skills`），因此在任何会话里都能让 agent：

1. 按**数据形状**选图（类目比较、时间序列、占比、瀑布、相关、分布、进度、排名），结构图默认 SVG、只有小型简单流程图 / 状态图 / 时序图才过 mermaid 门槛，而不是听用户说出图型名；
2. 按 Mono 灰阶与 480×356 卡片版式画图（标题写结论、副标题写图例与口径、发丝线、梯档柱、刻度环、哑铃、垂线散点）；
3. 遵守编码诚实规则（柱状图不断轴、面积用 `sqrt`、每个图元带 `<title>`、确定性数据）；
4. 交付前走一遍 11 条自检，再把完整 `<svg>` 放进围栏，由本插件内联渲染。

技能正文在 `skills/dsh-charts/SKILL.md`，绘图配方在 `skills/dsh-charts/references/chart-grammar.md`（统计图）与 `skills/dsh-charts/references/structure-grammar.md`（结构图）。它们都是本仓库的普通文件，随 npm 包发布；技能只教 agent 怎么画，不读取、不下载、不依赖任何外部图表仓库或 CDN。

想确认它已经生效：新开一个会话，让 agent 画一张图；它应当先加载 `dsh-charts` 技能，再输出 ` ```svg ` 围栏。

图表本身无边框，像图片一样点击即可打开预览：

- 预览浮层无边框、无标题文字，只保留底部缩放条；
- 100% 为适配视口宽度，滚轮或按钮可放大到 500%、缩小到 50%；放大后出现滚动，拖动平移，缩放时保持视口中心不动；点击任意位置（不拖动）或 Esc 退出；
- 背景跟随 GUI 亮/暗主题（mermaid 自动切换 default/dark，SVG 使用自身配色），浅色图表不会在深色遮罩上看不清；
- 流式输出期间显示源码，消息落定后再渲染，避免半截代码闪烁；
- 语法错误时保留源码并显示错误摘要，不阻塞消息其余内容；
- 视口懒渲染 + 串行队列，多图不会卡住页面；
- mermaid 引擎首次出现图表时才按需加载（约 3.5 MB，之后走浏览器缓存）。

## 安装

插件是普通 DSH bundle 包，装进 profile 后对该 profile 的所有会话生效。

从 GitHub 安装（推荐）：

```sh
dsh plugin --profile desktop add github:wunengbiao/dsh-charts
```

其他 profile 把 `desktop` 换成 `web` / `tui` 等即可。

本地开发目录安装：

```sh
dsh plugin --profile desktop add link:/Users/orion/Coding/research/dsh-charts
```

发布到 npm 后也可以：

```sh
dsh plugin --profile web add dsh-charts
```

安装会写入 profile 的 `package.json` 依赖和 `dsh.profile.bundles`。启用 HMR 的宿主会热加载；如果运行时已经缓存了被移动过的链接目标（例如插件目录改过名），需要重启一次桌面应用或 `dsh web` 让新的包解析生效。
## 配置

在 profile 的 cordis.patch.yml 里覆盖行配置：

```yaml
- id: charts
  config:
    theme: auto          # auto | default | dark | neutral | forest | base
    maxTextSize: 50000   # 单张 mermaid 文本上限
    maxEdges: 2000       # 边数上限
```

theme: auto 跟随 GUI 的亮/暗主题；固定值会覆盖自动判断。

## 工作方式

- **Host 半部**（index.js）在 /dsh-charts/mermaid/ 下按需提供本包依赖里的 Mermaid UMD 构建，并在 /dsh-charts/config.json 返回生效配置；同时把 `skills/dsh-charts/` 作为技能提供者注册进 `ctx.skills`，并向系统提示词追加规则：图表默认输出 `svg` 围栏，只有满足小型门槛的流程图 / 状态图 / 时序图才允许 `mermaid`；画图前先加载 `dsh-charts` 技能。
- **Client 半部**（client.js）通过官方的 conversation.chat.markdown.fence HOC slot 注册 mermaid、mmd、svg 三种语言层。围栏内容直接交给 React 组件渲染，不监听 DOM、不改写消息、不依赖代码块选择器。
- 代码围栏是消息的一部分，因此历史消息、重新打开会话、滚动回看都会按同样方式渲染。

## 安全

- Mermaid 固定 securityLevel: 'strict'，标签由 Mermaid 内置的 DOMPurify 清理，suppressErrorRendering 防止错误图落到页面角落。
- 手写 SVG 在内联前经过清洗：移除 script、foreignObject、on* 事件属性、javascript:/外部 href，以及 @import/外部 url()；超过 2 MB 的 SVG 拒绝渲染。
- 没有铺满画布底色的 SVG 会自动补一层白色底板，避免深色主题下深色线条与文字落到深色聊天背景上不可见；已经自带底色的卡片不受影响。
- 渲染失败只显示错误与源码，不执行任何来自消息的脚本。

## 已知限制

- 只处理助手消息里的围栏；用户消息和工具输出里的围栏仍显示为代码。
- 流式输出期间显示源码，落定后渲染。
- 极长的 mermaid 图受 maxTextSize / maxEdges 保护；超限会显示错误。
- 默认 SVG 与 mermaid 门槛通过系统提示词和内置技能约束 agent，不会拦截或改写手写的超限 mermaid 围栏。
- 浏览器端渲染，需要 Web GUI；CLI / TUI 会话不渲染图表。

## 开发

```sh
cd /Users/orion/Coding/research/dsh-charts
npm test        # Node 测试：fence 注册、SVG 清洗、组件渲染、host 路由
npm run check   # 语法检查
```

目录：

```
index.js            Host：配置校验、mermaid 资源路由、系统提示词
client.js           Client：fence 层、mermaid 加载与渲染、SVG 清洗、UI
skills/dsh-charts/  内置技能：SKILL.md + references/chart-grammar.md、structure-grammar.md
cordis.patch.yml    bundle 层（insert 一行）
locale/             插件页显示用的中英文元信息
test/               host 与 client 的 Node 测试
```

## English

Render svg and mermaid fences directly inside DSH Web conversation messages. No files, no PNG conversion, no DOM post-processing: the client registers official Markdown fence layers, lazy-loads Mermaid from a host route on first use, sanitizes hand-written SVG, and follows the GUI theme. SVG is the default for charts and structure diagrams; Mermaid is reserved for small, simple flow, state, or sequence diagrams (at most 8 nodes, 10 edges/messages, depth 3, short labels, no subgraphs/groups/swimlanes), while class/ER, gantt, timeline, mind-map, architecture, quadrant, sankey, treemap, and larger diagrams use hand-written SVG. The host also registers a self-contained chart-design skill from `skills/dsh-charts/`, so chart selection, Mono layout, encoding honesty, and the pre-delivery checklist ship with the plugin rather than an external chart project. Configure theme and size guards through the bundle row; enable it in a profile with dsh plugin --profile <name> add <path|package>.

MIT License.
