import React, { useEffect, useMemo, useState } from "react";
import { FileCode2, Search, Terminal } from "lucide-react";

export interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  category: "命令" | "文件";
  onExecute: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  actions: PaletteAction[];
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, actions, onClose }) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 10);
    return actions
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [actions, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onExecute();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
      style={{ backgroundColor: "rgba(10, 12, 16, 0.42)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[580px] island-surface overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="px-4 py-3.5 border-b flex items-center gap-3" style={{ borderColor: "var(--hairline)" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "var(--workbench-blue)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索工程文件、DevEco 命令、切换主题或新建会话..."
            autoFocus
            className="flex-1 bg-transparent outline-none text-[14px]"
            style={{ color: "var(--ink)" }}
          />
          <span className="text-[11px] font-mono-code" style={{ color: "var(--ink-faint)" }}>
            ESC
          </span>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[13px]" style={{ color: "var(--ink-muted)" }}>
              没有匹配的命令或文件
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    item.onExecute();
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected ? "var(--selection-wash)" : "transparent",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.category === "文件" ? (
                      <FileCode2 className="w-4 h-4 shrink-0" style={{ color: "var(--workbench-blue)" }} />
                    ) : (
                      <Terminal className="w-4 h-4 shrink-0" style={{ color: "var(--workbench-blue)" }} />
                    )}
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium truncate" style={{ color: "var(--ink)" }}>
                        {item.title}
                      </div>
                      <div className="text-[11px] truncate" style={{ color: "var(--ink-muted)" }}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
