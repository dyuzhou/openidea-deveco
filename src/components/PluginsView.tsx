import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { LOCALIZATION_ENTRIES, PLUGIN_CAPABILITIES } from "../data/devecoPluginPackage";

interface PluginsViewProps {
  pluginEnabled: boolean;
  onTogglePlugin: () => void;
  onOpenWorkbench: () => void;
  onOpenSource: () => void;
}

export const PluginsView: React.FC<PluginsViewProps> = ({
  pluginEnabled,
  onTogglePlugin,
  onOpenWorkbench,
  onOpenSource,
}) => {
  const [query, setQuery] = useState("");

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCALIZATION_ENTRIES;
    return LOCALIZATION_ENTRIES.filter(
      (item) =>
        item.key.toLowerCase().includes(q) ||
        item.originalEn.toLowerCase().includes(q) ||
        item.translatedZh.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="max-w-[1200px] mx-auto w-full p-6 space-y-5">
      {/* Main Plugin Summary Island */}
      <div className="island-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
              设置 / 插件市场 / dyuzhou.deveco-code · OpenIDEA API ^1.20
            </div>
            <h1 className="text-[22px] font-bold tracking-tight" style={{ color: "var(--ink)" }}>
              DevEco Code 鸿蒙智能体插件
            </h1>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              基于 openharmony-sig/deveco-code 封装为 OpenIDEA 沙箱 WebAssembly 组件（wasm32-wasip2），支持多会话、Todo 任务拆解、模型切换与全简体中文汉化。桌面端安装导出包后直连本地 DevEco CLI，Web 预览由服务端 Gemini 工具链驱动演示。
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSource}
              className="px-3.5 py-2 text-[13px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink)",
              }}
            >
              查看插件源码
            </button>
            <button
              type="button"
              onClick={onTogglePlugin}
              className="px-4 py-2 text-[13px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer text-white"
              style={{
                backgroundColor: pluginEnabled ? "var(--success)" : "var(--workbench-blue)",
              }}
            >
              {pluginEnabled ? "已启用（点击停用）" : "已停用（点击启用）"}
            </button>
            <button
              type="button"
              onClick={onOpenWorkbench}
              className="px-4 py-2 text-[13px] font-medium rounded-lg text-white whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: "var(--workbench-blue)" }}
            >
              打开智能体面板
            </button>
          </div>
        </div>

        <div
          className="mt-5 pt-5 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-[12px]"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div>
            <div style={{ color: "var(--ink-muted)" }}>插件版本与协议</div>
            <div className="mt-1 font-medium font-mono-code tabular-nums" style={{ color: "var(--ink)" }}>
              v0.2.1 · engines.openidea ^1.20
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)" }}>上游智能体来源</div>
            <div className="mt-1 font-medium truncate" style={{ color: "var(--ink)" }}>
              openharmony-sig/deveco-code
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)" }}>目标上传仓库</div>
            <div className="mt-1 font-medium truncate" style={{ color: "var(--ink)" }}>
              github.com/dyuzhou/openidea-deveco
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)" }}>汉化词条覆盖</div>
            <div className="mt-1 font-medium tabular-nums" style={{ color: "var(--ink)" }}>
              100% 简体中文（{LOCALIZATION_ENTRIES.length} 核心模块）
            </div>
          </div>
        </div>
      </div>

      {/* WASI Capabilities Table */}
      <div className="island-surface overflow-hidden">
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--hairline)" }}>
          <h2 className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>
            OpenIDEA WASI 沙箱权限清单
          </h2>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
            对应 plugin.toml 中的 capabilities 字段，安装或启用插件时由 OpenIDEA 宿主向用户授权
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr
                className="border-b text-[12px]"
                style={{
                  backgroundColor: "var(--raised-paper)",
                  borderColor: "var(--hairline)",
                  color: "var(--ink-muted)",
                }}
              >
                <th className="py-2.5 px-5 font-medium">权限标识</th>
                <th className="py-2.5 px-4 font-medium">权限名称</th>
                <th className="py-2.5 px-4 font-medium">风险等级</th>
                <th className="py-2.5 px-5 font-medium">用途说明</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--hairline)" }}>
              {PLUGIN_CAPABILITIES.map((cap) => (
                <tr key={cap.id} style={{ borderColor: "var(--hairline)" }}>
                  <td className="py-2.5 px-5 font-mono-code text-[12px]" style={{ color: "var(--workbench-blue)" }}>
                    {cap.id}
                  </td>
                  <td className="py-2.5 px-4 font-medium" style={{ color: "var(--ink)" }}>
                    {cap.title}
                  </td>
                  <td
                    className="py-2.5 px-4 text-[12px] font-medium"
                    style={{
                      color:
                        cap.level === "高权限"
                          ? "var(--warning)"
                          : cap.level === "中风险"
                            ? "var(--workbench-blue)"
                            : "var(--success)",
                    }}
                  >
                    {cap.level}
                  </td>
                  <td className="py-2.5 px-5" style={{ color: "var(--ink-secondary)" }}>
                    {cap.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* English -> Chinese Localization Matrix */}
      <div className="island-surface overflow-hidden">
        <div
          className="px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>
              DevEco Code 英文到简体中文汉化对照表
            </h2>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
              对应插件包内 i18n/zh-CN.json 与中文 Skill 文档
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12px] w-64"
            style={{
              backgroundColor: "var(--segment-track)",
              color: "var(--ink)",
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索英文原词或中文译名..."
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr
                className="border-b text-[12px]"
                style={{
                  backgroundColor: "var(--raised-paper)",
                  borderColor: "var(--hairline)",
                  color: "var(--ink-muted)",
                }}
              >
                <th className="py-2.5 px-5 font-medium">词条键名</th>
                <th className="py-2.5 px-4 font-medium">分类</th>
                <th className="py-2.5 px-4 font-medium">DevEco Code 原文 (EN)</th>
                <th className="py-2.5 px-5 font-medium">集成汉化 (zh-CN)</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--hairline)" }}>
              {filteredEntries.map((entry) => (
                <tr key={entry.key} style={{ borderColor: "var(--hairline)" }}>
                  <td className="py-2.5 px-5 font-mono-code text-[12px]" style={{ color: "var(--ink-muted)" }}>
                    {entry.key}
                  </td>
                  <td className="py-2.5 px-4 text-[12px]" style={{ color: "var(--ink-secondary)" }}>
                    {entry.category}
                  </td>
                  <td className="py-2.5 px-4 font-mono-code text-[12px]" style={{ color: "var(--ink-secondary)" }}>
                    {entry.originalEn}
                  </td>
                  <td className="py-2.5 px-5 font-medium" style={{ color: "var(--ink)" }}>
                    {entry.translatedZh}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
