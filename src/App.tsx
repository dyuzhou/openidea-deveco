import { useEffect, useMemo, useState } from "react";
import { CodeEditorIsland } from "./components/CodeEditorIsland";
import { CommandPalette, PaletteAction } from "./components/CommandPalette";
import { DevEcoAgentPanel } from "./components/DevEcoAgentPanel";
import { downloadPluginZip, PluginSourceView } from "./components/PluginSourceView";
import { PluginsView } from "./components/PluginsView";
import { ProjectTree } from "./components/ProjectTree";
import { ToolchainSettingsView } from "./components/ToolchainSettingsView";
import { TopBar } from "./components/TopBar";
import { INITIAL_WORKSPACE_FILES } from "./data/harmonyDemoProject";
import {
  AgentMode,
  AgentModelId,
  AgentSession,
  BottomTab,
  ChatMessage,
  DiagnosticItem,
  NavSection,
  ThemePreference,
  ToolchainConfig,
} from "./types/ide";

const STORAGE_KEYS = {
  FILES: "openidea_deveco_files_v1",
  THEME_PREF: "openidea_deveco_theme_pref_v2",
  TOOLCHAIN: "openidea_deveco_toolchain_v2",
  PLUGIN_ENABLED: "openidea_deveco_plugin_enabled",
  SESSIONS: "openidea_deveco_sessions_v1",
  ACTIVE_SESSION: "openidea_deveco_active_session_v1",
};

const DEFAULT_TOOLCHAIN: ToolchainConfig = {
  sdkApi: "API 15",
  devecoHome: "/Applications/DevEco-Studio.app/Contents",
  buildMode: "debug",
  targetDevice: "emulator-5554 (HarmonyOS NEXT 5.0)",
  activeSkills: ["ArkUI-V2状态管理", "ArkTS严格语法规范", "Stage模型生命周期"],
  mcpEnabled: true,
  upstreamProvider: "deepseek-coder",
};

function createDefaultSession(index = 1): AgentSession {
  return {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: index === 1 ? "主工作流会话" : `会话 ${index}`,
    mode: "build",
    modelId: "gemini-4-hydrogen-high",
    createdAt: new Date().toISOString(),
    messages: [],
    todos: [],
  };
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>("workbench");
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME_PREF);
      if (saved === "light" || saved === "dark" || saved === "auto") return saved;
    } catch {
      // ignore
    }
    return "auto";
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const resolvedDark = themePreference === "auto" ? systemPrefersDark : themePreference === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME_PREF, themePreference);
    } catch {
      // ignore
    }
  }, [resolvedDark, themePreference]);

  // Global Cmd+K / Ctrl+K shortcut for OpenIDEA Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const [pluginEnabled, setPluginEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLUGIN_ENABLED);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  const [files, setFiles] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FILES);
      if (saved) return { ...INITIAL_WORKSPACE_FILES, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return { ...INITIAL_WORKSPACE_FILES };
  });

  const [toolchain, setToolchain] = useState<ToolchainConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOOLCHAIN);
      if (saved) return { ...DEFAULT_TOOLCHAIN, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_TOOLCHAIN;
  });

  const [sessions, setSessions] = useState<AgentSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [createDefaultSession(1)];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return "";
  });

  const currentSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0],
    [sessions, activeSessionId]
  );

  useEffect(() => {
    if (currentSession && currentSession.id !== activeSessionId) {
      setActiveSessionId(currentSession.id);
    }
  }, [currentSession, activeSessionId]);

  const [openTabs, setOpenTabs] = useState<string[]>([
    "entry/src/main/ets/pages/Index.ets",
    ".openidea/plugins/deveco-code/plugin.toml",
  ]);
  const [activeFile, setActiveFile] = useState<string>("entry/src/main/ets/pages/Index.ets");
  const [activeBottomTab, setActiveBottomTab] = useState<BottomTab>("hvigor");

  const [diagnostics, setDiagnostics] = useState<DiagnosticItem[]>([]);
  const [hvigorLogs, setHvigorLogs] = useState<string[]>([
    "[OpenIDEA] 已加载插件：DevEco Code 鸿蒙智能体 (dyuzhou.deveco-code · zh-CN)",
    "[Hvigor] 点击右上角「运行构建」或按 ⌘K 唤起命令面板执行验证。",
  ]);
  const [hdcLogs, setHdcLogs] = useState<string[]>([
    "[HDC] 已连接本地调试桥接器：127.0.0.1:5555 (emulator-5554)",
  ]);
  const [isBuilding, setIsBuilding] = useState(false);
  const [loadingSessionIds, setLoadingSessionIds] = useState<Set<string>>(() => new Set());
  const [includeActiveFile, setIncludeActiveFile] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
    } catch {
      // ignore
    }
  }, [files]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TOOLCHAIN, JSON.stringify(toolchain));
    } catch {
      // ignore
    }
  }, [toolchain]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLUGIN_ENABLED, String(pluginEnabled));
    } catch {
      // ignore
    }
  }, [pluginEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
      if (currentSession) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, currentSession.id);
      }
    } catch {
      // ignore
    }
  }, [sessions, currentSession]);

  const modifiedFiles = useMemo(() => {
    const dirty = new Set<string>();
    for (const [filePath, content] of Object.entries(files)) {
      if (INITIAL_WORKSPACE_FILES[filePath] !== content) {
        dirty.add(filePath);
      }
    }
    return dirty;
  }, [files]);

  const openFileInEditor = (filePath: string) => {
    setActiveFile(filePath);
    setOpenTabs((prev) => (prev.includes(filePath) ? prev : [...prev, filePath]));
  };

  const handleCloseTab = (filePath: string) => {
    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== filePath);
      if (activeFile === filePath && next.length > 0) {
        setActiveFile(next[next.length - 1]);
      }
      return next;
    });
  };

  const handleCreateFile = (filePath: string) => {
    const compName =
      filePath
        .split("/")
        .pop()
        ?.replace(/\.ets$/, "") || "CustomPage";
    const template = `import { hilog } from '@kit.PerformanceAnalysisKit';

@ComponentV2
export struct ${compName} {
  @Local title: string = '${compName}';

  aboutToAppear(): void {
    hilog.info(0x0000, 'OpenIDEA', '%{public}s', '${compName} 加载完成');
  }

  build() {
    Column() {
      Text(this.title)
        .fontSize(18)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .padding(16)
  }
}
`;
    setFiles((prev) => ({ ...prev, [filePath]: template }));
    openFileInEditor(filePath);
  };

  const handleResetFile = (filePath: string) => {
    if (INITIAL_WORKSPACE_FILES[filePath] !== undefined) {
      setFiles((prev) => ({ ...prev, [filePath]: INITIAL_WORKSPACE_FILES[filePath] }));
    }
  };

  const updateSession = (sessionId: string, updater: (prev: AgentSession) => AgentSession) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updater(s) : s)));
  };

  const handleCreateSession = () => {
    const next = createDefaultSession(sessions.length + 1);
    setSessions((prev) => [...prev, next]);
    setActiveSessionId(next.id);
  };

  const handleCloseSession = (id: string) => {
    if (sessions.length <= 1) return;
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (currentSession.id === id && next.length > 0) {
        setActiveSessionId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const handleToggleTodoItem = (todoId: string) => {
    updateSession(currentSession.id, (sess) => ({
      ...sess,
      todos: sess.todos.map((t) =>
        t.id === todoId
          ? {
              ...t,
              status: t.status === "completed" ? "pending" : "completed",
            }
          : t
      ),
    }));
  };

  const runToolchainAction = async (
    action: "arkts_check" | "hvigor_build" | "hdc_command",
    command?: string
  ) => {
    if (action === "hvigor_build") setIsBuilding(true);
    try {
      const res = await fetch("/api/toolchain/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, files, toolchain, command }),
      });
      const data = await res.json();
      if (action === "arkts_check") {
        setDiagnostics(data.diagnostics || []);
        setActiveBottomTab("problems");
      } else if (action === "hvigor_build") {
        setDiagnostics(data.diagnostics || []);
        setHvigorLogs(data.logs || []);
        setActiveBottomTab("hvigor");
      } else if (action === "hdc_command") {
        setHdcLogs((prev) => [...prev, ...(data.logs || [])]);
        setActiveBottomTab("hdc");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setHvigorLogs((prev) => [...prev, `[ERROR] 工具链请求失败: ${msg}`]);
    } finally {
      if (action === "hvigor_build") setIsBuilding(false);
    }
  };

  const handleSendMessage = async (prompt: string) => {
    const targetSession = currentSession;
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: prompt,
      mode: targetSession.mode,
      modelId: targetSession.modelId,
      timestamp,
    };

    const autoTitle =
      targetSession.messages.length === 0
        ? prompt.replace(/\s+/g, " ").slice(0, 12) + (prompt.length > 12 ? "…" : "")
        : targetSession.title;

    updateSession(targetSession.id, (sess) => ({
      ...sess,
      title: autoTitle,
      messages: [...sess.messages, userMsg],
    }));

    setLoadingSessionIds((prev) => new Set(prev).add(targetSession.id));

    try {
      const enrichedPrompt = includeActiveFile ? `[当前焦点文件: ${activeFile}]\n${prompt}` : prompt;

      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: enrichedPrompt,
          mode: targetSession.mode,
          modelId: targetSession.modelId,
          activeFile,
          files,
          toolchain,
          currentTodos: targetSession.todos,
          history: targetSession.messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        updateSession(targetSession.id, (sess) => ({
          ...sess,
          messages: [
            ...sess.messages,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              content: "",
              error: data.error || "DevEco Code 智能体调用返回异常，请稍后重试。",
              mode: targetSession.mode,
              modelId: targetSession.modelId,
              timestamp,
            },
          ],
        }));
        return;
      }

      const modifiedList = Object.keys(data.updatedFiles || {});
      if (modifiedList.length > 0) {
        setFiles((prev) => ({ ...prev, ...data.updatedFiles }));
        openFileInEditor(modifiedList[0]);
      }

      if (Array.isArray(data.diagnostics) && data.diagnostics.length > 0) {
        setDiagnostics(data.diagnostics);
      }
      if (Array.isArray(data.terminalLogs) && data.terminalLogs.length > 0) {
        setHvigorLogs((prev) => [...prev, ...data.terminalLogs]);
      }

      const nextTodos = Array.isArray(data.todos) ? data.todos : targetSession.todos;

      updateSession(targetSession.id, (sess) => ({
        ...sess,
        todos: nextTodos,
        messages: [
          ...sess.messages,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            mode: targetSession.mode,
            modelId: targetSession.modelId,
            timestamp,
            toolTrace: data.toolTrace || [],
            modifiedFiles: modifiedList,
            todosSnapshot: nextTodos.length > 0 ? nextTodos : undefined,
          },
        ],
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      updateSession(targetSession.id, (sess) => ({
        ...sess,
        messages: [
          ...sess.messages,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: "",
            error: `无法连接到服务端 DevEco Code 接口：${msg}`,
            mode: targetSession.mode,
            modelId: targetSession.modelId,
            timestamp,
          },
        ],
      }));
    } finally {
      setLoadingSessionIds((prev) => {
        const next = new Set(prev);
        next.delete(targetSession.id);
        return next;
      });
    }
  };

  const handleTopPrimaryAction = () => {
    if (activeNav === "source") {
      void downloadPluginZip(toolchain, "disk");
      return;
    }
    if (activeNav !== "workbench") {
      setActiveNav("workbench");
    }
    void runToolchainAction("hvigor_build");
  };

  const paletteActions: PaletteAction[] = useMemo(() => {
    const cmdActions: PaletteAction[] = [
      {
        id: "cmd-hvigor",
        title: "DevEco: 运行 Hvigor 构建 (assembleHap)",
        subtitle: "执行鸿蒙工程编译校验并输出构建日志",
        category: "命令",
        onExecute: () => {
          setActiveNav("workbench");
          void runToolchainAction("hvigor_build");
        },
      },
      {
        id: "cmd-arkts",
        title: "DevEco: 执行 ArkTS 严格语法检查",
        subtitle: "扫描 .ets 文件的 V1/V2 装饰器与严格类型规范",
        category: "命令",
        onExecute: () => {
          setActiveNav("workbench");
          void runToolchainAction("arkts_check");
        },
      },
      {
        id: "cmd-new-session",
        title: "DevEco: 新建智能体多会话窗口",
        subtitle: "开启独立的上下文、模型选择与 Todo 任务列表",
        category: "命令",
        onExecute: () => {
          setActiveNav("workbench");
          handleCreateSession();
        },
      },
      {
        id: "cmd-download-zip",
        title: "下载免编译即装插件包 (openidea-deveco-disk-install.zip)",
        subtitle: "可在 OpenIDEA 中通过 Install Plugin from Disk 直接导入安装",
        category: "命令",
        onExecute: () => void downloadPluginZip(toolchain, "disk"),
      },
      {
        id: "cmd-theme-auto",
        title: "外观主题：跟随系统自动切换黑白",
        subtitle: "根据操作系统背景亮度自动切换浅色/深色主题",
        category: "命令",
        onExecute: () => setThemePreference("auto"),
      },
      {
        id: "cmd-plugins",
        title: "设置 › 插件市场 (DevEco Code)",
        subtitle: "查看 WASI 沙箱权限与英文到简体中文汉化对照表",
        category: "命令",
        onExecute: () => setActiveNav("plugins"),
      },
    ];

    const fileActions: PaletteAction[] = Object.keys(files).map((filePath) => ({
      id: `file-${filePath}`,
      title: filePath.split("/").pop() || filePath,
      subtitle: filePath,
      category: "文件",
      onExecute: () => {
        setActiveNav("workbench");
        openFileInEditor(filePath);
      },
    }));

    return [...cmdActions, ...fileActions];
  }, [files, toolchain, sessions.length]);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: "var(--frame-grey)",
        color: "var(--ink)",
      }}
    >
      <TopBar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onPrimaryAction={handleTopPrimaryAction}
        isBuilding={isBuilding}
      />

      <CommandPalette
        isOpen={paletteOpen}
        actions={paletteActions}
        onClose={() => setPaletteOpen(false)}
      />

      {activeNav === "workbench" && (
        <main className="flex-1 min-h-0 p-3 flex flex-col lg:flex-row gap-3 lg:h-[calc(100vh-52px)] overflow-y-auto lg:overflow-hidden">
          <ProjectTree
            files={files}
            activeFile={activeFile}
            modifiedFiles={modifiedFiles}
            onSelectFile={openFileInEditor}
            onCreateFile={handleCreateFile}
          />

          <CodeEditorIsland
            openTabs={openTabs}
            activeFile={activeFile}
            files={files}
            originalFiles={INITIAL_WORKSPACE_FILES}
            modifiedFiles={modifiedFiles}
            diagnostics={diagnostics}
            hvigorLogs={hvigorLogs}
            hdcLogs={hdcLogs}
            activeBottomTab={activeBottomTab}
            themePreference={themePreference}
            resolvedDark={resolvedDark}
            onChangeThemePreference={setThemePreference}
            onSelectTab={setActiveFile}
            onCloseTab={handleCloseTab}
            onChangeCode={(filePath, value) => setFiles((prev) => ({ ...prev, [filePath]: value }))}
            onResetFile={handleResetFile}
            onRunArkTsCheck={() => void runToolchainAction("arkts_check")}
            onSelectBottomTab={setActiveBottomTab}
            onRunHdcCommand={(cmd) => void runToolchainAction("hdc_command", cmd)}
            onOpenCommandPalette={() => setPaletteOpen(true)}
          />

          <DevEcoAgentPanel
            pluginEnabled={pluginEnabled}
            onEnablePlugin={() => setPluginEnabled(true)}
            sessions={sessions}
            activeSessionId={currentSession.id}
            onSelectSession={setActiveSessionId}
            onCreateSession={handleCreateSession}
            onCloseSession={handleCloseSession}
            onChangeMode={(mode: AgentMode) =>
              updateSession(currentSession.id, (s) => ({ ...s, mode }))
            }
            onChangeModel={(modelId: AgentModelId) =>
              updateSession(currentSession.id, (s) => ({ ...s, modelId }))
            }
            onToggleTodoItem={handleToggleTodoItem}
            activeFile={activeFile}
            isLoading={loadingSessionIds.has(currentSession.id)}
            includeActiveFile={includeActiveFile}
            onToggleIncludeActiveFile={() => setIncludeActiveFile((v) => !v)}
            onSendMessage={(prompt) => void handleSendMessage(prompt)}
            onJumpToFile={openFileInEditor}
          />
        </main>
      )}

      {activeNav === "plugins" && (
        <main className="flex-1 overflow-y-auto">
          <PluginsView
            pluginEnabled={pluginEnabled}
            onTogglePlugin={() => setPluginEnabled((v) => !v)}
            onOpenWorkbench={() => setActiveNav("workbench")}
            onOpenSource={() => setActiveNav("source")}
          />
        </main>
      )}

      {activeNav === "source" && (
        <main className="flex-1 overflow-y-auto">
          <PluginSourceView toolchain={toolchain} />
        </main>
      )}

      {activeNav === "toolchain" && (
        <main className="flex-1 overflow-y-auto">
          <ToolchainSettingsView
            config={toolchain}
            themePreference={themePreference}
            resolvedDark={resolvedDark}
            onChangeThemePreference={setThemePreference}
            onChangeConfig={setToolchain}
            onApplyAndTest={() => {
              setActiveNav("workbench");
              void runToolchainAction("hvigor_build");
            }}
          />
        </main>
      )}
    </div>
  );
}
