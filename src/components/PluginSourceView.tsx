import React, { useMemo, useState } from "react";
import { Check, Copy, Download, FileCode2 } from "lucide-react";
import JSZip from "jszip";
import { buildDiskInstallPluginFiles, buildPluginRepoFiles } from "../data/devecoPluginPackage";
import { ToolchainConfig } from "../types/ide";

export async function downloadPluginZip(toolchain?: ToolchainConfig, mode: "disk" | "wasm" = "disk") {
  const zip = new JSZip();
  const repoFiles =
    mode === "disk" ? buildDiskInstallPluginFiles(toolchain) : buildPluginRepoFiles(toolchain);
  for (const file of repoFiles) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download =
    mode === "disk" ? "openidea-deveco-disk-install.zip" : "openidea-deveco-wasm-src.zip";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface PluginSourceViewProps {
  toolchain: ToolchainConfig;
}

export const PluginSourceView: React.FC<PluginSourceViewProps> = ({ toolchain }) => {
  const [packageMode, setPackageMode] = useState<"disk" | "wasm">("disk");

  const repoFiles = useMemo(
    () => (packageMode === "disk" ? buildDiskInstallPluginFiles(toolchain) : buildPluginRepoFiles(toolchain)),
    [packageMode, toolchain]
  );

  const [selectedPath, setSelectedPath] = useState("plugin.toml");
  const [copied, setCopied] = useState(false);

  const activeFile = repoFiles.find((f) => f.path === selectedPath) || repoFiles[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto w-full p-6 space-y-5">
      <div className="island-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-[12px]" style={{ color: "var(--ink-muted)" }}>
              插件 ID: dyuzhou.deveco-code · API 要求: ^1.20 (兼容你当前的 OpenIDEA 1.23.0)
            </div>
            <h1 className="text-[20px] font-bold" style={{ color: "var(--ink)" }}>
              下载兼容 1.23.0 的即装插件包或上架商店 PR 源码
            </h1>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              已接入 OpenIDEA 原生 WebView PTY 权限（process:deveco）与自动工程目录绑定：用户只需点击左上角「启动/关闭」与右上角「登录」，插件即会在当前打开的 IDE 工程内自动执行 deveco --version、auth list、models 与 run --format json，无需手填项目路径或手动复制命令。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void downloadPluginZip(toolchain, "disk")}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: "var(--workbench-blue)" }}
            >
              <Download className="w-4 h-4" />
              下载免编译即装包 (.zip)
            </button>
            <button
              type="button"
              onClick={() => void downloadPluginZip(toolchain, "wasm")}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink)",
              }}
            >
              <Download className="w-4 h-4" />
              下载 WASM 源码 + PR 模板 (.zip)
            </button>
          </div>
        </div>

        <div
          className="pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-4 text-[12px]"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div className="space-y-1">
            <div className="font-semibold" style={{ color: "var(--ink)" }}>
              方式一：直接从本地磁盘安装到 OpenIDEA 1.23.0
            </div>
            <div className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              下载 openidea-deveco-disk-install.zip 后，在 OpenIDEA「设置 › 插件 › 从本地安装插件…」中直接选择该 .zip 或解压目录（plugin.toml 已改为 ^1.20）。
            </div>
          </div>
          <div className="space-y-1">
            <div className="font-semibold" style={{ color: "var(--ink)" }}>
              方式二：上架到 l0ng-ai/openidea-plugins 插件市场
            </div>
            <div className="leading-relaxed font-mono-code text-[11px]" style={{ color: "var(--ink-secondary)" }}>
              openidea-plugin keygen dyuzhou.key &amp;&amp; openidea-plugin build &amp;&amp; openidea-plugin pack . --key dyuzhou.key --publisher dyuzhou
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ backgroundColor: "var(--segment-track)" }}>
          <button
            type="button"
            onClick={() => {
              setPackageMode("disk");
              setSelectedPath("plugin.toml");
            }}
            className="px-3 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: packageMode === "disk" ? "var(--island-bg)" : "transparent",
              color: packageMode === "disk" ? "var(--workbench-blue)" : "var(--ink-secondary)",
            }}
          >
            预览：免编译即装包 ({buildDiskInstallPluginFiles(toolchain).length} 文件)
          </button>
          <button
            type="button"
            onClick={() => {
              setPackageMode("wasm");
              setSelectedPath("plugin.toml");
            }}
            className="px-3 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: packageMode === "wasm" ? "var(--island-bg)" : "transparent",
              color: packageMode === "wasm" ? "var(--workbench-blue)" : "var(--ink-secondary)",
            }}
          >
            预览：Rust WASM 源码包 ({buildPluginRepoFiles(toolchain).length} 文件)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-4 island-surface overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b text-[13px] font-semibold" style={{ borderColor: "var(--hairline)", color: "var(--ink)" }}>
            当前包内文件 ({repoFiles.length})
          </div>
          <div className="p-2.5 space-y-1 flex-1 overflow-y-auto max-h-[600px]">
            {repoFiles.map((file) => {
              const selected = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className="w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected ? "var(--selection-wash)" : "transparent",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <FileCode2
                      className="w-4 h-4 shrink-0"
                      style={{ color: selected ? "var(--workbench-blue)" : "var(--ink-muted)" }}
                    />
                    <span className="font-mono-code text-[12px] font-medium truncate" style={{ color: "var(--ink)" }}>
                      {file.path}
                    </span>
                  </div>
                  <div className="text-[11px] mt-1 pl-6 leading-snug" style={{ color: "var(--ink-muted)" }}>
                    {file.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 island-surface overflow-hidden flex flex-col">
          <div
            className="px-4 py-3 border-b flex items-center justify-between gap-3"
            style={{
              backgroundColor: "var(--raised-paper)",
              borderColor: "var(--hairline)",
            }}
          >
            <div className="min-w-0">
              <div className="font-mono-code text-[13px] font-semibold truncate" style={{ color: "var(--ink)" }}>
                {activeFile.path}
              </div>
              <div className="text-[11px] truncate" style={{ color: "var(--ink-muted)" }}>
                {activeFile.description}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--segment-track)",
                color: "var(--ink)",
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" style={{ color: "var(--success)" }} /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "已复制" : "复制代码"}
            </button>
          </div>

          <pre
            className="p-4 overflow-auto font-mono-code text-[12px] leading-[21px] flex-1 max-h-[600px]"
            style={{ color: "var(--ink)" }}
          >
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
