import { LocalizationEntry, PluginFileEntry, ToolchainConfig } from "../types/ide";

export const LOCALIZATION_ENTRIES: LocalizationEntry[] = [
  { key: "agent.mode.build", category: "智能体模式", originalEn: "Build Mode — Direct code editing & generation", translatedZh: "构建模式 — 直接编写与重构 ArkTS 代码" },
  { key: "agent.mode.plan", category: "智能体模式", originalEn: "Plan Mode — Read-only architecture analysis & planning", translatedZh: "规划模式 — 只读工程分析、架构拆解与方案设计" },
  { key: "agent.mode.goal", category: "智能体模式", originalEn: "Goal Mode — End-to-end autonomous build & debug loop", translatedZh: "目标模式 — 端到端自主编码、编译修复与设备调试闭环" },
  { key: "tool.arkts_check", category: "MCP 工具", originalEn: "Run ArkTS strict syntax and type check", translatedZh: "执行 ArkTS 严格类型与 V1/V2 装饰器语法检查" },
  { key: "tool.update_todos", category: "MCP 工具", originalEn: "TodoWrite — Create and track agent task breakdown", translatedZh: "更新 Todo 清单 — 实时拆解并同步智能体任务进度" },
  { key: "tool.hvigor_build", category: "MCP 工具", originalEn: "Invoke hvigorw assembleHap build pipeline", translatedZh: "调用 hvigorw assembleHap 执行鸿蒙工程编译构建" },
  { key: "tool.hdc_deploy", category: "MCP 工具", originalEn: "Connect target device via HDC, install HAP and tail hilog", translatedZh: "通过 HDC 连接真机/模拟器、安装 HAP 包并抓取 hilog 日志" },
  { key: "tool.harmony_docs", category: "MCP 工具", originalEn: "Query HarmonyOS NEXT SDK & ArkUI knowledge base", translatedZh: "检索 HarmonyOS NEXT SDK、ArkUI 组件与 Skill 规范库" },
  { key: "ui.panel.title", category: "工作台视图", originalEn: "DevEco Code Assistant", translatedZh: "DevEco Code 智能体" },
  { key: "ui.action.new_session", category: "交互操作", originalEn: "New Agent Session", translatedZh: "新建智能体对话" },
  { key: "ui.action.apply_patch", category: "交互操作", originalEn: "Apply Changes to Active Editor", translatedZh: "应用变更至当前编辑器" },
  { key: "ui.diagnostic.no_any", category: "诊断提示", originalEn: "ArkTS prohibits 'any' or 'unknown' types in strict mode", translatedZh: "ArkTS 严格模式禁止使用 'any' 类型，请替换为明确的接口定义" },
  { key: "ui.settings.deveco_home", category: "插件设置", originalEn: "DevEco Studio Installation Path (DEVECO_HOME)", translatedZh: "DevEco Studio 安装路径 (DEVECO_HOME)" },
];

export const PLUGIN_CAPABILITIES = [
  { id: "project.read", level: "低风险", title: "工程文件读取", desc: "读取当前工作区中的 .ets、module.json5、hvigorfile.ts 等源码与配置文件" },
  { id: "project.write", level: "高权限", title: "工程文件写入", desc: "在构建/目标模式下将 DevEco Code 智能体生成的 ArkTS 代码写入项目" },
  { id: "agents", level: "中风险", title: "OpenIDEA 智能体会话接管", desc: "对接 wit/agents.wit，支持多轮上下文检索、工具轨迹与会话分支" },
  { id: "process:hvigorw", level: "高权限", title: "Hvigor 构建进程调用", desc: "受控执行项目根目录下的 ./hvigorw assembleHap 编译任务" },
  { id: "process:hdc", level: "高权限", title: "HDC 设备调试桥接", desc: "受控执行 hdc list targets / install / hilog 真机调试命令" },
  { id: "storage", level: "低风险", title: "插件本地隔离存储", desc: "保存已启用的中文 Skill 规则、对话记录与工具链偏好（上限 64 MiB）" },
];

function buildCommonFiles(toolchain?: ToolchainConfig) {
  const devecoHome = toolchain?.devecoHome || "/Applications/DevEco-Studio.app/Contents";
  const sdkApi = toolchain?.sdkApi || "API 15";
  const buildMode = toolchain?.buildMode || "debug";
  const targetDevice = toolchain?.targetDevice || "emulator-5554 (HarmonyOS NEXT 5.0)";
  const upstreamProvider = toolchain?.upstreamProvider || "deepseek-coder";
  const activeSkills = toolchain?.activeSkills || ["ArkUI-V2状态管理", "ArkTS严格语法规范", "Stage模型生命周期"];

  const settingsSchema: PluginFileEntry = {
    path: "settings.schema.json",
    language: "json",
    description: "OpenIDEA [contributes.settings] 标准设置表单 Schema（Settings › Plugins 内自动生成中文配置项）",
    content: JSON.stringify(
      {
        properties: {
          devecoHome: {
            type: "string",
            title: "DevEco Studio 安装路径 (DEVECO_HOME)",
            default: devecoHome,
          },
          agentMode: {
            type: "string",
            title: "默认智能体工作模式",
            enum: ["build", "plan", "goal"],
            default: "build",
          },
          provider: {
            type: "string",
            title: "DevEco Code 推理引擎",
            enum: ["deepseek-coder", "huawei-pangu", "claude-sonnet", "qwen-coder"],
            default: upstreamProvider,
          },
          locale: {
            type: "string",
            title: "插件界面与提示词语言",
            enum: ["zh-CN", "en-US"],
            default: "zh-CN",
          },
        },
      },
      null,
      2
    ),
  };

  const devecoConfig: PluginFileEntry = {
    path: "deveco.config.json",
    language: "json",
    description: "自动同步当前工作台配置的 DevEco Code 中文运行配置（Provider、SDK、Skill 与设备目标）",
    content: JSON.stringify(
      {
        $schema: "https://gitcode.com/openharmony-sig/deveco-code/schema.json",
        locale: "zh-CN",
        provider: upstreamProvider,
        harmonyos: {
          sdkApi,
          devecoHome,
          buildMode,
          targetDevice,
        },
        agent: {
          defaultMode: "build",
          multiSession: true,
          todoTracking: true,
          systemPromptPrefix:
            "你是集成在 OpenIDEA 中的 DevEco Code 中文智能体，请遵循 ArkTS 严格静态类型规范与 HarmonyOS NEXT Stage 模型架构。",
        },
        skills: activeSkills,
      },
      null,
      2
    ),
  };

  const i18nFile: PluginFileEntry = {
    path: "i18n/zh-CN.json",
    language: "json",
    description: "将 deveco-code 原生英文菜单、智能体模式、工具提示与系统提示词完整翻译为简体中文",
    content: `{
  "plugin": {
    "name": "DevEco Code 鸿蒙智能体",
    "subtitle": "基于 openharmony-sig/deveco-code 的 OpenIDEA 插件",
    "status.ready": "智能体就绪",
    "status.running": "正在调用鸿蒙工具链..."
  },
  "modes": {
    "build": {
      "label": "构建模式 (Build)",
      "description": "直接编写、修改并重构 ArkTS / Stage 工程代码"
    },
    "plan": {
      "label": "规划模式 (Plan)",
      "description": "只读分析工程结构，制定 ArkUI V2 迁移或架构方案"
    },
    "goal": {
      "label": "目标模式 (Goal)",
      "description": "端到端闭环：编码 -> ArkTS 检查 -> Hvigor 构建 -> HDC 部署"
    }
  },
  "tools": {
    "update_agent_todos": "更新 Todo 清单",
    "read_project_file": "读取工程文件",
    "write_project_file": "写入 ArkTS 代码",
    "run_arkts_check": "ArkTS 严格检查",
    "run_hvigor_build": "Hvigor 构建工程",
    "run_hdc_command": "HDC 设备调试",
    "search_harmony_docs": "检索鸿蒙知识库"
  },
  "prompts": {
    "system_prefix": "你是集成在 OpenIDEA 中的 DevEco Code 鸿蒙智能体，请严格遵循 ArkTS 静态类型约束与 HarmonyOS NEXT Stage 模型规范，并使用简体中文与开发者交互。"
  }
}
`,
  };

  const agentAcpToml: PluginFileEntry = {
    path: "agents/deveco-code.toml",
    language: "toml",
    description: "OpenIDEA 原生 ACP 智能体配置（放入 %APPDATA%\\ai.l0ng.openidea\\agents\\ 即可在顶部「新建任务」直接调用）",
    content: `id = "deveco-code"
name = "DevEco Code (鸿蒙智能体)"
command = "deveco"
args = ["acp"]
description = "基于 openharmony-sig/deveco-code 的 HarmonyOS NEXT / ArkTS 编程智能体"

[env]
LANG = "zh_CN.UTF-8"
DEVECO_HOME = "${devecoHome}"
`,
  };

  const uiIndex: PluginFileEntry = {
    path: "ui/index.html",
    language: "html",
    description: "OpenIDEA 右侧停靠 WebView：仅需点击「启动/关闭」与「登录」，自动绑定当前打开的 IDE 工程并直连本地 DevEco Code CLI",
    content: `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DevEco Code 智能体</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f5f5f7;
      --surface: #ffffff;
      --surface-soft: #f0f2f5;
      --ink: #111827;
      --muted: #6b7280;
      --faint: #9ca3af;
      --blue: #0066ff;
      --blue-soft: rgba(0, 102, 255, 0.1);
      --green: #16a34a;
      --green-soft: rgba(22, 163, 74, 0.14);
      --amber: #d97706;
      --amber-soft: rgba(217, 119, 6, 0.14);
      --red: #dc2626;
      --red-soft: rgba(220, 38, 38, 0.12);
      --border: rgba(15, 23, 42, 0.1);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #181a1f;
        --surface: #20232a;
        --surface-soft: #262a33;
        --ink: #f3f4f6;
        --muted: #9ca3af;
        --faint: #6b7280;
        --blue: #3b82f6;
        --blue-soft: rgba(59, 130, 246, 0.18);
        --green: #22c55e;
        --green-soft: rgba(34, 197, 94, 0.16);
        --amber: #f59e0b;
        --amber-soft: rgba(245, 158, 11, 0.16);
        --red: #f87171;
        --red-soft: rgba(248, 113, 113, 0.14);
        --border: rgba(255, 255, 255, 0.1);
      }
    }
    html[data-theme="light"] {
      color-scheme: light;
      --bg: #f5f5f7;
      --surface: #ffffff;
      --surface-soft: #f0f2f5;
      --ink: #111827;
      --muted: #6b7280;
      --faint: #9ca3af;
      --blue: #0066ff;
      --blue-soft: rgba(0, 102, 255, 0.1);
      --green: #16a34a;
      --green-soft: rgba(22, 163, 74, 0.14);
      --amber: #d97706;
      --amber-soft: rgba(217, 119, 6, 0.14);
      --red: #dc2626;
      --red-soft: rgba(220, 38, 38, 0.12);
      --border: rgba(15, 23, 42, 0.1);
    }
    html[data-theme="dark"] {
      color-scheme: dark;
      --bg: #181a1f;
      --surface: #20232a;
      --surface-soft: #262a33;
      --ink: #f3f4f6;
      --muted: #9ca3af;
      --faint: #6b7280;
      --blue: #3b82f6;
      --blue-soft: rgba(59, 130, 246, 0.18);
      --green: #22c55e;
      --green-soft: rgba(34, 197, 94, 0.16);
      --amber: #f59e0b;
      --amber-soft: rgba(245, 158, 11, 0.16);
      --red: #f87171;
      --red-soft: rgba(248, 113, 113, 0.14);
      --border: rgba(255, 255, 255, 0.1);
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      width: 100%;
      overflow: hidden;
      background: var(--bg);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Noto Sans SC", sans-serif;
      font-size: 13px;
      line-height: 1.45;
    }
    #app {
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .topbar {
      flex-shrink: 0;
      padding: 8px 10px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .launch-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font: inherit;
      font-size: 11.5px;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface-soft);
      color: var(--ink);
      cursor: pointer;
      max-width: 60%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .launch-btn.connected {
      border-color: rgba(34, 197, 94, 0.3);
      background: var(--green-soft);
      color: var(--green);
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--faint);
    }
    .dot.ok { background: var(--green); }
    .dot.busy { background: var(--amber); }
    .auth-btn {
      font: inherit;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 7px;
      border: 1px solid transparent;
      cursor: pointer;
      white-space: nowrap;
    }
    .auth-btn.unauth {
      background: var(--amber-soft);
      color: var(--amber);
      border-color: rgba(245, 158, 11, 0.28);
    }
    .auth-btn.authed {
      background: var(--green-soft);
      color: var(--green);
      border-color: rgba(34, 197, 94, 0.25);
    }
    .btn {
      font: inherit;
      font-size: 11.5px;
      font-weight: 500;
      border: 1px solid var(--border);
      background: var(--surface-soft);
      color: var(--ink);
      border-radius: 7px;
      padding: 4px 8px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .btn.primary {
      background: var(--blue);
      color: #fff;
      border-color: transparent;
    }
    .btn.danger {
      background: var(--red-soft);
      color: var(--red);
      border-color: rgba(220, 38, 38, 0.25);
    }
    .btn:disabled {
      opacity: 0.55;
      cursor: default;
    }
    .sessions {
      display: flex;
      align-items: center;
      gap: 5px;
      overflow-x: auto;
      flex: 1;
      min-width: 0;
    }
    .sess-btn {
      border: 1px solid transparent;
      background: var(--surface-soft);
      color: var(--muted);
      padding: 3px 8px;
      border-radius: 7px;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
    }
    .sess-btn.active {
      background: var(--blue-soft);
      color: var(--blue);
      border-color: rgba(59, 130, 246, 0.25);
    }
    .seg {
      display: inline-flex;
      background: var(--surface-soft);
      padding: 2px;
      border-radius: 7px;
      gap: 2px;
      flex-shrink: 0;
    }
    .seg button {
      border: none;
      background: transparent;
      color: var(--muted);
      font-size: 11px;
      font-weight: 500;
      padding: 3px 7px;
      border-radius: 5px;
      cursor: pointer;
      white-space: nowrap;
    }
    .seg button.active {
      background: var(--surface);
      color: var(--ink);
    }
    .auth-banner {
      flex-shrink: 0;
      padding: 8px 10px;
      background: var(--surface-soft);
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 11.5px;
    }
    .auth-log {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      max-height: 92px;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 6px 8px;
    }
    .main-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .welcome-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .muted { color: var(--muted); font-size: 11.5px; }
    .msg {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 9px 10px;
    }
    .msg.user { background: var(--surface-soft); }
    .msg.err {
      border-color: rgba(220, 38, 38, 0.32);
      background: var(--red-soft);
    }
    .msg-head {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--muted);
      margin-bottom: 4px;
      gap: 8px;
    }
    .msg-body {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 12.5px;
      line-height: 1.5;
    }
    .trace-list {
      margin-top: 7px;
      padding-top: 6px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 11px;
      color: var(--muted);
    }
    .todo-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface);
      cursor: pointer;
    }
    .todo-item.done span {
      text-decoration: line-through;
      color: var(--muted);
    }
    .composer-dock {
      flex-shrink: 0;
      margin-top: auto;
      padding: 9px 10px;
      background: var(--surface);
      border-top: 1px solid var(--border);
    }
    .composer-box {
      border: 1px solid var(--border);
      background: var(--bg);
      border-radius: 11px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .composer-box textarea {
      width: 100%;
      border: none;
      outline: none;
      resize: none;
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: 12.5px;
      line-height: 1.45;
      min-height: 52px;
      max-height: 140px;
    }
    select, input[type="text"] {
      font: inherit;
      font-size: 11.5px;
      background: var(--surface);
      color: var(--ink);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 4px 7px;
      outline: none;
    }
    .composer-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .composer-right {
      display: flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }
    .hidden { display: none !important; }
    a { color: var(--blue); }
  </style>
</head>
<body>
<div id="app">
  <!-- 极简顶栏：左上角仅保留启动/关闭，右上角登录/已登录 + 新会话 -->
  <div class="topbar">
    <div class="row">
      <button type="button" class="launch-btn" id="launchBtn" title="一键启动并连接当前工程内的 DevEco Code">
        <span class="dot" id="connDot"></span>
        <span id="connText">未连接 · 点击启动</span>
      </button>

      <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
        <button type="button" class="auth-btn unauth" id="authBtn">登录</button>
        <button type="button" class="btn" id="newSessionBtn" title="新建对话">+ 新会话</button>
      </div>
    </div>

    <div class="row">
      <div class="sessions" id="sessionBar"></div>
      <div class="seg">
        <button type="button" id="tabChat" class="active">对话</button>
        <button type="button" id="tabTodo">Todo (0/0)</button>
      </div>
    </div>
  </div>

  <!-- 仅在正在交互登录且产生终端输出时自动展开 -->
  <div class="auth-banner hidden" id="authBanner">
    <div class="row">
      <strong style="font-size:11.5px;" id="authBannerTitle">华为账号授权进度</strong>
      <button type="button" class="btn" id="authCancelBtn" style="padding:2px 7px;font-size:10.5px;">关闭登录</button>
    </div>
    <div class="auth-log" id="authLog">正在启动 DevEco 账号登录...</div>
    <form class="row" id="authInputForm">
      <input type="text" id="authInput" style="flex:1;" placeholder="如终端提示选择/输入授权码，可在此发送（直接回车确认）" />
      <button type="submit" class="btn primary">发送输入</button>
    </form>
  </div>

  <!-- 中间主区域：直接呈现对话流或 Todo 清单 -->
  <div class="main-scroll" id="mainScroll">
    <div id="chatView" style="display:flex;flex-direction:column;gap:8px;"></div>
    <div id="todoView" class="hidden" style="display:flex;flex-direction:column;gap:8px;"></div>
  </div>

  <!-- 最底部固定输入框：左下模式，右下模型切换 + 发送 -->
  <form class="composer-dock" id="composerForm">
    <div class="composer-box">
      <textarea id="promptInput" placeholder="输入鸿蒙 ArkTS / Stage 开发指令（Enter 发送，Shift+Enter 换行）..."></textarea>
      <div class="composer-foot">
        <select id="modeSelect" aria-label="智能体模式" style="padding:4px 7px;font-size:11px;">
          <option value="build">构建 Build</option>
          <option value="plan">规划 Plan</option>
          <option value="goal">目标 Goal</option>
        </select>

        <div class="composer-right">
          <select id="modelSelect" aria-label="切换模型" style="max-width:152px;padding:4px 6px;font-size:11px;">
            <option value="deveco/glm-5.1">GLM-5.1 (DevEco)</option>
            <option value="default">跟随 DevEco 默认</option>
          </select>
          <button class="btn primary" id="sendBtn" type="submit" style="padding:4px 11px;">发送</button>
        </div>
      </div>
    </div>
  </form>
</div>

<script>
  (function () {
    const FALLBACK_MODELS = [
      { id: 'deveco/glm-5.1', label: 'GLM-5.1 (DevEco)' },
      { id: 'default', label: '跟随 DevEco 默认' },
    ];

    function stripAnsi(text) {
      if (!text) return '';
      return String(text)
        .replace(/\\x1B\\][^\\x07\\x1B]*(?:\\x07|\\x1B\\\\)/g, '')
        .replace(/\\x1B\\[[0-9;?]*[ -/]*[@-~]/g, '')
        .replace(/\\x1B[@-Z\\\\-_]/g, '')
        .replace(/\\r\\n/g, '\\n')
        .replace(/\\r/g, '\\n');
    }

    function createSession(idx) {
      return {
        id: 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        title: '会话 ' + idx,
        mode: 'build',
        model: 'deveco/glm-5.1',
        remoteSessionId: '',
        messages: [],
        todos: [],
      };
    }

    const first = createSession(1);
    const state = {
      connected: false,
      launching: false,
      running: false,
      cliVersion: '',
      loggedIn: false,
      loggingIn: false,
      authLog: '',
      activeTab: 'chat',
      activeSessionId: first.id,
      models: FALLBACK_MODELS.slice(),
      sessions: [first],
    };

    const ptyWaiters = new Map();
    let ptyCounter = 1;
    let activeRunPtyId = null;
    let activeAuthPtyId = null;

    function activeSession() {
      return state.sessions.find((s) => s.id === state.activeSessionId) || state.sessions[0];
    }

    function hasOpenIdeaBridge() {
      return typeof window.openidea !== 'undefined' && typeof window.openidea.postMessage === 'function';
    }

    function sendPtyOp(op, sessionId, extra) {
      if (!hasOpenIdeaBridge()) return false;
      window.openidea.postMessage(JSON.stringify(Object.assign({ op: op, sessionId: sessionId }, extra || {})));
      return true;
    }

    function killPty(sessionId) {
      if (!sessionId) return;
      ptyWaiters.delete(sessionId);
      sendPtyOp('pty-kill', sessionId);
    }

    function killAllPtys() {
      const ids = Array.from(ptyWaiters.keys());
      ids.forEach((id) => killPty(id));
      if (activeRunPtyId) {
        killPty(activeRunPtyId);
        activeRunPtyId = null;
      }
      if (activeAuthPtyId) {
        killPty(activeAuthPtyId);
        activeAuthPtyId = null;
      }
      state.running = false;
      state.loggingIn = false;
    }

    // Run a one-shot DevEco CLI command inside OpenIDEA's current project directory (host supplies cwd automatically!)
    function spawnPtyTask(args, handlers) {
      if (!hasOpenIdeaBridge()) {
        return { ok: false, error: '当前页面未运行在 OpenIDEA 插件宿主中。' };
      }
      const sid = 'deveco_' + ptyCounter++ + '_' + Math.random().toString(36).slice(2, 6);
      const entry = {
        buffer: '',
        raw: '',
        onData: handlers && handlers.onData ? handlers.onData : null,
        onExit: handlers && handlers.onExit ? handlers.onExit : null,
        onError: handlers && handlers.onError ? handlers.onError : null,
      };
      ptyWaiters.set(sid, entry);
      sendPtyOp('pty-spawn', sid, {
        program: 'deveco',
        args: args,
        cols: 120,
        rows: 32,
      });
      return { ok: true, sessionId: sid };
    }

    function runPtyCollect(args, timeoutMs) {
      return new Promise((resolve) => {
        let settled = false;
        const done = (result) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(result);
        };
        const task = spawnPtyTask(args, {
          onExit: (code, raw) => done({ ok: code === 0, exitCode: code, output: stripAnsi(raw) }),
          onError: (err) => done({ ok: false, error: String(err), output: '' }),
        });
        if (!task.ok) {
          resolve({ ok: false, error: task.error, output: '' });
          return;
        }
        const timer = setTimeout(() => {
          killPty(task.sessionId);
          done({ ok: false, error: '执行命令超时', output: '' });
        }, timeoutMs || 12000);
      });
    }

    if (typeof window.openidea !== 'undefined' && typeof window.openidea.onMessage === 'function') {
      window.openidea.onMessage(function (raw) {
        let m;
        try {
          m = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch (e) {
          return;
        }
        if (!m || typeof m.op !== 'string') return;
        const sid = m.sessionId;
        const entry = sid ? ptyWaiters.get(sid) : null;

        if (m.op === 'pty-data') {
          if (sid && typeof m.sequence === 'number') {
            sendPtyOp('pty-ack', sid, { sequence: m.sequence });
          }
          if (entry && typeof m.data === 'string') {
            entry.raw += m.data;
            if (entry.onData) entry.onData(m.data, entry);
          }
        } else if (m.op === 'pty-exit') {
          if (entry) {
            ptyWaiters.delete(sid);
            if (entry.onExit) entry.onExit(typeof m.exitCode === 'number' ? m.exitCode : 0, entry.raw, entry);
          }
        } else if (m.op === 'pty-error') {
          if (entry) {
            ptyWaiters.delete(sid);
            if (entry.onError) entry.onError(m.error || '未知 PTY 错误', entry);
          }
        }
      });
    }

    function formatPtyError(err) {
      const text = String(err || '');
      if (text.includes('not granted') || text.includes('Settings')) {
        return '尚未授权运行本地 deveco：请在 OpenIDEA「设置 › 插件 › DevEco Code 鸿蒙智能体 › 权限」启用 process:deveco 后再点击「点击启动」。';
      }
      if (text.includes('not found') || text.includes('no such program')) {
        return '本机未找到 deveco CLI，请先安装 @deveco/deveco-code（npm install -g @deveco/deveco-code）后再点击「点击启动」。';
      }
      return '启动失败：' + text;
    }

    function pushMessage(sess, msg) {
      sess.messages.push(Object.assign({ time: new Date().toLocaleTimeString() }, msg));
      render();
    }

    async function refreshEnvState() {
      const [authRes, modelsRes] = await Promise.all([
        runPtyCollect(['auth', 'list'], 8000),
        runPtyCollect(['models'], 10000),
      ]);

      if (authRes.ok) {
        const out = authRes.output || '';
        const matchZero = /\\b0\\s+credentials\\b/i.test(out);
        const matchPos = /\\b([1-9]\\d*)\\s+credentials\\b/i.test(out);
        const hasEnvCred = /Environment\\b/i.test(out);
        state.loggedIn = matchPos || hasEnvCred || (!matchZero && /oauth|api|huawei/i.test(out));
      }

      if (modelsRes.ok) {
        const lines = (modelsRes.output || '')
          .split(/\\r?\\n/)
          .map((l) => l.trim())
          .filter((l) => /^[a-z0-9._-]+\\/[a-z0-9._:-]+$/i.test(l));
        if (lines.length > 0) {
          const unique = Array.from(new Set(lines));
          state.models = unique.map((id) => ({ id: id, label: id }));
          const sess = activeSession();
          if (!unique.includes(sess.model)) {
            sess.model = unique[0];
          }
        }
      }
      render();
    }

    async function handleLaunchClick() {
      if (state.launching) return;

      // 已连接时点击 -> 直接关闭
      if (state.connected) {
        killAllPtys();
        state.connected = false;
        state.cliVersion = '';
        render();
        return;
      }

      if (!hasOpenIdeaBridge()) {
        pushMessage(activeSession(), {
          role: 'assistant',
          isError: true,
          text: '未检测到 OpenIDEA 插件桥接环境，请确保通过 OpenIDEA 右侧工具窗口打开本面板。',
        });
        return;
      }

      state.launching = true;
      render();

      const res = await runPtyCollect(['--version'], 10000);
      state.launching = false;

      if (!res.ok) {
        state.connected = false;
        render();
        pushMessage(activeSession(), {
          role: 'assistant',
          isError: true,
          text: formatPtyError(res.error || res.output),
        });
        return;
      }

      const verMatch = (res.output || '').match(/\\d+\\.\\d+\\.\\d+(?:-[\\w.]+)?/);
      state.cliVersion = verMatch ? verMatch[0] : '';
      state.connected = true;
      render();

      // 内部自动同步华为账号/模型状态，完全不打扰用户
      void refreshEnvState();
    }

    function handleAuthClick() {
      if (!hasOpenIdeaBridge()) return;

      if (state.loggingIn && activeAuthPtyId) {
        killPty(activeAuthPtyId);
        activeAuthPtyId = null;
        state.loggingIn = false;
        render();
        return;
      }

      if (state.loggedIn) {
        // 已登录时直接退出登录并刷新状态
        void (async () => {
          await runPtyCollect(['auth', 'logout'], 8000);
          state.loggedIn = false;
          render();
          void refreshEnvState();
        })();
        return;
      }

      state.loggingIn = true;
      state.authLog = '正在当前工程目录拉起 deveco auth login，请稍候...\\n';
      render();

      const task = spawnPtyTask(['auth', 'login'], {
        onData: (chunk) => {
          state.authLog = (state.authLog + stripAnsi(chunk)).slice(-6000);
          const logEl = document.getElementById('authLog');
          if (logEl) {
            logEl.textContent = state.authLog;
            logEl.scrollTop = logEl.scrollHeight;
          }
        },
        onExit: (code) => {
          activeAuthPtyId = null;
          state.loggingIn = false;
          if (code === 0) {
            state.loggedIn = true;
            state.connected = true;
          }
          render();
          void refreshEnvState();
        },
        onError: (err) => {
          activeAuthPtyId = null;
          state.loggingIn = false;
          render();
          pushMessage(activeSession(), {
            role: 'assistant',
            isError: true,
            text: formatPtyError(err),
          });
        },
      });

      if (task.ok) {
        activeAuthPtyId = task.sessionId;
      } else {
        state.loggingIn = false;
        render();
      }
    }

    function sendPrompt() {
      if (state.running && activeRunPtyId) {
        killPty(activeRunPtyId);
        activeRunPtyId = null;
        state.running = false;
        render();
        return;
      }

      const textarea = document.getElementById('promptInput');
      const prompt = textarea.value.trim();
      if (!prompt) return;

      const sess = activeSession();
      state.activeTab = 'chat';
      pushMessage(sess, {
        role: 'user',
        text: prompt,
        mode: sess.mode,
        model: sess.model,
      });
      textarea.value = '';

      if (!hasOpenIdeaBridge()) {
        pushMessage(sess, {
          role: 'assistant',
          isError: true,
          text: '未检测到 OpenIDEA 插件桥接环境，无法直接调用本地 DevEco Code CLI。',
        });
        return;
      }

      if (!state.connected) {
        // 如果用户直接发消息，自动在内部触发启动
        void handleLaunchClick().then(() => {
          if (state.connected) executePromptInPty(sess, prompt);
        });
        return;
      }

      executePromptInPty(sess, prompt);
    }

    function executePromptInPty(sess, prompt) {
      const assistantMsg = {
        role: 'assistant',
        text: '正在思考并调用本地 DevEco Code...',
        mode: sess.mode,
        model: sess.model,
        traces: [],
        isError: false,
        time: new Date().toLocaleTimeString(),
      };
      sess.messages.push(assistantMsg);
      state.running = true;
      render();

      const args = ['run', '--format', 'json', '--agent', sess.mode || 'build'];
      if (sess.model && sess.model !== 'default' && sess.model.includes('/')) {
        args.push('--model', sess.model);
      }
      if (sess.remoteSessionId) {
        args.push('--session', sess.remoteSessionId);
      }
      args.push(prompt);

      let lineBuf = '';
      let assembledText = '';
      let rawFallback = '';

      function handleJsonLine(line) {
        const clean = stripAnsi(line).trim();
        if (!clean) return;
        rawFallback += (rawFallback ? '\\n' : '') + clean;
        if (clean[0] !== '{') {
          if (!assembledText) {
            assistantMsg.text = rawFallback;
            render();
          }
          return;
        }
        let evt;
        try {
          evt = JSON.parse(clean);
        } catch (e) {
          return;
        }
        if (evt.sessionID) {
          sess.remoteSessionId = evt.sessionID;
        }
        if (evt.type === 'text' && evt.part && typeof evt.part.text === 'string') {
          assembledText += (assembledText ? '\\n\\n' : '') + evt.part.text.trim();
          assistantMsg.text = assembledText;
          render();
        } else if (evt.type === 'tool_use' && evt.part) {
          const toolName = evt.part.tool || 'tool';
          const status = evt.part.state && evt.part.state.status ? evt.part.state.status : 'completed';
          const title = (evt.part.state && evt.part.state.title) || toolName;
          assistantMsg.traces.push(toolName + ' · ' + title + ' (' + status + ')');

          if (toolName === 'todowrite' && evt.part.state && evt.part.state.input && Array.isArray(evt.part.state.input.todos)) {
            sess.todos = evt.part.state.input.todos.map((t, i) => ({
              id: t.id || 'td_' + i,
              text: t.content || t.text || String(t),
              done: t.status === 'completed' || !!t.done,
            }));
          }
          render();
        } else if (evt.type === 'error' || evt.error) {
          assistantMsg.isError = true;
          assistantMsg.text = String((evt.error && (evt.error.message || evt.error)) || evt.message || JSON.stringify(evt));
          render();
        }
      }

      const task = spawnPtyTask(args, {
        onData: (chunk) => {
          lineBuf += chunk;
          const parts = lineBuf.split(/\\r?\\n/);
          lineBuf = parts.pop() || '';
          parts.forEach(handleJsonLine);
        },
        onExit: (code) => {
          if (lineBuf.trim()) handleJsonLine(lineBuf);
          activeRunPtyId = null;
          state.running = false;
          if (!assembledText && !rawFallback) {
            assistantMsg.text = code === 0 ? '任务执行完成。' : '命令已退出，退出码：' + code;
          } else if (!assembledText) {
            assistantMsg.text = rawFallback;
          }
          if (code !== 0) assistantMsg.isError = true;
          render();
        },
        onError: (err) => {
          activeRunPtyId = null;
          state.running = false;
          assistantMsg.isError = true;
          assistantMsg.text = formatPtyError(err);
          render();
        },
      });

      if (task.ok) {
        activeRunPtyId = task.sessionId;
      } else {
        state.running = false;
        assistantMsg.isError = true;
        assistantMsg.text = task.error || '无法启动进程';
        render();
      }
    }

    function render() {
      const sess = activeSession();

      // 顶部左：启动/关闭一键开关
      const launchBtn = document.getElementById('launchBtn');
      const dot = document.getElementById('connDot');
      const connText = document.getElementById('connText');
      launchBtn.className = 'launch-btn' + (state.connected ? ' connected' : '');
      dot.className = 'dot ' + (state.connected ? 'ok' : state.launching ? 'busy' : '');
      connText.textContent = state.connected
        ? '已连接' + (state.cliVersion ? ' v' + state.cliVersion : '') + ' · 点击关闭'
        : state.launching
          ? '正在启动...'
          : '未连接 · 点击启动';
      launchBtn.title = state.connected
        ? '点击关闭当前 DevEco Code 会话连接'
        : '点击自动检测并启动当前工程下的 DevEco Code';

      // 顶部右：登录 / 已登录
      const authBtn = document.getElementById('authBtn');
      authBtn.textContent = state.loggingIn ? '登录中...' : state.loggedIn ? '已登录' : '登录';
      authBtn.className = 'auth-btn ' + (state.loggedIn ? 'authed' : 'unauth');

      // 登录终端输出区域（仅在登录交互过程中展开）
      const authBanner = document.getElementById('authBanner');
      authBanner.classList.toggle('hidden', !state.loggingIn);
      if (state.loggingIn) {
        document.getElementById('authLog').textContent = state.authLog;
      }

      // 多会话标签与 Todo 计数
      const sessionBar = document.getElementById('sessionBar');
      sessionBar.innerHTML = '';
      state.sessions.forEach((s) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sess-btn' + (s.id === sess.id ? ' active' : '');
        b.textContent = s.title;
        b.onclick = () => {
          state.activeSessionId = s.id;
          render();
        };
        sessionBar.appendChild(b);
      });

      const doneCount = sess.todos.filter((t) => t.done).length;
      document.getElementById('tabTodo').textContent = 'Todo (' + doneCount + '/' + sess.todos.length + ')';
      document.getElementById('tabChat').className = state.activeTab === 'chat' ? 'active' : '';
      document.getElementById('tabTodo').className = state.activeTab === 'todo' ? 'active' : '';

      // 底部模式与动态模型选择器
      document.getElementById('modeSelect').value = sess.mode;
      const modelSelect = document.getElementById('modelSelect');
      modelSelect.innerHTML = '';
      state.models.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt.id;
        o.textContent = opt.label;
        modelSelect.appendChild(o);
      });
      modelSelect.value = sess.model;

      const sendBtn = document.getElementById('sendBtn');
      sendBtn.textContent = state.running ? '停止' : '发送';
      sendBtn.className = state.running ? 'btn danger' : 'btn primary';

      // 主区域显隐
      const chatView = document.getElementById('chatView');
      const todoView = document.getElementById('todoView');
      chatView.classList.toggle('hidden', state.activeTab !== 'chat');
      todoView.classList.toggle('hidden', state.activeTab !== 'todo');

      // 渲染对话流
      chatView.innerHTML = '';
      if (sess.messages.length === 0) {
        const welcome = document.createElement('div');
        welcome.className = 'welcome-card';
        welcome.innerHTML =
          '<div style="font-weight:600;font-size:13px;">DevEco Code 鸿蒙智能体</div>' +
          '<div class="muted">' +
          (state.connected
            ? '已自动绑定当前 OpenIDEA 工程目录。直接输入 ArkTS / Stage 指令即可开始执行，无需手动填路径或敲终端命令。'
            : '点击左上角「点击启动」自动连接本地 DevEco Code（已自动绑定当前工程，无需任何手动配置）。') +
          '</div>';
        chatView.appendChild(welcome);
      } else {
        sess.messages.forEach((m) => {
          const box = document.createElement('div');
          box.className = 'msg' + (m.role === 'user' ? ' user' : '') + (m.isError ? ' err' : '');
          const head = document.createElement('div');
          head.className = 'msg-head';
          const who = document.createElement('strong');
          who.textContent = m.role === 'user' ? '开发者' : 'DevEco Code';
          const meta = document.createElement('span');
          meta.textContent = (m.mode ? m.mode + ' · ' : '') + (m.model ? m.model + ' · ' : '') + (m.time || '');
          head.appendChild(who);
          head.appendChild(meta);

          const body = document.createElement('div');
          body.className = 'msg-body';
          body.textContent = m.text;
          box.appendChild(head);
          box.appendChild(body);

          if (Array.isArray(m.traces) && m.traces.length > 0) {
            const traceDiv = document.createElement('div');
            traceDiv.className = 'trace-list';
            m.traces.slice(-6).forEach((t) => {
              const line = document.createElement('div');
              line.textContent = '• ' + t;
              traceDiv.appendChild(line);
            });
            box.appendChild(traceDiv);
          }

          chatView.appendChild(box);
        });
      }

      // 渲染 Todo 清单
      todoView.innerHTML = '';
      if (sess.todos.length === 0) {
        const emptyTodo = document.createElement('div');
        emptyTodo.className = 'welcome-card';
        emptyTodo.innerHTML =
          '<div style="font-weight:600;font-size:12.5px;">暂无 Todo 任务</div>' +
          '<div class="muted">当 DevEco Code 智能体调用 todowrite 拆解任务时，步骤会自动同步到这里。</div>';
        todoView.appendChild(emptyTodo);
      } else {
        sess.todos.forEach((t) => {
          const row = document.createElement('div');
          row.className = 'todo-item' + (t.done ? ' done' : '');
          const chk = document.createElement('input');
          chk.type = 'checkbox';
          chk.checked = !!t.done;
          chk.style.marginTop = '2px';
          const txt = document.createElement('span');
          txt.textContent = t.text;
          row.appendChild(chk);
          row.appendChild(txt);
          row.onclick = () => {
            t.done = !t.done;
            render();
          };
          todoView.appendChild(row);
        });
      }

      const scrollEl = document.getElementById('mainScroll');
      if (state.activeTab === 'chat') {
        scrollEl.scrollTop = scrollEl.scrollHeight;
      }
    }

    document.getElementById('launchBtn').addEventListener('click', () => void handleLaunchClick());
    document.getElementById('authBtn').addEventListener('click', handleAuthClick);
    document.getElementById('authCancelBtn').addEventListener('click', () => {
      if (activeAuthPtyId) {
        killPty(activeAuthPtyId);
        activeAuthPtyId = null;
      }
      state.loggingIn = false;
      render();
    });
    document.getElementById('authInputForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeAuthPtyId) return;
      const input = document.getElementById('authInput');
      sendPtyOp('pty-input', activeAuthPtyId, { data: input.value + '\\r' });
      input.value = '';
    });

    document.getElementById('newSessionBtn').addEventListener('click', () => {
      const next = createSession(state.sessions.length + 1);
      next.mode = activeSession().mode;
      next.model = activeSession().model;
      state.sessions.push(next);
      state.activeSessionId = next.id;
      state.activeTab = 'chat';
      render();
    });
    document.getElementById('tabChat').addEventListener('click', () => {
      state.activeTab = 'chat';
      render();
    });
    document.getElementById('tabTodo').addEventListener('click', () => {
      state.activeTab = 'todo';
      render();
    });
    document.getElementById('modeSelect').addEventListener('change', (e) => {
      activeSession().mode = e.target.value;
    });
    document.getElementById('modelSelect').addEventListener('change', (e) => {
      activeSession().model = e.target.value;
    });

    document.getElementById('composerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      sendPrompt();
    });
    document.getElementById('promptInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendPrompt();
      }
    });

    render();
  })();
</script>
</body>
</html>
`,
  };

  const uiConsole: PluginFileEntry = {
    path: "ui/console.html",
    language: "html",
    description: "OpenIDEA 底部 Hvigor & HDC 工具链终端视图（支持一键在当前工程中执行 hvigorw 与 hdc 命令）",
    content: `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>Hvigor & HDC 控制台</title>
  <style>
    :root { color-scheme: light dark; --bg: #f5f5f7; --surface: #ffffff; --ink: #111827; --muted: #6b7280; --blue: #0066ff; --border: rgba(15,23,42,0.1); }
    @media (prefers-color-scheme: dark) { :root { --bg: #181a1f; --surface: #20232a; --ink: #f3f4f6; --muted: #9ca3af; --blue: #3b82f6; --border: rgba(255,255,255,0.1); } }
    html[data-theme="dark"] { color-scheme: dark; --bg: #181a1f; --surface: #20232a; --ink: #f3f4f6; --muted: #9ca3af; --blue: #3b82f6; --border: rgba(255,255,255,0.1); }
    html[data-theme="light"] { color-scheme: light; --bg: #f5f5f7; --surface: #ffffff; --ink: #111827; --muted: #6b7280; --blue: #0066ff; --border: rgba(15,23,42,0.1); }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; height: 100%; background: var(--bg); color: var(--ink); font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12px; display: flex; flex-direction: column; }
    .bar { display: flex; gap: 6px; padding: 8px 10px; background: var(--surface); border-bottom: 1px solid var(--border); align-items: center; }
    button { font: inherit; font-size: 11.5px; border: 1px solid var(--border); background: var(--bg); color: var(--ink); border-radius: 6px; padding: 4px 9px; cursor: pointer; }
    button.primary { background: var(--blue); color: #fff; border-color: transparent; }
    pre { margin: 0; padding: 10px; flex: 1; overflow: auto; white-space: pre-wrap; word-break: break-word; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="bar">
    <button type="button" class="primary" id="btnHvigor">构建 HAP (hvigorw)</button>
    <button type="button" id="btnHdcList">查看设备 (hdc list targets)</button>
    <button type="button" id="btnClear">清空日志</button>
  </div>
  <pre id="out">[OpenIDEA DevEco 控制台] 已就绪，点击上方按钮将在当前打开的工程目录直接执行命令。</pre>
  <script>
    (function () {
      const out = document.getElementById('out');
      let counter = 1;
      function stripAnsi(s) {
        return String(s || '').replace(/\\x1B\\[[0-9;?]*[ -/]*[@-~]/g, '').replace(/\\r/g, '');
      }
      function append(txt) {
        out.textContent = (out.textContent + '\\n' + stripAnsi(txt)).slice(-40000);
        out.scrollTop = out.scrollHeight;
      }
      function runTool(program, args) {
        if (!window.openidea || !window.openidea.postMessage) {
          append('[提示] 请在 OpenIDEA 宿主底部窗口中运行。');
          return;
        }
        const sid = 'tool_' + counter++;
        append('$ ' + program + ' ' + args.join(' '));
        window.openidea.postMessage(JSON.stringify({ op: 'pty-spawn', sessionId: sid, program: program, args: args, cols: 120, rows: 24 }));
      }
      if (window.openidea && window.openidea.onMessage) {
        window.openidea.onMessage(function (raw) {
          try {
            const m = JSON.parse(raw);
            if (m.op === 'pty-data') {
              window.openidea.postMessage(JSON.stringify({ op: 'pty-ack', sessionId: m.sessionId, sequence: m.sequence }));
              append(m.data);
            } else if (m.op === 'pty-error') {
              append('[权限或环境提示] ' + m.error);
            } else if (m.op === 'pty-exit') {
              append('[完成] 退出码: ' + m.exitCode);
            }
          } catch (e) {}
        });
      }
      document.getElementById('btnHvigor').onclick = () => runTool('hvigorw', ['assembleHap', '--no-daemon']);
      document.getElementById('btnHdcList').onclick = () => runTool('hdc', ['list', 'targets']);
      document.getElementById('btnClear').onclick = () => { out.textContent = ''; };
    })();
  </script>
</body>
</html>
`,
  };

  const skillGuide: PluginFileEntry = {
    path: "skills/arkts-v2-guide/SKILL.md",
    language: "markdown",
    description: "从 deveco-code 翻译并本地化的 ArkUI V2 状态管理中文 Skill 规范（符合 OpenIDEA [[contributes.skills]] 目录规范）",
    content: `---
name: arkts-v2-guide
description: HarmonyOS NEXT ArkUI V2 (@ComponentV2/@Local/@ObservedV2) 与 ArkTS 严格语法中文规范
---

# ArkUI V2 状态管理中文开发规范 (DevEco Code Skill)

## 核心原则
1. **严格隔离 V1 与 V2 装饰器**：使用 \`@ComponentV2\` 时，状态必须使用 \`@Local\`、\`@Param\`、\`@Once\`、\`@Event\` 与 \`@Monitor\`，严禁混用 \`@State\` / \`@Prop\` / \`@Link\`。
2. **深度对象观测**：复杂模型类使用 \`@ObservedV2\` 修饰类，并使用 \`@Trace\` 精准标注需要触发 UI 刷新的字段。
3. **ArkTS 严格类型**：禁止使用 \`any\`、\`unknown\` 或 \`var\`；所有回调函数与事件入参必须标注明确类型。
4. **日志规范**：统一通过 \`@kit.PerformanceAnalysisKit\` 的 \`hilog\` 输出日志，方便 \`hdc shell hilog\` 过滤定位。
`,
  };

  return {
    devecoHome,
    upstreamProvider,
    settingsSchema,
    devecoConfig,
    agentAcpToml,
    i18nFile,
    uiIndex,
    uiConsole,
    skillGuide,
  };
}

/**
 * 1. 免编译即装版 OpenIDEA 插件
 * - engines.openidea = "^1.20"（兼容你当前截图里的 1.23.0 及 1.24+）
 * - id = "dyuzhou.deveco-code"（符合 openidea-plugins 商店 <publisher>.<name> 规范）
 * - 省略 wasm，直接在 Settings > Plugins > Install Plugin from Disk... 选择该 .zip 安装
 */
export function buildDiskInstallPluginFiles(toolchain?: ToolchainConfig): PluginFileEntry[] {
  const common = buildCommonFiles(toolchain);

  const manifest: PluginFileEntry = {
    path: "plugin.toml",
    language: "toml",
    description: "免编译即装版 plugin.toml（自动申请 process:deveco 权限，engines.openidea = \"^1.20\"）",
    content: `id = "dyuzhou.deveco-code"
name = "DevEco Code 鸿蒙智能体"
version = "0.2.1"
description = "将 openharmony-sig/deveco-code 集成为 OpenIDEA 侧栏中文智能体与鸿蒙工具链插件（内置 PTY 直连当前工程）。"
authors = ["dyuzhou"]
homepage = "https://github.com/dyuzhou/openidea-deveco"
license = "Apache-2.0"
categories = ["ai", "tools"]
engines.openidea = "^1.20"

[capabilities]
required = ["process:deveco"]
optional = ["process:hvigorw", "process:hdc"]

[capabilities.reasons]
"process:deveco" = "直接在当前打开的 OpenIDEA 工程目录启动与连接本机 @deveco/deveco-code CLI（无需手动填路径或复制命令）。"
"process:hvigorw" = "在 Hvigor 控制台执行当前鸿蒙工程构建任务。"
"process:hdc" = "查询鸿蒙真机/模拟器列表并查看 hilog。"

[contributes.settings]
title = "DevEco Code 鸿蒙智能体"
schema = "settings.schema.json"

[[contributes.skills]]
path = "skills/arkts-v2-guide/SKILL.md"

[[contributes.views]]
id = "deveco-agent-view"
title = "DevEco Code 智能体"
location = "right"
web = "ui/index.html"

[[contributes.views]]
id = "deveco-toolchain-view"
title = "Hvigor & HDC 控制台"
location = "bottom"
web = "ui/console.html"
`,
  };

  return [
    manifest,
    common.settingsSchema,
    common.devecoConfig,
    common.agentAcpToml,
    common.i18nFile,
    common.uiIndex,
    common.uiConsole,
    common.skillGuide,
  ];
}

/**
 * 2. 完整 Rust WASM 源码工程包 + openidea-plugins 官方商店 PR 模板
 * - engines.openidea = "^1.20"（兼容 1.23.0 及最新版）
 * - 包含 marketplace-pr/publishers/dyuzhou.toml 与 marketplace-pr/plugins/dyuzhou.deveco-code.toml
 */
export function buildPluginRepoFiles(toolchain?: ToolchainConfig): PluginFileEntry[] {
  const common = buildCommonFiles(toolchain);

  const manifest: PluginFileEntry = {
    path: "plugin.toml",
    language: "toml",
    description: "完整 WASM 版 OpenIDEA plugin.toml（engines.openidea = \"^1.20\"，符合上架商店规范）",
    content: `id = "dyuzhou.deveco-code"
name = "DevEco Code 鸿蒙智能体"
version = "0.2.1"
description = """
将华为开源鸿蒙 AI 编程助手 openharmony-sig/deveco-code 封装为 OpenIDEA 插件，全面汉化为简体中文。

[核心能力]
· 支持构建 (Build)、规划 (Plan) 与目标闭环 (Goal) 三种智能体工作模式
· 提供 ArkTS 严格语法检查、Hvigor 编译构建与 HDC 设备日志调试 MCP 工具
· 自动推荐给包含 oh-package.json5 / build-profile.json5 的鸿蒙工程
"""
authors = ["dyuzhou"]
homepage = "https://github.com/dyuzhou/openidea-deveco"
license = "Apache-2.0"
categories = ["ai", "tools"]
engines.openidea = "^1.20"
wasm = "dist/deveco_code_plugin.wasm"
activation = ["on-view:deveco-agent-view", "on-file:oh-package.json5"]

[capabilities]
required = ["project.read", "storage", "events", "process:deveco"]
optional = ["project.write", "agents", "process:hvigorw", "process:hdc"]

[capabilities.reasons]
"project.read" = "读取当前鸿蒙工程的 .ets 源码、module.json5 与 hvigorfile.ts 供智能体分析上下文。"
storage = "在本地保存多会话记录、Todo 任务列表与简体中文 Skill 偏好设置。"
events = "监听编辑器文件切换与保存事件，实时同步当前焦点文件上下文。"
"project.write" = "在构建/目标模式下将 DevEco Code 智能体生成的 ArkTS 代码写入项目文件。"
agents = "与 OpenIDEA 内置智能体会话体系协同工作。"
"process:hvigorw" = "在项目根目录运行 ./hvigorw assembleHap 执行编译构建。"
"process:hdc" = "调用本地 hdc 工具查询目标设备、安装 HAP 或抓取 hilog。"
"process:deveco" = "直接在当前打开的工程目录调用本地已安装的 @deveco/deveco-code CLI。"

[contributes.settings]
title = "DevEco Code 鸿蒙智能体"
schema = "settings.schema.json"

[[contributes.skills]]
path = "skills/arkts-v2-guide/SKILL.md"

[[contributes.views]]
id = "deveco-agent-view"
title = "DevEco Code 智能体"
location = "right"
web = "ui/index.html"

[[contributes.views]]
id = "deveco-toolchain-view"
title = "Hvigor & HDC 控制台"
location = "bottom"
web = "ui/console.html"

[[contributes.commands]]
id = "deveco.agent.open"
title = "打开 DevEco Code 智能体"
category = "鸿蒙开发"

[[contributes.commands]]
id = "deveco.arkts.check"
title = "DevEco: 执行 ArkTS 严格语法检查"
category = "鸿蒙开发"

[[contributes.commands]]
id = "deveco.hvigor.assemble"
title = "DevEco: 运行 Hvigor 构建 (assembleHap)"
category = "鸿蒙开发"

[[contributes.commands]]
id = "deveco.hdc.deploy"
title = "DevEco: 通过 HDC 部署并查看 Hilog"
category = "鸿蒙开发"

[[contributes.keymaps]]
command = "deveco.agent.open"
key = "Ctrl+Alt+D"
mac = "Meta+Alt+D"

[[contributes.mcpTools]]
name = "arkts_check"
description = "运行 ArkTS 严格模式语法与 V1/V2 状态装饰器检查"
inputSchema = "schemas/arkts-check.schema.json"
readOnly = true
destructive = false

[[contributes.mcpTools]]
name = "hvigor_build"
description = "执行 hvigorw assembleHap 并返回编译日志"
inputSchema = "schemas/hvigor-build.schema.json"
readOnly = false
destructive = false

[[contributes.mcpTools]]
name = "hdc_command"
description = "执行 hdc 设备连接、HAP 安装或 hilog 日志采集"
inputSchema = "schemas/hdc-command.schema.json"
readOnly = false
destructive = true
`,
  };

  const publisherToml: PluginFileEntry = {
    path: "marketplace-pr/publishers/dyuzhou.toml",
    language: "toml",
    description: "提交到 l0ng-ai/openidea-plugins 仓库 PR 的发布者声明文件（首次上架必填）",
    content: `name = "dyuzhou"
owners = ["dyuzhou"]
# 运行 openidea-plugin keygen dyuzhou.key 后，把生成的公钥填到下面
keys = ["<替换为 openidea-plugin keygen 生成的 Ed25519 公钥>"]
revoked-keys = []
`,
  };

  const pluginEntryToml: PluginFileEntry = {
    path: "marketplace-pr/plugins/dyuzhou.deveco-code.toml",
    language: "toml",
    description: "提交到 l0ng-ai/openidea-plugins 仓库 PR 的插件市场索引文件",
    content: `repository = "https://github.com/dyuzhou/openidea-deveco"
suggest = ["oh-package.json5", "build-profile.json5", "hvigorfile.ts"]

[[versions]]
version = "0.2.1"
package = "https://github.com/dyuzhou/openidea-deveco/releases/download/v0.2.1/dyuzhou.deveco-code-0.2.1.oiplugin"
sha256 = "<替换为 shasum -a 256 dyuzhou.deveco-code-0.2.1.oiplugin 的 64 位哈希值>"
`,
  };

  const schemaArkts: PluginFileEntry = {
    path: "schemas/arkts-check.schema.json",
    language: "json",
    description: "OpenIDEA MCP 工具 arkts_check 的输入参数 JSON Schema",
    content: JSON.stringify(
      {
        type: "object",
        properties: {
          file_path: { type: "string", description: "需要检查的 .ets 文件相对路径" },
        },
      },
      null,
      2
    ),
  };

  const schemaHvigor: PluginFileEntry = {
    path: "schemas/hvigor-build.schema.json",
    language: "json",
    description: "OpenIDEA MCP 工具 hvigor_build 的输入参数 JSON Schema",
    content: JSON.stringify(
      {
        type: "object",
        properties: {
          task: { type: "string", description: "Hvigor 任务名，如 assembleHap" },
        },
      },
      null,
      2
    ),
  };

  const schemaHdc: PluginFileEntry = {
    path: "schemas/hdc-command.schema.json",
    language: "json",
    description: "OpenIDEA MCP 工具 hdc_command 的输入参数 JSON Schema",
    content: JSON.stringify(
      {
        type: "object",
        properties: {
          command: { type: "string", description: "hdc 子命令，例如 list targets" },
        },
        required: ["command"],
      },
      null,
      2
    ),
  };

  return [
    manifest,
    publisherToml,
    pluginEntryToml,
    common.settingsSchema,
    common.devecoConfig,
    {
      path: "Cargo.toml",
      language: "toml",
      description: "OpenIDEA Rust WASM (wasm32-wasip2) 插件构建配置",
      content: `[package]
name = "openidea-deveco-plugin"
version = "0.2.1"
edition = "2024"
license = "Apache-2.0"
description = "OpenIDEA WASM plugin wrapping openharmony-sig/deveco-code with Simplified Chinese localization"

[lib]
crate-type = ["cdylib"]

[dependencies]
openidea-plugin = { git = "https://github.com/l0ng-ai/openidea", branch = "main" }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
`,
    },
    {
      path: "src/lib.rs",
      language: "rust",
      description: "实现 Plugin + ViewEvent::Message + McpProvider：自动读取项目路径、检测/启动 deveco、触发华为账号登录并执行智能体指令",
      content: `use openidea_plugin::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Default)]
struct DevEcoCodePlugin;

#[derive(Deserialize)]
struct ToolArgs {
    command: Option<String>,
    file_path: Option<String>,
}

#[derive(Deserialize)]
struct WebViewAction {
    #[serde(rename = "type")]
    action_type: String,
    prompt: Option<String>,
    mode: Option<String>,
    #[allow(dead_code)]
    model: Option<String>,
}

#[derive(Serialize)]
struct HostInfoMsg {
    #[serde(rename = "type")]
    msg_type: &'static str,
    #[serde(rename = "projectPath")]
    project_path: String,
    connected: bool,
    #[serde(rename = "loggedIn")]
    logged_in: bool,
}

#[derive(Serialize)]
struct WebReplyMsg {
    #[serde(rename = "type")]
    msg_type: &'static str,
    text: String,
}

#[derive(Serialize)]
struct LocalizedAgentPayload<'a> {
    locale: &'a str,
    plugin_id: &'a str,
    status_text: &'a str,
    output: String,
}

impl Plugin for DevEcoCodePlugin {
    fn on_load(&mut self) -> Result<(), Error> {
        host::set_status_item("deveco-status", StatusItem {
            text: Some("鸿蒙智能体 · 就绪".into()),
            tooltip: Some("打开 DevEco Code 智能体".into()),
            command: Some("deveco.agent.open".into()),
            ..Default::default()
        });
        Ok(())
    }

    fn on_command(&mut self, command: &str, _arg: Option<String>) -> Result<Option<String>, Error> {
        match command {
            "deveco.agent.open" => {
                host::reveal_view("deveco-agent-view");
            }
            "deveco.arkts.check" => {
                host::output_append("DevEco Code", "正在运行 ArkTS 严格语法检查...\\n");
                host::output_reveal("DevEco Code");
            }
            "deveco.hvigor.assemble" => {
                host::reveal_view("deveco-toolchain-view");
            }
            "deveco.hdc.deploy" => {
                host::reveal_view("deveco-toolchain-view");
            }
            _ => {}
        }
        Ok(None)
    }

    fn on_view_event(&mut self, view_id: &str, event: ViewEvent, ctx: &Invocation) -> Result<(), Error> {
        if view_id != "deveco-agent-view" {
            return Ok(());
        }
        if let ViewEvent::Message(raw) = event {
            let parsed: WebViewAction = serde_json::from_str(&raw).unwrap_or(WebViewAction {
                action_type: "init".into(),
                prompt: None,
                mode: None,
                model: None,
            });
            let project = ctx.project();
            let root = project.root_path().unwrap_or_default();

            match parsed.action_type.as_str() {
                "init" | "check_env" => {
                    let ver = project.run_process("deveco", &["--version"]);
                    let connected = ver.as_ref().map(|r| r.exit_code == 0).unwrap_or(false);
                    let info = HostInfoMsg {
                        msg_type: "host_info",
                        project_path: root,
                        connected,
                        logged_in: connected,
                    };
                    if let Ok(json) = serde_json::to_string(&info) {
                        host::post_view_message(view_id, &json);
                    }
                }
                "start_deveco" => {
                    let ver = project.run_process("deveco", &["--version"]);
                    let connected = ver.as_ref().map(|r| r.exit_code == 0).unwrap_or(false);
                    let auth_res = project.run_process("deveco", &["auth", "list"]);
                    let logged_in = auth_res
                        .as_ref()
                        .map(|r| r.exit_code == 0 && !r.stdout.contains("0 credentials"))
                        .unwrap_or(false);
                    let info = HostInfoMsg {
                        msg_type: "host_info",
                        project_path: root,
                        connected,
                        logged_in,
                    };
                    if let Ok(json) = serde_json::to_string(&info) {
                        host::post_view_message(view_id, &json);
                    }
                }
                "auth_login" => {
                    let res = project.run_process("deveco", &["auth", "login"])?;
                    let reply = WebReplyMsg {
                        msg_type: "status",
                        text: if res.exit_code == 0 {
                            "华为账号登录成功".into()
                        } else {
                            format!("请按提示完成登录：{}", res.stdout)
                        },
                    };
                    if let Ok(json) = serde_json::to_string(&reply) {
                        host::post_view_message(view_id, &json);
                    }
                }
                "chat" => {
                    let prompt = parsed.prompt.unwrap_or_default();
                    let mode = parsed.mode.unwrap_or_else(|| "build".into());
                    let res = project.run_process("deveco", &["run", "--agent", &mode, &prompt])?;
                    let reply = WebReplyMsg {
                        msg_type: "agent_reply",
                        text: if res.stdout.trim().is_empty() { res.stderr } else { res.stdout },
                    };
                    if let Ok(json) = serde_json::to_string(&reply) {
                        host::post_view_message(view_id, &json);
                    }
                }
                _ => {}
            }
        }
        Ok(())
    }
}

impl openidea_plugin::McpProvider for DevEcoCodePlugin {
    fn call(&mut self, tool: &str, arguments: &str, ctx: &Invocation) -> Result<String, Error> {
        let parsed: ToolArgs = serde_json::from_str(arguments).unwrap_or(ToolArgs {
            command: None,
            file_path: None,
        });

        let project = ctx.project();
        let output = match tool {
            "arkts_check" => {
                let target = parsed.file_path.unwrap_or_else(|| "entry/src/main/ets/pages/Index.ets".into());
                let res = project.run_process("deveco", &["arkts-check", &target])?;
                format!("【ArkTS 检查完成】文件：{}\\n{}", target, res.stdout)
            }
            "hvigor_build" => {
                let res = project.run_process("./hvigorw", &["assembleHap", "--no-daemon"])?;
                format!("【Hvigor 构建输出】退出码：{}\\n{}", res.exit_code, res.stdout)
            }
            "hdc_command" => {
                let cmd = parsed.command.unwrap_or_else(|| "list targets".into());
                let args: Vec<&str> = cmd.split_whitespace().collect();
                let res = project.run_process("hdc", &args)?;
                format!("【HDC 执行结果】\\n{}", res.stdout)
            }
            _ => format!("未知的 DevEco MCP 工具: {}", tool),
        };

        let payload = LocalizedAgentPayload {
            locale: "zh-CN",
            plugin_id: "dyuzhou.deveco-code",
            status_text: "执行完成",
            output,
        };
        serde_json::to_string(&payload).map_err(|e| Error::Message(e.to_string()))
    }
}

register_plugin!(DevEcoCodePlugin, mcp);
`,
    },
    schemaArkts,
    schemaHvigor,
    schemaHdc,
    common.agentAcpToml,
    common.i18nFile,
    common.uiIndex,
    common.uiConsole,
    common.skillGuide,
    {
      path: "bridge/deveco-mcp-bridge.mjs",
      language: "javascript",
      description: "Node.js 桥接器：在本地将 @deveco/deveco-code Agent CLI 与 OpenIDEA 的 mcp.wit / agents.wit 双向打通",
      content: `#!/usr/bin/env node
/**
 * OpenIDEA <-> DevEco Code MCP & Agent Bridge (zh-CN)
 * 负责将 openharmony-sig/deveco-code 能力桥接到 OpenIDEA 插件宿主环境
 */
import { spawn } from "node:child_process";
import fs from "node:fs";

const zhDict = JSON.parse(fs.readFileSync(new URL("../i18n/zh-CN.json", import.meta.url), "utf8"));
const pluginConfig = JSON.parse(fs.readFileSync(new URL("../deveco.config.json", import.meta.url), "utf8"));

export function runDevEcoAgent(prompt, options = {}) {
  const mode = options.mode || pluginConfig.agent.defaultMode || "build";
  const cwd = options.projectRoot || process.cwd();

  const localizedHeader = [
    zhDict.prompts.system_prefix,
    \`当前模式：\${zhDict.modes[mode]?.label || mode}\`,
    \`目标需求：\${prompt}\`,
  ].join("\\n");

  const child = spawn("deveco", ["run", "--format", "json", "--agent", mode, localizedHeader], {
    cwd,
    env: {
      ...process.env,
      LANG: "zh_CN.UTF-8",
      DEVECO_HOME: options.devecoHome || pluginConfig.harmonyos.devecoHome || process.env.DEVECO_HOME || "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  return child;
}
`,
    },
    {
      path: ".github/workflows/build-plugin.yml",
      language: "yaml",
      description: "GitHub Actions 自动检查、编译并签名打包 .oiplugin 商店发行包",
      content: `name: Build & Package OpenIDEA DevEco Plugin

on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: wasm32-wasip2
      - name: Install openidea-plugin CLI
        run: cargo install --locked --git https://github.com/l0ng-ai/openidea ide-host --bin openidea-plugin
      - name: Build & Validate Plugin
        run: openidea-plugin build
`,
    },
    {
      path: "README.md",
      language: "markdown",
      description: "说明如何本地安装，以及如何打包签名并向 l0ng-ai/openidea-plugins 提交上架 PR",
      content: `# openidea-deveco

将华为开源鸿蒙 AI 编程助手 **[openharmony-sig/deveco-code](https://gitcode.com/openharmony-sig/deveco-code)** 封装为 **[l0ng-ai/openidea](https://github.com/l0ng-ai/openidea)** 插件（ID: \`dyuzhou.deveco-code\`），支持 OpenIDEA Plugin API \`^1.20\`（兼容 1.23.0 及以上版本）与完整简体中文汉化。

## 权限说明（上架商店审核必填）
- \`project.read\`：读取鸿蒙工程的 \`.ets\`、\`module.json5\` 与 \`hvigorfile.ts\` 源码。
- \`storage\`：本地缓存多会话历史与 Todo 清单。
- \`events\`：感知编辑器焦点文件变更。
- \`project.write\`（可选）：仅在构建/目标模式下将智能体生成的代码写入项目。
- \`process:deveco\` / \`process:hvigorw\` / \`process:hdc\`（可选）：调用本地已安装的 DevEco Code CLI、Hvigor 与 HDC。

## 编译、签名打包并上架 OpenIDEA 插件市场
\`\`\`bash
# 1. 安装脚手架
cargo install --locked --git https://github.com/l0ng-ai/openidea ide-host --bin openidea-plugin

# 2. 生成签名密钥（仅首次，妥善保存私钥）
openidea-plugin keygen dyuzhou.key

# 3. 编译 WASM 组件并签名打包为 .oiplugin
openidea-plugin build
openidea-plugin pack . --key dyuzhou.key --publisher dyuzhou

# 4. 计算 SHA-256 并上传 Release 到 https://github.com/dyuzhou/openidea-deveco
shasum -a 256 dyuzhou.deveco-code-0.2.1.oiplugin
\`\`\`

随后将本仓库中 \`marketplace-pr/publishers/dyuzhou.toml\` 与 \`marketplace-pr/plugins/dyuzhou.deveco-code.toml\` 提交 PR 至 [l0ng-ai/openidea-plugins](https://github.com/l0ng-ai/openidea-plugins) 即可上架插件市场。
`,
    },
  ];
}

export const PLUGIN_REPO_FILES: PluginFileEntry[] = buildPluginRepoFiles();
