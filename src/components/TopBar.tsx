import React from "react";
import { NavSection } from "../types/ide";

interface TopBarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onPrimaryAction: () => void;
  isBuilding: boolean;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: "workbench", label: "工作区" },
  { id: "plugins", label: "插件市场" },
  { id: "source", label: "插件源码" },
  { id: "toolchain", label: "工具链配置" },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeNav,
  onSelectNav,
  onPrimaryAction,
  isBuilding,
}) => {
  const ctaLabel =
    activeNav === "source"
      ? "下载插件包"
      : isBuilding
        ? "正在构建..."
        : "运行构建";

  return (
    <header
      className="glass-bar sticky top-0 z-20 h-13 px-6 flex items-center justify-between gap-8 border-b shrink-0"
      style={{ borderColor: "var(--hairline)" }}
    >
      {/* Zone 1: Single-element brand wordmark */}
      <button
        type="button"
        onClick={() => onSelectNav("workbench")}
        className="text-[16px] font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ color: "var(--ink)", outlineColor: "var(--workbench-blue)" }}
      >
        OpenIDEA
      </button>

      {/* Zone 2: 4 concise single-line text nav links */}
      <nav className="flex items-center gap-7 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className="relative py-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
              style={{
                color: isActive ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              {item.label}
              {isActive && (
                <span
                  className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full"
                  style={{ backgroundColor: "var(--workbench-blue)" }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary CTA button */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onPrimaryAction}
          disabled={isBuilding && activeNav !== "source"}
          className="px-4 py-1.5 text-[13px] font-medium text-white rounded-lg whitespace-nowrap shrink-0 transition-opacity duration-150 cursor-pointer hover:opacity-90 disabled:opacity-55"
          style={{ backgroundColor: "var(--workbench-blue)" }}
        >
          {ctaLabel}
        </button>
      </div>
    </header>
  );
};
