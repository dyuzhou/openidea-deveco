import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  FileDiff,
  ListTodo,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Terminal,
  X,
} from "lucide-react";
import { AgentMode, AgentModelId, AgentSession, AgentTodoItem, ToolTraceItem } from "../types/ide";

interface DevEcoAgentPanelProps {
  pluginEnabled: boolean;
  onEnablePlugin: () => void;
  sessions: AgentSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
  onCloseSession: (id: string) => void;
  onChangeMode: (mode: AgentMode) => void;
  onChangeModel: (modelId: AgentModelId) => void;
  onToggleTodoItem: (todoId: string) => void;
  activeFile: string;
  isLoading: boolean;
  includeActiveFile: boolean;
  onToggleIncludeActiveFile: () => void;
  onSendMessage: (prompt: string) => void;
  onJumpToFile: (path: string) => void;
}

const MODE_OPTIONS: Array<{ id: AgentMode; label: string; hint: string }> = [
  { id: "build", label: "构建 Build", hint: "直接编写与重构 ArkTS 代码，并拆解 Todo 与校验语法" },
  { id: "plan", label: "规划 Plan", hint: "只读分析工程结构，生成架构方案与分步 Todo 清单" },
  { id: "goal", label: "目标 Goal", hint: "端到端自主闭环：Todo 拆解 -> 编码 -> 构建 -> HDC 调试" },
];

const MODEL_OPTIONS: Array<{ id: AgentModelId; label: string }> = [
  { id: "gemini-4-hydrogen-high", label: "Gemini 4 Hydrogen · 深度编码" },
  { id: "gemini-4-hydrogen-low", label: "Gemini 4 Hydrogen · 敏捷响应" },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Lite · 极速轻量" },
];

const STARTER_PROMPTS: Array<{ label: string; mode: AgentMode; prompt: string }> = [
  {
    label: "拆解 Todo 并升级 ArkUI V2",
    mode: "build",
    prompt:
      "请先使用 Todo 清单拆解步骤，再读取 Index.ets 并将其重构为 HarmonyOS NEXT 的 @ComponentV2 + @Local / @ObservedV2 状态管理写法，增加添加与删除待办事项功能，最后运行 ArkTS 严格检查并更新 Todo 状态。",
  },
  {
    label: "规划 Stage 分层重构方案",
    mode: "plan",
    prompt:
      "请分析当前工程的 EntryAbility.ets 与 module.json5，制定一套鸿蒙 MVVM + V2 状态分层重构计划，并输出完整的分步 Todo 清单。",
  },
  {
    label: "目标闭环：构建与真机调试",
    mode: "goal",
    prompt:
      "请建立任务 Todo，检查所有 ArkTS 文件规范，执行 Hvigor assembleHap 构建并通过 HDC 检查目标设备状态与 Hilog 日志。",
  },
];

const ToolTraceBlock: React.FC<{ trace: ToolTraceItem[] }> = ({ trace }) => {
  const [expanded, setExpanded] = useState(true);
  if (!trace || trace.length === 0) return null;

  return (
    <div
      className="mt-3 rounded-xl border overflow-hidden"
      style={{
        backgroundColor: "var(--raised-paper)",
        borderColor: "var(--hairline)",
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-medium cursor-pointer"
        style={{ color: "var(--ink-secondary)" }}
      >
        <span className="flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5" style={{ color: "var(--workbench-blue)" }} />
          <span>工具链轨迹</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{trace.length} 步</span>
        </span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {expanded && (
        <div className="border-t divide-y" style={{ borderColor: "var(--hairline)" }}>
          {trace.map((item) => (
            <div key={item.id} className="px-3 py-2 text-[11px] flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="font-medium" style={{ color: "var(--ink)" }}>
                  {item.labelZh}
                </div>
                <div className="truncate mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {item.summary}
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span
                  style={{
                    color:
                      item.status === "error"
                        ? "var(--danger)"
                        : item.status === "warning"
                          ? "var(--warning)"
                          : "var(--success)",
                  }}
                >
                  {item.status === "error" ? "失败" : item.status === "warning" ? "提示" : "完成"}
                </span>
                <span className="ml-1.5" style={{ color: "var(--ink-faint)" }}>
                  {item.durationMs}ms
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const TodoSnapshotCard: React.FC<{ todos: AgentTodoItem[] }> = ({ todos }) => {
  if (!todos || todos.length === 0) return null;
  const doneCount = todos.filter((t) => t.status === "completed").length;

  return (
    <div
      className="mt-2.5 rounded-xl border p-2.5 space-y-1.5"
      style={{
        backgroundColor: "var(--raised-paper)",
        borderColor: "var(--hairline)",
      }}
    >
      <div className="flex items-center justify-between text-[11px] font-medium" style={{ color: "var(--ink-secondary)" }}>
        <span className="flex items-center gap-1.5">
          <ListTodo className="w-3.5 h-3.5" style={{ color: "var(--workbench-blue)" }} />
          智能体 Todo 进度
        </span>
        <span className="tabular-nums">
          {doneCount}/{todos.length}
        </span>
      </div>
      <div className="space-y-1">
        {todos.map((todo) => (
          <div key={todo.id} className="flex items-start gap-2 text-[12px]">
            {todo.status === "completed" ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
            ) : todo.status === "in_progress" ? (
              <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--workbench-blue)" }} />
            ) : (
              <Circle className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--ink-faint)" }} />
            )}
            <span
              className="leading-snug"
              style={{
                color: todo.status === "completed" ? "var(--ink-muted)" : "var(--ink)",
                textDecoration: todo.status === "completed" ? "line-through" : "none",
              }}
            >
              {todo.content}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DevEcoAgentPanel: React.FC<DevEcoAgentPanelProps> = ({
  pluginEnabled,
  onEnablePlugin,
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onCloseSession,
  onChangeMode,
  onChangeModel,
  onToggleTodoItem,
  activeFile,
  isLoading,
  includeActiveFile,
  onToggleIncludeActiveFile,
  onSendMessage,
  onJumpToFile,
}) => {
  const [input, setInput] = useState("");
  const [agentSubView, setAgentSubView] = useState<"chat" | "todos">("chat");
  const [huaweiLoggedIn, setHuaweiLoggedIn] = useState(false);
  const [cliConnected, setCliConnected] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];
  const todos = activeSession?.todos || [];
  const completedTodos = todos.filter((t) => t.status === "completed").length;

  useEffect(() => {
    if (scrollRef.current && agentSubView === "chat") {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, agentSubView]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
    setAgentSubView("chat");
  };

  if (!pluginEnabled) {
    return (
      <aside className="w-full lg:w-[420px] shrink-0 lg:h-full island-surface flex flex-col items-center justify-center p-6 text-center">
        <div className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>
          DevEco Code 插件已停用
        </div>
        <p className="text-[13px] mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          当前工作区已暂停加载 dyuzhou.deveco-code。重新启用后即可恢复多会话智能体与 Todo 任务编排。
        </p>
        <button
          type="button"
          onClick={onEnablePlugin}
          className="mt-4 px-4 py-2 text-[13px] font-medium text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          style={{ backgroundColor: "var(--workbench-blue)" }}
        >
          立即启用插件
        </button>
      </aside>
    );
  }

  const activeModeInfo = MODE_OPTIONS.find((m) => m.id === activeSession.mode) || MODE_OPTIONS[0];

  return (
    <aside className="w-full lg:w-[420px] shrink-0 lg:h-full island-surface flex flex-col overflow-hidden">
      {/* Compact Top Bar: Left Click-to-Start, Right Login/Logged-in + New Session */}
      <div
        className="px-3 py-2 border-b space-y-2 shrink-0"
        style={{ backgroundColor: "var(--raised-paper)", borderColor: "var(--hairline)" }}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCliConnected((prev) => !prev)}
            title={cliConnected ? "点击关闭当前 DevEco Code 连接" : "点击自动连接当前工程下的 DevEco Code"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold min-w-0 truncate cursor-pointer"
            style={{
              backgroundColor: cliConnected ? "rgba(22,163,74,0.12)" : "var(--segment-track)",
              borderColor: cliConnected ? "rgba(22,163,74,0.28)" : "var(--hairline)",
              color: cliConnected ? "var(--success)" : "var(--ink)",
            }}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: cliConnected ? "var(--success)" : "var(--ink-faint)",
              }}
            />
            <span className="truncate">
              {cliConnected ? "已连接 · 点击关闭" : "未连接 · 点击启动"}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setHuaweiLoggedIn((prev) => !prev)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer border"
              style={{
                backgroundColor: huaweiLoggedIn ? "rgba(22,163,74,0.12)" : "rgba(217,119,6,0.12)",
                borderColor: huaweiLoggedIn ? "rgba(22,163,74,0.25)" : "rgba(217,119,6,0.28)",
                color: huaweiLoggedIn ? "var(--success)" : "var(--warning)",
              }}
            >
              {huaweiLoggedIn ? "已登录" : "登录"}
            </button>

            <button
              type="button"
              onClick={onCreateSession}
              title="新建多会话窗口"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink)",
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              新会话
            </button>
          </div>
        </div>

        {/* Multi-Session + Chat/Todo Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto min-w-0 flex-1">
            {sessions.map((sess) => {
              const active = sess.id === activeSession.id;
              return (
                <div
                  key={sess.id}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11.5px] whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: active ? "var(--selection-wash)" : "var(--segment-track)",
                    color: active ? "var(--workbench-blue)" : "var(--ink-secondary)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(sess.id)}
                    className="font-medium max-w-[96px] truncate cursor-pointer"
                    title={sess.title}
                  >
                    {sess.title}
                  </button>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onCloseSession(sess.id)}
                      aria-label={`关闭会话 ${sess.title}`}
                      className="opacity-60 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg shrink-0"
            style={{ backgroundColor: "var(--segment-track)" }}
          >
            <button
              type="button"
              onClick={() => setAgentSubView("chat")}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: agentSubView === "chat" ? "var(--island-bg)" : "transparent",
                color: agentSubView === "chat" ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              <MessageSquare className="w-3 h-3" />
              对话
            </button>
            <button
              type="button"
              onClick={() => setAgentSubView("todos")}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md whitespace-nowrap tabular-nums cursor-pointer"
              style={{
                backgroundColor: agentSubView === "todos" ? "var(--island-bg)" : "transparent",
                color: agentSubView === "todos" ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              <ListTodo className="w-3 h-3" />
              Todo ({completedTodos}/{todos.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Chat Stream or Todo Board */}
      {agentSubView === "todos" ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[14px] font-semibold" style={{ color: "var(--ink)" }}>
              当前会话 Todo 任务清单
            </div>
            <span className="text-[12px] tabular-nums" style={{ color: "var(--ink-muted)" }}>
              已完成 {completedTodos} / {todos.length} 项
            </span>
          </div>

          {todos.length === 0 ? (
            <div
              className="p-5 rounded-xl border text-center space-y-2"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--hairline)",
              }}
            >
              <div className="text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                暂无 Todo 任务记录
              </div>
              <p className="text-[12px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                在对话中发起重构、架构规划或构建任务时，DevEco Code 智能体会自动调用 Todo 工具拆解步骤并实时同步到此面板。
              </p>
              <button
                type="button"
                onClick={() => {
                  setAgentSubView("chat");
                  onSendMessage(STARTER_PROMPTS[0].prompt);
                }}
                className="mt-1 px-3.5 py-1.5 text-[12px] font-medium text-white rounded-lg cursor-pointer"
                style={{ backgroundColor: "var(--workbench-blue)" }}
              >
                让智能体生成 Todo 并执行
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {todos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleTodoItem(item.id)}
                  className="w-full text-left p-3 rounded-xl border flex items-start gap-2.5 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: "var(--raised-paper)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  {item.status === "completed" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
                  ) : item.status === "in_progress" ? (
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--workbench-blue)" }} />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--ink-faint)" }} />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[13px] font-medium leading-snug"
                      style={{
                        color: item.status === "completed" ? "var(--ink-muted)" : "var(--ink)",
                        textDecoration: item.status === "completed" ? "line-through" : "none",
                      }}
                    >
                      {item.content}
                    </div>
                    <div className="text-[11px] mt-1" style={{ color: "var(--ink-muted)" }}>
                      {item.status === "completed" ? "已完成" : item.status === "in_progress" ? "进行中" : "待执行"}
                      {item.priority ? ` · 优先级 ${item.priority === "high" ? "高" : item.priority === "low" ? "低" : "中"}` : ""}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <div className="text-[14px] font-semibold" style={{ color: "var(--ink)" }}>
                  DevEco Code 中文智能体 · 多会话工作台
                </div>
                <p className="text-[12px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  继承 openharmony-sig/deveco-code 的构建/规划/目标模式与 Todo 拆解机制。Web 预览由服务端 Gemini 驱动与静态 ArkTS 校验执行；导出插件安装至桌面 OpenIDEA 后直连本地 DevEco CLI。
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                  一键测试智能体与 Todo 拆解
                </div>
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onChangeMode(item.mode);
                      onSendMessage(item.prompt);
                    }}
                    className="w-full text-left p-3 rounded-xl border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: "var(--raised-paper)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <div className="text-[12px] font-semibold" style={{ color: "var(--ink)" }}>
                      {item.label}
                    </div>
                    <div className="text-[11px] mt-0.5 line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                      {item.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  <span
                    className="font-semibold"
                    style={{ color: msg.role === "user" ? "var(--ink)" : "var(--workbench-blue)" }}
                  >
                    {msg.role === "user" ? "开发者" : "DevEco Code"}
                  </span>
                  <span className="tabular-nums">
                    {msg.mode === "build" ? "构建" : msg.mode === "plan" ? "规划" : "目标"} · {msg.timestamp}
                  </span>
                </div>

                <div
                  className="p-3.5 rounded-2xl border text-[13px] leading-relaxed whitespace-pre-wrap break-words"
                  style={{
                    backgroundColor: msg.role === "user" ? "var(--raised-paper)" : "var(--island-bg)",
                    borderColor: msg.error ? "var(--danger)" : "var(--hairline)",
                    color: msg.error ? "var(--danger)" : "var(--ink)",
                  }}
                >
                  {msg.error || msg.content}

                  {msg.todosSnapshot && msg.todosSnapshot.length > 0 && (
                    <TodoSnapshotCard todos={msg.todosSnapshot} />
                  )}

                  {msg.toolTrace && msg.toolTrace.length > 0 && <ToolTraceBlock trace={msg.toolTrace} />}

                  {msg.modifiedFiles && msg.modifiedFiles.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t flex flex-wrap gap-1.5" style={{ borderColor: "var(--hairline)" }}>
                      {msg.modifiedFiles.map((filePath) => (
                        <button
                          key={filePath}
                          type="button"
                          onClick={() => onJumpToFile(filePath)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: "var(--selection-wash)",
                            color: "var(--workbench-blue)",
                          }}
                        >
                          <FileDiff className="w-3 h-3" />
                          打开 {filePath.split("/").pop()}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div
              className="p-3 rounded-2xl border flex items-center gap-2 text-[12px]"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: "var(--workbench-blue)" }} />
              <span>正在执行 Todo 拆解与鸿蒙工具链调用...</span>
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="mt-auto p-3 border-t space-y-2 shrink-0"
        style={{
          backgroundColor: "var(--raised-paper)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={onToggleIncludeActiveFile}
            className="px-2.5 py-1 rounded-lg whitespace-nowrap truncate max-w-[240px] cursor-pointer font-medium"
            style={{
              backgroundColor: includeActiveFile ? "var(--selection-wash)" : "var(--segment-track)",
              color: includeActiveFile ? "var(--workbench-blue)" : "var(--ink-secondary)",
            }}
          >
            {includeActiveFile ? `已附带：${activeFile.split("/").pop()}` : "+ 附带当前文件"}
          </button>
          <span className="tabular-nums" style={{ color: "var(--ink-muted)" }}>
            会话 {sessions.findIndex((s) => s.id === activeSession.id) + 1}/{sessions.length}
          </span>
        </div>

        <div
          className="rounded-xl border p-2.5 flex flex-col gap-2"
          style={{
            backgroundColor: "var(--island-bg)",
            borderColor: "var(--control-edge)",
          }}
        >
          <textarea
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (input.trim() && !isLoading) {
                  onSendMessage(input.trim());
                  setInput("");
                  setAgentSubView("chat");
                }
              }
            }}
            placeholder="输入鸿蒙开发指令，智能体会自动拆解 Todo 并调用工具链..."
            className="w-full bg-transparent outline-none resize-none text-[13px] leading-relaxed"
            style={{ color: "var(--ink)" }}
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={activeSession.mode}
              onChange={(e) => onChangeMode(e.target.value as AgentMode)}
              title={activeModeInfo.hint}
              aria-label="切换智能体模式"
              className="px-2 py-1 rounded-lg text-[11px] font-medium outline-none cursor-pointer border shrink-0"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--hairline)",
                color: "var(--ink)",
              }}
            >
              {MODE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 min-w-0">
              <select
                value={activeSession.modelId}
                onChange={(e) => onChangeModel(e.target.value as AgentModelId)}
                aria-label="切换推理模型"
                className="max-w-[165px] min-w-0 px-2 py-1 rounded-lg text-[11px] font-medium outline-none cursor-pointer border truncate"
                style={{
                  backgroundColor: "var(--raised-paper)",
                  borderColor: "var(--hairline)",
                  color: "var(--ink)",
                }}
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: "var(--workbench-blue)" }}
              >
                <Send className="w-3.5 h-3.5" />
                发送
              </button>
            </div>
          </div>
        </div>
      </form>
    </aside>
  );
};
