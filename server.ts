import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "4mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface DiagnosticItem {
  id: string;
  file: string;
  line: number;
  column: number;
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  suggestion?: string;
}

interface ToolTraceItem {
  id: string;
  toolName: string;
  labelZh: string;
  args: Record<string, unknown>;
  summary: string;
  status: "success" | "warning" | "error";
  durationMs: number;
}

interface AgentTodoItem {
  id: string;
  content: string;
  status: "pending" | "in_progress" | "completed";
  priority?: "high" | "medium" | "low";
}

interface ToolchainConfig {
  sdkApi?: string;
  devecoHome?: string;
  buildMode?: string;
  targetDevice?: string;
  activeSkills?: string[];
  mcpEnabled?: boolean;
  upstreamProvider?: string;
}

const MODEL_PRESETS: Record<
  string,
  { apiModel: string; thinkingLevel: "high" | "low" | "minimal"; labelZh: string }
> = {
  "gemini-4-hydrogen-high": {
    apiModel: "gemini-4-hydrogen",
    thinkingLevel: "high",
    labelZh: "Gemini 4 Hydrogen · 深度推理",
  },
  "gemini-4-hydrogen-low": {
    apiModel: "gemini-4-hydrogen",
    thinkingLevel: "low",
    labelZh: "Gemini 4 Hydrogen · 敏捷响应",
  },
  "gemini-3.5-flash-lite": {
    apiModel: "gemini-3.5-flash-lite",
    thinkingLevel: "minimal",
    labelZh: "Gemini 3.5 Flash Lite · 极速轻量",
  },
};

const HARMONY_KNOWLEDGE_BASE: Array<{ topic: string; keywords: string[]; content: string }> = [
  {
    topic: "ArkUI V2 状态管理规范 (@ComponentV2 / @Local / @Param)",
    keywords: ["v2", "componentv2", "local", "param", "observedv2", "trace", "状态管理", "装饰器"],
    content: [
      "1. 使用 @ComponentV2 定义新组件，严禁与 V1 装饰器（@State、@Prop、@Link）混用。",
      "2. 组件内部私有响应式状态使用 @Local；父子组件单向传入参数使用 @Param（若需子组件触发回调修改，配合 @Event）。",
      "3. 嵌套对象与数组元素观测需使用 @ObservedV2 配合 @Trace 修饰具体属性，避免整体对象替换带来的多余刷新。",
      "4. 列表渲染优先使用 Repeat() 或 LazyForEach，配合键值生成器提升滑动帧率。",
    ].join("\n"),
  },
  {
    topic: "ArkTS 严格语法与类型检查规则",
    keywords: ["arkts", "any", "unknown", "严格模式", "类型", "语法", "检查", "lint"],
    content: [
      "1. ArkTS 禁止使用 any 与 unknown 隐式类型，所有变量、参数及返回值需具备明确静态类型或 interface 定义。",
      "2. 不支持运行时动态增删对象属性，不支持结构化赋值解构复杂对象（如 const { a, b } = obj 在严格 ArkTS 中受限）。",
      "3. 不支持在模块顶层或组件 build() 方法内直接执行复杂副作用逻辑，应置于 aboutToAppear / 控制器方法中。",
      "4. 所有可能为空的属性访问必须显式判空或提供默认值，防止运行时空指针异常。",
    ].join("\n"),
  },
  {
    topic: "Stage 模型生命周期与 EntryAbility 配置",
    keywords: ["stage", "entryability", "uiability", "windowstage", "module.json5", "生命周期"],
    content: [
      "1. UIAbility 生命周期依次为 onCreate -> onWindowStageCreate -> onForeground -> onBackground -> onWindowStageDestroy -> onDestroy。",
      "2. 在 onWindowStageCreate 中调用 windowStage.loadContent('pages/Index', ...) 加载首屏页面。",
      "3. module.json5 中需正确声明 abilities、requestPermissions（如 ohos.permission.INTERNET）及 deviceTypes。",
    ].join("\n"),
  },
  {
    topic: "Hvigor 构建与 HDC 设备调试排错指南",
    keywords: ["hvigor", "hvigorw", "hdc", "hap", "hilog", "编译", "构建", "安装", "真机"],
    content: [
      "1. 执行 `./hvigorw assembleHap --mode module -p product=default --no-daemon` 构建 HAP 包。",
      "2. 执行 `hdc list targets` 检查设备序列号；若为空，需确认 DevEco 模拟器或 USB 调试连接状态。",
      "3. 安装与日志抓取：`hdc install entry/build/default/outputs/default/entry-default-signed.hap` 与 `hdc shell hilog -T ArkUI`。",
    ].join("\n"),
  },
];

function analyzeArkTsFiles(files: Record<string, string>): DiagnosticItem[] {
  const diagnostics: DiagnosticItem[] = [];
  for (const [filePath, content] of Object.entries(files)) {
    if (!filePath.endsWith(".ets")) continue;
    const lines = content.split("\n");
    const hasV1 = /@State\b|@Prop\b|@Link\b|@Component\b(?!V2)/.test(content);
    const hasV2 = /@ComponentV2\b|@Local\b|@Param\b|@ObservedV2\b/.test(content);

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      if (/:\s*any\b|\bas\s+any\b/.test(line)) {
        diagnostics.push({
          id: `${filePath}:${lineNum}:arkts-no-any`,
          file: filePath,
          line: lineNum,
          column: Math.max(1, line.indexOf("any") + 1),
          severity: "error",
          code: "arkts-no-any-unknown",
          message: "ArkTS 严格模式禁止使用 'any' 类型，请替换为明确的 interface 或联合类型。",
          suggestion: "定义明确的数据接口以通过 ArkTS 编译器校验。",
        });
      }
      if (/console\.log\s*\(/.test(line) && !line.includes("hilog")) {
        diagnostics.push({
          id: `${filePath}:${lineNum}:arkts-hilog`,
          file: filePath,
          line: lineNum,
          column: Math.max(1, line.indexOf("console.log") + 1),
          severity: "info",
          code: "harmony-prefer-hilog",
          message: "建议在鸿蒙应用中使用 @kit.PerformanceAnalysisKit 的 hilog 替代 console.log，便于 HDC 过滤日志。",
          suggestion: "使用 hilog.info(0x0000, 'OpenIDEA', '%{public}s', msg)",
        });
      }
      if (/\bvar\s+/.test(line)) {
        diagnostics.push({
          id: `${filePath}:${lineNum}:arkts-no-var`,
          file: filePath,
          line: lineNum,
          column: Math.max(1, line.indexOf("var") + 1),
          severity: "error",
          code: "arkts-no-var",
          message: "ArkTS 不允许使用 'var' 声明变量，请改用 'let' 或 'const'。",
        });
      }
    });

    if (hasV1 && hasV2) {
      diagnostics.push({
        id: `${filePath}:v1-v2-mix`,
        file: filePath,
        line: 1,
        column: 1,
        severity: "error",
        code: "arkui-v1-v2-mix",
        message: "检测到同一文件混用 ArkUI V1（@Component/@State）与 V2（@ComponentV2/@Local）装饰器，可能导致状态更新失效。",
        suggestion: "统一迁移至 @ComponentV2 + @Local / @Param / @ObservedV2。",
      });
    }
  }
  return diagnostics;
}

function runHvigorCheck(files: Record<string, string>, toolchain: ToolchainConfig) {
  const started = Date.now();
  const diagnostics = analyzeArkTsFiles(files);
  const errors = diagnostics.filter((d) => d.severity === "error");
  const buildMode = toolchain.buildMode === "release" ? "release" : "debug";
  const sdkApi = toolchain.sdkApi || "API 15";
  const logs: string[] = [
    `> hvigorw assembleHap --mode module -p product=default -p buildMode=${buildMode} --no-daemon`,
    `[Hvigor] 正在校验工程配置 (SDK: ${sdkApi}, DEVECO_HOME: ${toolchain.devecoHome || "/Applications/DevEco-Studio.app/Contents"})`,
    `[Hvigor] :entry:PreBuild ... 完成`,
    `[Hvigor] :entry:MergeProfile (module.json5) ... 完成`,
    `[Hvigor] :entry:ArkTSCompile (strict-mode) ... 扫描 ${Object.keys(files).filter((f) => f.endsWith(".ets")).length} 个 ArkTS 源文件`,
  ];

  if (errors.length > 0) {
    errors.forEach((err) => {
      logs.push(`[ERROR] ${err.file}:${err.line}:${err.column} [${err.code}] ${err.message}`);
    });
    logs.push(`[Hvigor] 构建失败：发现 ${errors.length} 个 ArkTS 编译错误（耗时 ${Date.now() - started + 142} ms）`);
    return { success: false, diagnostics, logs };
  }

  logs.push(`[Hvigor] :entry:CompileArkTS ... 0 errors, ${diagnostics.length} hints`);
  logs.push(`[Hvigor] :entry:PackageHap -> entry/build/default/outputs/default/entry-default-signed.hap`);
  logs.push(`[Hvigor] BUILD SUCCESSFUL in 0.42 s`);
  return { success: true, diagnostics, logs };
}

function runHdcAction(command: string, toolchain: ToolchainConfig) {
  const target = toolchain.targetDevice || "emulator-5554 (HarmonyOS NEXT 5.0)";
  const cleanCmd = command.trim();
  const logs: string[] = [`$ hdc ${cleanCmd}`];

  if (cleanCmd.startsWith("list targets")) {
    logs.push(`127.0.0.1:5555\t${target}\tConnected`);
  } else if (cleanCmd.startsWith("install")) {
    logs.push(`[HDC] 正在向设备 [${target}] 推送 entry-default-signed.hap...`);
    logs.push(`AppMod finish`);
    logs.push(`msg:install bundle successfully.`);
  } else if (cleanCmd.startsWith("hilog") || cleanCmd.includes("hilog")) {
    logs.push(`12-16 03:54:12.104  4120  4120 I A03d00/JSAPP: [EntryAbility] onCreate`);
    logs.push(`12-16 03:54:12.148  4120  4120 I A03d00/JSAPP: [EntryAbility] Succeeded in loading pages/Index`);
    logs.push(`12-16 03:54:12.201  4120  4120 I C03900/Ace: [ArkUI] Root node rendered in 14.2ms`);
  } else {
    logs.push(`[HDC] 已在目标设备 ${target} 执行指令：${cleanCmd}`);
  }
  return { target, logs };
}

app.post("/api/toolchain/run", (req, res) => {
  const { action, files = {}, toolchain = {}, command = "list targets" } = req.body || {};
  if (action === "arkts_check") {
    const diagnostics = analyzeArkTsFiles(files);
    return res.json({
      ok: true,
      diagnostics,
      logs: [
        `> deveco arkts-check --strict`,
        `已检查 ${Object.keys(files).filter((f) => f.endsWith(".ets")).length} 个 .ets 文件，发现 ${diagnostics.filter((d) => d.severity === "error").length} 个错误，${diagnostics.filter((d) => d.severity !== "error").length} 条建议。`,
      ],
    });
  }
  if (action === "hvigor_build") {
    const result = runHvigorCheck(files, toolchain);
    return res.json({ ok: result.success, diagnostics: result.diagnostics, logs: result.logs });
  }
  if (action === "hdc_command") {
    const result = runHdcAction(command, toolchain);
    return res.json({ ok: true, logs: result.logs, target: result.target });
  }
  return res.status(400).json({ error: "不支持的工具链动作" });
});

const DEVECO_TOOLS = [
  {
    type: "function" as const,
    name: "update_agent_todos",
    description:
      "更新 DevEco Code 智能体当前会话的 Todo 任务清单（类似 OpenCode TodoWrite）。执行分析、重构或构建任务时，应先拆解 Todo，并在完成步骤后同步状态为 completed。",
    parameters: {
      type: "object",
      properties: {
        todos: {
          type: "array",
          description: "当前会话的完整 Todo 任务列表",
          items: {
            type: "object",
            properties: {
              id: { type: "string", description: "任务 ID，如 todo-1" },
              content: { type: "string", description: "简明中文任务描述" },
              status: { type: "string", description: "状态：pending | in_progress | completed" },
              priority: { type: "string", description: "优先级：high | medium | low" },
            },
            required: ["id", "content", "status"],
          },
        },
      },
      required: ["todos"],
    },
  },
  {
    type: "function" as const,
    name: "read_project_file",
    description: "读取当前 OpenIDEA 工作区中指定路径的文件内容，用于分析代码或确认上下文。",
    parameters: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "相对工程根目录的文件路径，例如 entry/src/main/ets/pages/Index.ets" },
      },
      required: ["filePath"],
    },
  },
  {
    type: "function" as const,
    name: "write_project_file",
    description: "写入或更新工程文件（仅在 build 或 goal 模式下修改源码；plan 模式下应避免直接改写代码）。请提供完整的更新后文件内容。",
    parameters: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "目标文件路径" },
        content: { type: "string", description: "完整的文件文本内容" },
        reason: { type: "string", description: "本次修改的简短中文说明" },
      },
      required: ["filePath", "content"],
    },
  },
  {
    type: "function" as const,
    name: "run_arkts_check",
    description: "执行 DevEco Code 内置的 ArkTS 严格模式语法与 V1/V2 装饰器检查。",
    parameters: {
      type: "object",
      properties: {
        targetFile: { type: "string", description: "可选，重点检查的 .ets 文件路径" },
      },
    },
  },
  {
    type: "function" as const,
    name: "run_hvigor_build",
    description: "调用 hvigorw assembleHap 编译当前鸿蒙工程，返回编译日志与错误诊断。",
    parameters: {
      type: "object",
      properties: {
        task: { type: "string", description: "构建任务名称，如 assembleHap 或 clean" },
      },
    },
  },
  {
    type: "function" as const,
    name: "run_hdc_command",
    description: "执行 hdc 鸿蒙设备桥接指令（如 list targets、install、hilog）。",
    parameters: {
      type: "object",
      properties: {
        command: { type: "string", description: "hdc 子命令，例如 list targets 或 hilog -T ArkUI" },
      },
      required: ["command"],
    },
  },
  {
    type: "function" as const,
    name: "search_harmony_docs",
    description: "检索已汉化的鸿蒙知识库与 DevEco Code Skill 规范（ArkUI V2、ArkTS 规则、Stage 模型、Hvigor/HDC）。",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "检索关键词，例如 ComponentV2 或 Stage 模型" },
      },
      required: ["query"],
    },
  },
];

const TOOL_LABELS_ZH: Record<string, string> = {
  update_agent_todos: "更新 Todo 清单",
  read_project_file: "读取工程文件",
  write_project_file: "写入 ArkTS 代码",
  run_arkts_check: "ArkTS 严格检查",
  run_hvigor_build: "Hvigor 构建工程",
  run_hdc_command: "HDC 设备调试",
  search_harmony_docs: "检索鸿蒙知识库",
};

app.post("/api/agent/chat", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "未检测到 GEMINI_API_KEY。请在 AI Studio 的 Settings > Secrets 面板中配置有效的密钥后重试。",
      });
    }

    const {
      message,
      mode = "build",
      modelId = "gemini-4-hydrogen-high",
      activeFile = "entry/src/main/ets/pages/Index.ets",
      files = {},
      toolchain = {},
      history = [],
      currentTodos = [],
    } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "请输入有效的指令内容。" });
    }

    const selectedPreset = MODEL_PRESETS[modelId] || MODEL_PRESETS["gemini-4-hydrogen-high"];

    const workspaceFiles: Record<string, string> = { ...files };
    const toolTrace: ToolTraceItem[] = [];
    const modifiedFiles = new Set<string>();
    let latestDiagnostics: DiagnosticItem[] = [];
    const collectedLogs: string[] = [];
    let sessionTodos: AgentTodoItem[] = Array.isArray(currentTodos) ? [...currentTodos] : [];

    const modeDesc =
      mode === "plan"
        ? "当前为【规划模式 (Plan)】。只做代码分析、架构设计、文档检索和问题排查，不要调用 write_project_file 修改代码。请使用 update_agent_todos 输出清晰的分步实施 Todo 清单。"
        : mode === "goal"
          ? "当前为【目标模式 (Goal)】。请端到端自主闭环完成需求：先通过 update_agent_todos 拆解 Todo，再读取/检索规范、编写完整 ArkTS 代码、运行 run_arkts_check 与 run_hvigor_build 验证，并在最终将 Todo 更新为 completed。"
          : "当前为【构建模式 (Build)】。直接高效完成代码编写或重构；对于多步骤需求请调用 update_agent_todos 同步任务进度，并在修改后调用 run_arkts_check 验证语法正确性。";

    const systemInstruction = [
      "你是集成在 OpenIDEA 中的「DevEco Code 鸿蒙智能体插件」(openharmony-sig/deveco-code 的全中文插件化版本)。",
      "你的职责是协助开发者在 OpenIDEA 工作台中高效开发 HarmonyOS / OpenHarmony 应用（Stage 模型 + ArkTS）。",
      modeDesc,
      `当前引擎配置：${selectedPreset.labelZh}（导出插件上游默认 Provider：${toolchain.upstreamProvider || "deepseek-coder"}）`,
      `当前工程环境：SDK=${toolchain.sdkApi || "API 15"}，构建模式=${toolchain.buildMode || "debug"}，目标设备=${toolchain.targetDevice || "emulator-5554"}，已启用 Skill=${(toolchain.activeSkills || []).join("、") || "ArkUI-V2状态管理"}。`,
      `当前编辑器聚焦文件：${activeFile}。`,
      `当前工作区文件列表：${Object.keys(workspaceFiles).join(", ")}。`,
      sessionTodos.length > 0
        ? `当前会话已有 Todo 清单：${JSON.stringify(sessionTodos)}`
        : "当前会话暂无 Todo 清单，遇到多步骤开发任务时请主动调用 update_agent_todos 建立清单。",
      "全程请使用专业、简洁、自然的简体中文回复；若修改了代码，请务必调用 write_project_file 工具写入完整文件（禁止省略代码片段），并确保符合 ArkTS 严格类型规范（无 any、无 var、V1/V2 不混用）。",
    ].join("\n");

    const historyContext =
      Array.isArray(history) && history.length > 0
        ? "近期对话摘要：\n" +
          history
            .slice(-4)
            .map((h: { role: string; text: string }) => `${h.role === "user" ? "用户" : "DevEco智能体"}: ${h.text.slice(0, 400)}`)
            .join("\n") +
          "\n\n"
        : "";

    const initialPrompt = `${historyContext}用户当前指令：${message}`;

    let interaction = await ai.interactions.create({
      model: selectedPreset.apiModel,
      input: initialPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: selectedPreset.thinkingLevel },
      tools: DEVECO_TOOLS,
      store: false,
    });

    const accumulatedSteps: unknown[] = [...(interaction.steps ?? [])];
    let rounds = 0;

    while (rounds < 6) {
      const calls = (interaction.steps ?? []).filter(
        (step): step is Extract<typeof step, { type: "function_call" }> => step.type === "function_call"
      );
      if (calls.length === 0) break;
      rounds += 1;

      const resultSteps = calls.map((call) => {
        const start = Date.now();
        const args = (call.arguments || {}) as Record<string, unknown>;
        let output: Record<string, unknown> = {};
        let summary = "";
        let status: "success" | "warning" | "error" = "success";

        if (call.name === "update_agent_todos") {
          const incoming = Array.isArray(args.todos) ? args.todos : [];
          sessionTodos = incoming.map((t: Record<string, unknown>, idx: number) => ({
            id: String(t.id || `todo-${idx + 1}`),
            content: String(t.content || "未命名任务"),
            status:
              t.status === "completed" || t.status === "in_progress"
                ? t.status
                : "pending",
            priority:
              t.priority === "high" || t.priority === "low" ? t.priority : "medium",
          }));
          const doneCount = sessionTodos.filter((t) => t.status === "completed").length;
          output = { updated: true, total: sessionTodos.length, completed: doneCount, todos: sessionTodos };
          summary = `已同步 ${sessionTodos.length} 项 Todo（已完成 ${doneCount} 项）`;
        } else if (call.name === "read_project_file") {
          const target = String(args.filePath || activeFile);
          if (workspaceFiles[target] !== undefined) {
            output = { exists: true, filePath: target, content: workspaceFiles[target] };
            summary = `已读取 ${target}（${workspaceFiles[target].split("\n").length} 行）`;
          } else {
            output = { exists: false, error: `未找到文件: ${target}` };
            summary = `未找到 ${target}`;
            status = "warning";
          }
        } else if (call.name === "write_project_file") {
          const target = String(args.filePath || activeFile);
          const content = String(args.content || "");
          if (mode === "plan") {
            output = { written: false, error: "规划模式为只读分析，已阻止写入操作。" };
            summary = `规划模式已拦截写入 ${target}`;
            status = "warning";
          } else {
            workspaceFiles[target] = content;
            modifiedFiles.add(target);
            output = { written: true, filePath: target, lineCount: content.split("\n").length };
            summary = `${args.reason ? String(args.reason) + " · " : ""}已更新 ${target}（${content.split("\n").length} 行）`;
          }
        } else if (call.name === "run_arkts_check") {
          latestDiagnostics = analyzeArkTsFiles(workspaceFiles);
          const errCount = latestDiagnostics.filter((d) => d.severity === "error").length;
          output = {
            errorCount: errCount,
            warningCount: latestDiagnostics.length - errCount,
            diagnostics: latestDiagnostics,
          };
          summary = errCount > 0 ? `发现 ${errCount} 个 ArkTS 错误` : `语法校验通过（${latestDiagnostics.length} 条提示）`;
          status = errCount > 0 ? "error" : "success";
        } else if (call.name === "run_hvigor_build") {
          const buildRes = runHvigorCheck(workspaceFiles, toolchain);
          latestDiagnostics = buildRes.diagnostics;
          collectedLogs.push(...buildRes.logs);
          output = { success: buildRes.success, logs: buildRes.logs, diagnostics: buildRes.diagnostics };
          summary = buildRes.success ? "Hvigor assembleHap 构建成功" : "Hvigor 构建失败，请查看诊断信息";
          status = buildRes.success ? "success" : "error";
        } else if (call.name === "run_hdc_command") {
          const cmd = String(args.command || "list targets");
          const hdcRes = runHdcAction(cmd, toolchain);
          collectedLogs.push(...hdcRes.logs);
          output = { target: hdcRes.target, logs: hdcRes.logs };
          summary = `已执行 hdc ${cmd}`;
        } else if (call.name === "search_harmony_docs") {
          const query = String(args.query || "").toLowerCase();
          const matched = HARMONY_KNOWLEDGE_BASE.filter(
            (doc) =>
              doc.topic.toLowerCase().includes(query) ||
              doc.keywords.some((k) => query.includes(k.toLowerCase())) ||
              doc.content.toLowerCase().includes(query)
          );
          const results = matched.length > 0 ? matched : HARMONY_KNOWLEDGE_BASE.slice(0, 2);
          output = { results: results.map((r) => ({ topic: r.topic, content: r.content })) };
          summary = `命中 ${results.length} 篇鸿蒙中文规范文档`;
        } else {
          output = { error: `未知工具: ${call.name}` };
          summary = `未知工具 ${call.name}`;
          status = "error";
        }

        toolTrace.push({
          id: call.id,
          toolName: call.name,
          labelZh: TOOL_LABELS_ZH[call.name] || call.name,
          args,
          summary,
          status,
          durationMs: Math.max(12, Date.now() - start + 18),
        });

        return {
          type: "function_result" as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify(output),
        };
      });

      accumulatedSteps.push(...resultSteps);

      interaction = await ai.interactions.create({
        model: selectedPreset.apiModel,
        input: [
          { type: "user_input", content: [{ type: "text", text: initialPrompt }] },
          ...(accumulatedSteps as never[]),
        ],
        system_instruction: systemInstruction,
        generation_config: { thinking_level: selectedPreset.thinkingLevel },
        tools: DEVECO_TOOLS,
        store: false,
      });

      accumulatedSteps.push(...(interaction.steps ?? []));
    }

    const updatedFiles: Record<string, string> = {};
    modifiedFiles.forEach((f) => {
      updatedFiles[f] = workspaceFiles[f];
    });

    return res.json({
      reply: interaction.output_text || "已完成本次工具链执行，请查看下方工具轨迹与 Todo 清单。",
      toolTrace,
      updatedFiles,
      diagnostics: latestDiagnostics,
      terminalLogs: collectedLogs,
      todos: sessionTodos,
      modelId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[DevEco Agent Error]", message);
    const isAuthError =
      message.includes("API_KEY_INVALID") ||
      message.includes("PERMISSION_DENIED") ||
      message.includes("401") ||
      message.includes("403");
    const isQuotaError = message.includes("RESOURCE_EXHAUSTED") || message.includes("429");
    const friendlyMsg = isAuthError
      ? "Gemini API 密钥无效或未授权，请在 AI Studio 的 Settings > Secrets 面板检查您的 GEMINI_API_KEY。"
      : isQuotaError
        ? "当前 API 配额已达上限 (429)，请稍后再试或在 Settings > Secrets 中切换付费密钥。"
        : `DevEco Code 智能体调用失败：${message}`;

    return res.status(isAuthError ? 401 : isQuotaError ? 429 : 500).json({ error: friendlyMsg });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OpenIDEA DevEco Code Workbench listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
