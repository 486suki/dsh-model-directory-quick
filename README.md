# 模型目录 · 实时增强选择器

在 DSH 的模型菜单里新增一个 **模型目录** 入口，点击后打开按来源分组的增强选择面板。

![模型目录浅色预览](preview-light.png)

## 自动更新

界面参考 cmdk / shadcn Command、Raycast 与 Linear 的命令面板设计：柔和分层、清晰分组、粘性分组标题、搜索快捷键提示与倍率色签图例，减少高饱和色块堆叠；固定浅色主题，在浅色与深色应用主题下都有一致的可读性。

面板直接读取 DSH 的共享模型目录（与内置模型选择器、`/model` 同一份数据）。因此：

- 新安装/启用、登录或配置好 Key 的模型提供方会自动出现在左侧“模型来源”和可折叠分组中；
- 已有提供方刷新模型目录时，数量、可折叠分组和搜索结果会自动更新；
- 不需要为任何提供方单独写界面，也不会在各个提供方之间硬编码名称。

## 来源颜色标识

- 每个模型来源使用固定的荧光识别色：例如 WorkBuddy 荧光绿、DSH OpenCode Go 电光蓝、ModelGo 霓紫、Ollama 荧光橙、DeepSeek Account / API 为亮靛蓝与霓青；未知来源按来源 ID 稳定取色，新来源无需预先配置颜色。
- 颜色同步出现在左侧来源色点、分组标题的左侧色条与浅色底、模型行前的圆点、当前模型卡的左侧色条与边框、以及推理强度选中按钮上；底色统一采用低饱和混合，扫一眼就能按颜色区分来源，同时保持文字清晰。
- 来源名和模型名前不使用 `DA / OL / MO / WO` 之类缩写徽记，只用纯色圆点和来源色条做标识。
- 标识尺寸与密度：来源导航圆点 10px、模型行圆点 9px、分组标题 36px 高（滚动时粘性吸顶），角标、倍率色签与当前标签同步优化；折叠来源时只旋转箭头，右侧不再显示“已折叠”文字（仍保留 `aria-expanded` 供读屏使用）。
- 搜索框空态显示 `/` 快捷键提示，页脚提供倍率色签图例；切换来源或常用视图时主标题会跟随当前视图变化。
- 推理强度（Reasoning effort）标签与默认档位保留英文原文，各档位名称直接显示共享目录提供的 `name`：提供方给英文（如 `Low / High / Max`）就显示英文，给中文就显示中文，不做二次翻译。
- 常用收藏使用独立的金色星标；成功、警告、错误仍使用各自的语义色，不与来源色混淆。
- 颜色只做视觉识别，不影响模型分组、自动更新或选择行为。

## 倍率的颜色

- 模型名里位于末尾的倍率（例如 `· x0.11`、`x0.00`）会拆成独立的小色签，不再混在模型名中：
  - `x0.00`：荧光绿，表示免费；
  - `x > 0` 且 `≤ x0.10`：霓青；
  - `> x0.10` 且 `≤ x0.50`：荧光黄；
  - `> x0.50`：霓红，提示较高消耗。
- 版本号（如 `V4.1`、`5.4`、`Hy4.1`、`R1`、`M4`）和 `1214` 这类版本角标不使用专门配色，保持普通模型名文字或中性角标；`新` / `New` 角标使用霓青，折扣类角标使用荧光语义色（绿 / 黄 / 红）。
- 这些色签只解析显示文本，不参与搜索和分组逻辑；模型名原文仍用于搜索。

## 使用

1. 点击输入框右下角的当前模型，打开模型菜单。
2. 点击新增的 **模型目录**。
3. 在面板中搜索、按来源筛选、展开/折叠来源分组，点击模型即可切换；当前模型卡片内可直接调整推理强度。
4. 点星标可把模型加入“我的常用”。

也可以在已打开模型菜单后按键盘进入该行，按 Enter 打开。

## 当前范围与限制

- 只覆盖 Composer 模型位对应的增强目录；内置模型选择器、`/model` 和其他插件原有的模型名/价格标签继续保留，不会被替换。
- 常用收藏与折叠偏好保存在当前设备的浏览器本地存储中；**跨会话可用，但跨设备同步尚未实现**（需要账号级偏好存储服务）。
- “新版优先 / 同代高性能优先”排序需要提供方提供发布时间与能力档位元数据；当前目录模型只携带名称、描述、角标和推理强度，因此本版本按目录原顺序展示，不猜测新旧或性能。
- 搜索是**全目录搜索**：按模型名称、ID、描述和提供方/分组名称过滤，命中时自动切回“全部模型”并临时展开命中的来源，清空后恢复原折叠状态；搜索期间按 Enter 不会直接选中第一个结果，需明确点击模型。
- 目录摘要使用“可选条目 / 目录分组”的口径：DSH 目录把辅助模型和兼容路由（例如 `(modlens vision)` 分组）也作为独立分组返回，所以分组数、条目数不等于去重后的底层模型数或提供方品牌数；界面不合并或丢弃这些条目。
- 界面固定使用浅色主题（显式配色，不随 DSH 深色模式切换），保证在两种应用主题下都有一致的对比度与观感；窄屏布局仍建议在具体窗口尺寸下复核。
- 刷新失败时会保留上次目录并明确显示失败提示与重试；单个来源失败会固定显示在顶部告警区，不随列表滚动消失。

## English

Adds a **Model directory** entry to the built-in model menu. The live panel reads the same shared DSH model catalog as the built-in picker, so newly connected providers and refreshed models appear automatically. It supports source grouping with collapsible sections, full-catalog search, local favorites and inline reasoning-effort controls. Favorites and collapse state are stored locally on this device; cross-device sync is not implemented. Apart from a DeepSeek reasoning-effort display rule, the directory UI is not hardcoded per provider. Directory totals count selectable entries and catalog groups as reported by DSH, including auxiliary and compatibility groups. Refresh errors and partial provider failures stay visible above the list. Light theme has been exercised in the current desktop app; dark theme and narrow layouts still need dedicated visual verification. Enter in the search field does not pick a result implicitly; choose a model explicitly.

Every source also gets a stable neon identification colour (for example WorkBuddy neon green, OpenCode Go electric blue, ModelGo neon violet and Ollama neon orange; unknown sources derive a colour from their source ID). The bright colour is repeated in the enlarged 11px sidebar dot, 6px group-header bar, 10px row dot, current-model card and selected effort button. Source and model names carry no abbreviated prefixes such as `DA / OL / MO / WO`; plain colour dots and source-coloured bars do the identification instead. Favorites use a separate gold star; success, warning and error keep their semantic colours. Colour is presentation only and never changes grouping, auto-update or selection behaviour.

Multiplier suffixes in model names (for example `· x0.11` or `x0.00`) become larger neon colour-coded chips: neon green for free, neon cyan for ≤ x0.10, neon yellow for ≤ x0.50 and neon red for higher multipliers. Version markers such as `V4.1` or `M4` and numeric version badges such as `1214` stay plain text or a neutral badge; `New` badges use neon cyan and discount badges use the fluorescent semantic tones.
