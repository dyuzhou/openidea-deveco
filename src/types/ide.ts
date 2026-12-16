export type AgentMode = "build" | "plan" | "goal";

export type ThemePreference = "auto" | "light" | "dark";

export type AgentModelId =
  | "gemini-4-hydrogen-high"
  | "gemini-4-hydrogen-low"
  | "gemini-3.5-flash-lite";

export type NavSection = "workbench" | "plugins" | "source" | "toolchain";

export type BottomTab = "hvigor" | "hdc" | "problems";

export interface DiagnosticItem {
  id: string;
  file: string;
  line: number;
  column: number;
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  suggestion?: string;
}

export interface ToolTraceItem {
  id: string;
  toolName: string;
  labelZh: string;
  args: Record<string, unknown>;
  summary: string;
  status: "success" | "warning" | "error";
  durationMs: number;
}

export interface AgentTodoItem {
  id: string;
  content: string;
  status: "pending" | "in_progress" | "completed";
  priority?: "high" | "medium" | "low";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode: AgentMode;
  modelId?: AgentModelId;
  timestamp: string;
  toolTrace?: ToolTraceItem[];
  modifiedFiles?: string[];
  todosSnapshot?: AgentTodoItem[];
  error?: string;
}

export interface AgentSession {
  id: string;
  title: string;
  mode: AgentMode;
  modelId: AgentModelId;
  createdAt: string;
  messages: ChatMessage[];
  todos: AgentTodoItem[];
}

export interface ToolchainConfig {
  sdkApi: "API 12" | "API 13" | "API 15";
  devecoHome: string;
  buildMode: "debug" | "release";
  targetDevice: string;
  activeSkills: string[];
  mcpEnabled: boolean;
  upstreamProvider: "huawei-pangu" | "deepseek-coder" | "claude-sonnet" | "qwen-coder";
}

export interface LocalizationEntry {
  key: string;
  category: string;
  originalEn: string;
  translatedZh: string;
}

export interface PluginFileEntry {
  path: string;
  language: string;
  description: string;
  content: string;
}
