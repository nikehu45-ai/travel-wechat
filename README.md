# 旅行攻略助手 · 微信小程序

根据"不知道去哪玩、怎么排路线、哪些景点是坑"的痛点，输入偏好即可生成**个性化旅行攻略**：分天行程 + 地图路线 + 每个景点的**优劣点评（值得去 / 避坑）**，并支持**自由编辑**和**分享**。

- 攻略内容由**大模型**生成（可配置任意 OpenAI 兼容平台）
- 景点经**腾讯地图 POI 校验**补全真实坐标，地图标点/导航用真实数据
- **未配置任何 Key 也能跑通全流程**（内置成都真实景点样例兜底），配上 Key 即真实生成

## 技术栈

原生微信小程序 + 微信云开发（云函数 / 云数据库 / 云存储）。

## 目录结构

```
travel_wechat/
├── project.config.json          小程序项目配置
├── miniprogram/                 前端
│   ├── app.js / app.json / app.wxss
│   ├── envList.js               云环境 ID（需填）
│   ├── config.js                前端可配项
│   ├── pages/                   7 个页面
│   ├── components/              4 个组件
│   └── utils/                   云调用/格式化/海报
└── cloudfunctions/              后端云函数
    ├── generatePlan/            【核心】大模型生成 + POI 校验
    ├── searchPOI/               编辑时搜真实景点
    ├── planCRUD/                我的攻略增删改查
    └── routePlan/               多点路线规划
```

## 最快体验：演示模式（默认开启，零配置）

项目默认 `config.js` 里 `demoMode: true`，**无需开通云开发、无需真实 AppID、无需任何 Key**，导入微信开发者工具即可跑通全流程：

1. 下载安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。
2. 打开工具 → 导入项目 → 目录选 `travel_wechat`。AppID 处点【测试号】即可（演示模式不依赖云）。
3. 进入后直接体验：首页填偏好 → 生成（本地样例，内置成都/西安真实景点）→ 详情看分天行程+地图+优劣点评 → 编辑增删景点 → 保存到我的（存本地缓存）→ 分享生成海报。

> 演示模式下：生成/保存/我的攻略/删除都走**本地样例 + 本地缓存**；地图标点用样例真实坐标；「添加景点」走手动添加。
> 想体验真实 AI 生成和云端存储，把 `miniprogram/config.js` 的 `demoMode` 改为 `false`，再按下方「完整云开发部署」操作。

---

## 完整云开发部署（真实 AI + 云端存储）

先将 `miniprogram/config.js` 的 `demoMode` 改为 `false`，然后按 5 步操作。

### 1. 导入项目
微信开发者工具 → 导入 → 选择本目录 `travel_wechat`。填入你自己的小程序 **AppID**（`project.config.json` 里 `appid` 字段，当前为占位）。

### 2. 开通云开发
工具顶部点【云开发】→ 开通 → 记下**环境 ID**。填到 `miniprogram/envList.js`：
```js
envList: [{ envId: '你的环境ID', alias: '默认环境' }]
```
> 不填也能用「当前环境」，但显式填写更稳。

### 3. 创建数据库集合
云开发控制台 → 数据库 → 新建集合 **`plans`**。
权限设为「仅创建者可读写」（推荐）。

### 4. 上传部署云函数
在 `cloudfunctions` 下的**每个**云函数目录上右键 →【上传并部署：云端安装依赖】。共 4 个：
`generatePlan`、`searchPOI`、`planCRUD`、`routePlan`。

### 5. 配置 Key（可选，但决定"真实性"）
在云开发控制台 →【云函数】→ 对应函数 →【配置】→【环境变量】添加：

| 变量名 | 说明 | 配到哪个函数 |
|---|---|---|
| `LLM_BASE_URL` | 大模型接口地址，如 `https://api.deepseek.com/v1`（不含 `/chat/completions`） | generatePlan |
| `LLM_API_KEY` | 平台密钥 | generatePlan |
| `LLM_MODEL` | 模型名，如 `deepseek-chat` / `qwen-plus` / `gpt-4o-mini` | generatePlan |
| `TENCENT_MAP_KEY` | 腾讯地图 WebService Key | generatePlan、searchPOI、routePlan |

> **不配置 `LLM_*`** → 攻略走内置成都样例（`source: mock`），全流程可演示。
> **不配置 `TENCENT_MAP_KEY`** → 跳过 POI 校验/搜索/真实路线，其余照常。
> Key 只存云端环境变量，**绝不写进前端代码**。

#### 大模型 Key 从哪来
任选一个 OpenAI 兼容平台注册拿 Key（示例）：
- DeepSeek：`LLM_BASE_URL=https://api.deepseek.com/v1`，`LLM_MODEL=deepseek-chat`
- 阿里通义千问（兼容模式）：`LLM_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1`，`LLM_MODEL=qwen-plus`
- 腾讯混元（兼容接口）/ Moonshot / OpenAI 等同理，填对应 baseURL 与 model 即可。

#### 腾讯地图 Key
[腾讯位置服务](https://lbs.qq.com/) → 控制台 → 应用管理 → 创建应用 → 添加 Key，勾选 **WebServiceAPI**。
> 云函数出口 IP 不固定，建议该 Key 的额度/配额按需设置；如需限制可在腾讯控制台配置。

## 使用流程

1. **生成攻略**（首页）：填目的地、天数、预算、同行人、兴趣 → 生成。
2. **看攻略**（详情页）：切换每天，看地图路线 + 景点卡片（推荐理由 / 值得 / 避坑 / 贴士），点「去这里」唤起地图导航。
3. **编辑**（编辑页）：改标题/主题、景点上移下移删除、加备注、增删天、搜索添加真实景点。
4. **保存 / 分享**：保存到「我的攻略」；分享页生成海报，发好友或存相册。

## 真实性说明（重要）

- 每个景点带 `poiVerified` 标记：
  - `true` = 已通过腾讯地图核验，坐标真实、可导航（详情页显示「📍已核实」）。
  - `false` = 未核验（无 Key，或该名称未搜到），显示「坐标待确认」，**不假装真实**。
- 攻略头部标注来源：`🤖 AI 实时生成` 或 `📋 示例攻略`，对用户透明。
- 编辑时新增景点走 POI 搜索，天然带真实坐标。

## 基础库版本

需基础库 **≥ 2.10.0**（Canvas 2D 海报），建议在 `project.config.json` 中保持 `libVersion` 为较新版本。

## 已知边界

- `map` 组件为国内坐标系（GCJ-02），腾讯地图 POI 返回即为此坐标系，直接使用。
- 免费大模型/地图额度有限，生产环境请自行做配额与缓存。
- tabBar 未配图标（纯文字），如需图标在 `app.json` 的 tabBar 项补 `iconPath`。
