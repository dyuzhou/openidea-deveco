import React, { useMemo, useState } from "react";
import { AlertCircle, Check, Command, Copy, GitCompare, Info, Play, RotateCcw, ShieldCheck, Terminal, X } from "lucide-react";
import { BottomTab, DiagnosticItem, ThemePreference } from "../types/ide";

interface CodeEditorIslandProps {
  openTabs: string[];
  activeFile: string;
  files: Record<string, string>;
  originalFiles: Record<string, string>;
  modifiedFiles: Set<string>;
  diagnostics: DiagnosticItem[];
  hvigorLogs: string[];
  hdcLogs: string[];
  activeBottomTab: BottomTab;
  themePreference: ThemePreference;
  resolvedDark: boolean;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string) => void;
  onChangeCode: (path: string, value: string) => void;
  onResetFile: (path: string) => void;
  onRunArkTsCheck: () => void;
  onSelectBottomTab: (tab: BottomTab) => void;
  onRunHdcCommand: (cmd: string) => void;
  onOpenCommandPalette: () => void;
}

const THEME_OPTIONS: Array<{ id: ThemePreference; label: string }> = [
  { id: "auto", label: "自动" },
  { id: "light", label: "浅色" },
  { id: "dark", label: "深色" },
];

interface DiffRow {
  type: "same" | "add" | "remove";
  text: string;
  lineNum: number;
}

function computeLineDiff(beforeText: string, afterText: string): DiffRow[] {
  const beforeLines = beforeText.split("\n");
  const afterLines = afterText.split("\n");
  const rows: DiffRow[] = [];
  const maxLen = Math.max(beforeLines.length, afterLines.length);

  let i = 0;
  let j = 0;
  while (i < beforeLines.length || j < afterLines.length) {
    const b = beforeLines[i];
    const a = afterLines[j];
    if (b === a && b !== undefined) {
      rows.push({ type: "same", text: a, lineNum: j + 1 });
      i += 1;
      j += 1;
    } else if (b !== undefined && !afterLines.slice(j, j + 4).includes(b)) {
      rows.push({ type: "remove", text: b, lineNum: i + 1 });
      i += 1;
    } else if (a !== undefined) {
      rows.push({ type: "add", text: a, lineNum: j + 1 });
      j += 1;
    } else if (rows.length > maxLen * 2) {
      break;
    }
  }
  return rows;
}

export const CodeEditorIsland: React.FC<CodeEditorIslandProps> = ({
  openTabs,
  activeFile,
  files,
  originalFiles,
  modifiedFiles,
  diagnostics,
  hvigorLogs,
  hdcLogs,
  activeBottomTab,
  themePreference,
  resolvedDark,
  onChangeThemePreference,
  onSelectTab,
  onCloseTab,
  onChangeCode,
  onResetFile,
  onRunArkTsCheck,
  onSelectBottomTab,
  onRunHdcCommand,
  onOpenCommandPalette,
}) => {
  const [copied, setCopied] = useState(false);
  const [hdcInput, setHdcInput] = useState("list targets");
  const [viewMode, setViewMode] = useState<"edit" | "diff">("edit");

  const code = files[activeFile] ?? "";
  const isDirty = modifiedFiles.has(activeFile);
  const lines = code.split("\n");
  const fileErrors = diagnostics.filter((d) => d.file === activeFile);
  const errorCount = diagnostics.filter((d) => d.severity === "error").length;

  const diffRows = useMemo(() => {
    if (!isDirty || viewMode !== "diff") return [];
    return computeLineDiff(originalFiles[activeFile] ?? "", code);
  }, [isDirty, viewMode, originalFiles, activeFile, code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleHdcSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hdcInput.trim()) return;
    onRunHdcCommand(hdcInput.trim());
  };

  return (
    <section className="flex-1 min-w-0 flex flex-col gap-3">
      {/* Main Code Editor Island */}
      <div className="flex-1 min-h-0 island-surface flex flex-col overflow-hidden">
        {/* Open File Tabs + Editor Actions */}
        <div
          className="px-3 py-2 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div className="flex items-center gap-1 overflow-x-auto">
            {openTabs.map((tabPath) => {
              const name = tabPath.split("/").pop() || tabPath;
              const active = tabPath === activeFile;
              const dirty = modifiedFiles.has(tabPath);
              return (
                <div
                  key={tabPath}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-[12px] whitespace-nowrap shrink-0 transition-colors duration-150"
                  style={{
                    backgroundColor: active ? "var(--selection-wash)" : "transparent",
                    color: active ? "var(--workbench-blue)" : "var(--ink-secondary)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTab(tabPath)}
                    className="cursor-pointer font-medium"
                  >
                    {name}
                    {dirty ? " *" : ""}
                  </button>
                  {openTabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onCloseTab(tabPath)}
                      aria-label={`关闭 ${name}`}
                      className="opacity-60 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="打开全局命令面板 (⌘K / Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink-secondary)",
              }}
            >
              <Command className="w-3 h-3" />
              ⌘K
            </button>

            <div
              className="flex items-center gap-0.5 p-0.5 rounded-lg"
              style={{ backgroundColor: "var(--segment-track)" }}
              title={`外观主题（当前实际：${resolvedDark ? "深色" : "浅色"}）`}
            >
              {THEME_OPTIONS.map((opt) => {
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeThemePreference(opt.id)}
                    className="px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--island-bg)" : "transparent",
                      color: active ? "var(--ink)" : "var(--ink-muted)",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {isDirty && (
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === "edit" ? "diff" : "edit"))}
                className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: viewMode === "diff" ? "var(--selection-wash)" : "var(--segment-track)",
                  color: viewMode === "diff" ? "var(--workbench-blue)" : "var(--ink)",
                }}
              >
                <GitCompare className="w-3.5 h-3.5" />
                {viewMode === "diff" ? "返回编辑" : "对比变更"}
              </button>
            )}

            <button
              type="button"
              onClick={onRunArkTsCheck}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink)",
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--workbench-blue)" }} />
              ArkTS 检查
            </button>

            <button
              type="button"
              onClick={handleCopy}
              title="复制当前文件"
              className="p-1.5 rounded-lg cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink-secondary)",
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" style={{ color: "var(--success)" }} /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {isDirty && (
              <button
                type="button"
                onClick={() => {
                  setViewMode("edit");
                  onResetFile(activeFile);
                }}
                title="还原为初始版本"
                className="p-1.5 rounded-lg cursor-pointer"
                style={{
                  backgroundColor: "var(--segment-track)",
                  color: "var(--ink-secondary)",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* File Breadcrumb & Line Meta */}
        <div
          className="px-4 py-1.5 border-b flex items-center justify-between text-[12px] shrink-0"
          style={{
            backgroundColor: "var(--raised-paper)",
            borderColor: "var(--hairline)",
            color: "var(--ink-muted)",
          }}
        >
          <span className="truncate font-mono-code">{activeFile}</span>
          <span className="tabular-nums shrink-0 ml-3">
            {lines.length} 行 · {fileErrors.length} 条诊断
          </span>
        </div>

        {/* Editable Line-Numbered Code Surface or Diff Surface */}
        {isDirty && viewMode === "diff" ? (
          <div className="flex-1 min-h-0 overflow-auto p-3 font-mono-code text-[12px] leading-[22px] space-y-0.5">
            {diffRows.map((row, idx) => (
              <div
                key={idx}
                className="px-2.5 rounded flex items-start gap-3 whitespace-pre-wrap"
                style={{
                  backgroundColor:
                    row.type === "add"
                      ? "rgba(4, 120, 87, 0.12)"
                      : row.type === "remove"
                        ? "rgba(217, 45, 32, 0.12)"
                        : "transparent",
                  color:
                    row.type === "add"
                      ? "var(--success)"
                      : row.type === "remove"
                        ? "var(--danger)"
                        : "var(--ink-secondary)",
                }}
              >
                <span className="w-6 shrink-0 text-right tabular-nums opacity-60">{row.lineNum}</span>
                <span className="w-3 shrink-0 font-semibold">
                  {row.type === "add" ? "+" : row.type === "remove" ? "-" : " "}
                </span>
                <span className="flex-1 break-all">{row.text || " "}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex overflow-auto font-mono-code text-[13px] leading-[22px]">
            <div
              className="py-3.5 px-3 text-right select-none shrink-0 border-r tabular-nums"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--hairline)",
                color: "var(--ink-faint)",
                minWidth: "48px",
              }}
            >
              {lines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => onChangeCode(activeFile, e.target.value)}
              spellCheck={false}
              className="flex-1 min-w-0 p-3.5 bg-transparent outline-none resize-none whitespace-pre overflow-x-auto"
              style={{
                color: "var(--ink)",
                minHeight: `${Math.max(lines.length * 22 + 28, 240)}px`,
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Tool Window Island */}
      <div className="h-[192px] shrink-0 island-surface flex flex-col overflow-hidden">
        <div
          className="px-3.5 py-2 border-b flex items-center justify-between gap-4 shrink-0"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div
            className="flex items-center gap-1 p-0.5 rounded-lg"
            style={{ backgroundColor: "var(--segment-track)" }}
          >
            <button
              type="button"
              onClick={() => onSelectBottomTab("hvigor")}
              className="px-3 py-1 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: activeBottomTab === "hvigor" ? "var(--island-bg)" : "transparent",
                color: activeBottomTab === "hvigor" ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              Hvigor 构建
            </button>
            <button
              type="button"
              onClick={() => onSelectBottomTab("hdc")}
              className="px-3 py-1 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: activeBottomTab === "hdc" ? "var(--island-bg)" : "transparent",
                color: activeBottomTab === "hdc" ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              HDC 终端
            </button>
            <button
              type="button"
              onClick={() => onSelectBottomTab("problems")}
              className="px-3 py-1 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              style={{
                backgroundColor: activeBottomTab === "problems" ? "var(--island-bg)" : "transparent",
                color: activeBottomTab === "problems" ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              ArkTS 诊断 ({diagnostics.length})
            </button>
          </div>

          {activeBottomTab === "problems" && (
            <span className="text-[12px] tabular-nums" style={{ color: errorCount > 0 ? "var(--danger)" : "var(--success)" }}>
              {errorCount > 0 ? `${errorCount} 个错误` : "静态检查通过"}
            </span>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 font-mono-code text-[12px] leading-[20px]">
          {activeBottomTab === "hvigor" && (
            <div className="space-y-1">
              {hvigorLogs.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color: line.includes("[ERROR]")
                      ? "var(--danger)"
                      : line.includes("BUILD SUCCESSFUL")
                        ? "var(--success)"
                        : "var(--ink-secondary)",
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          )}

          {activeBottomTab === "hdc" && (
            <div className="flex flex-col h-full justify-between gap-2">
              <div className="space-y-1 overflow-y-auto">
                {hdcLogs.map((line, i) => (
                  <div key={i} style={{ color: "var(--ink-secondary)" }}>
                    {line}
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleHdcSubmit}
                className="flex items-center gap-2 pt-2 border-t"
                style={{ borderColor: "var(--hairline)" }}
              >
                <Terminal className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--workbench-blue)" }} />
                <span style={{ color: "var(--ink-muted)" }}>hdc</span>
                <input
                  type="text"
                  value={hdcInput}
                  onChange={(e) => setHdcInput(e.target.value)}
                  placeholder="list targets / install / hilog -T ArkUI"
                  className="flex-1 bg-transparent outline-none text-[12px]"
                  style={{ color: "var(--ink)" }}
                />
                <button
                  type="submit"
                  className="flex items-center gap-1 px-3 py-1 text-[11px] font-medium text-white rounded-lg shrink-0 cursor-pointer"
                  style={{ backgroundColor: "var(--workbench-blue)" }}
                >
                  <Play className="w-3 h-3" />
                  执行
                </button>
              </form>
            </div>
          )}

          {activeBottomTab === "problems" && (
            <div className="space-y-2">
              {diagnostics.length === 0 ? (
                <div className="py-4 text-center" style={{ color: "var(--ink-muted)" }}>
                  当前所有 ArkTS 源文件均已通过严格模式静态检查。
                </div>
              ) : (
                diagnostics.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl border"
                    style={{
                      backgroundColor: "var(--raised-paper)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    {item.severity === "error" ? (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--danger)" }} />
                    ) : (
                      <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--workbench-blue)" }} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-medium" style={{ color: "var(--ink)" }}>
                        {item.message}
                      </div>
                      <div className="text-[11px] mt-0.5 tabular-nums" style={{ color: "var(--ink-muted)" }}>
                        {item.file}:{item.line}:{item.column} · {item.code}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
