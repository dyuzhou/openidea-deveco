import React from "react";
import { ThemePreference, ToolchainConfig } from "../types/ide";

interface ToolchainSettingsViewProps {
  config: ToolchainConfig;
  themePreference: ThemePreference;
  resolvedDark: boolean;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onChangeConfig: (next: ToolchainConfig) => void;
  onApplyAndTest: () => void;
}

const AVAILABLE_SKILLS = [
  { id: "ArkUI-V2状态管理", desc: "强制使用 @ComponentV2 / @Local / @Param，禁止 V1/V2 混用" },
  { id: "ArkTS严格语法规范", desc: "禁止 any / unknown / var，确保零编译告警通过" },
  { id: "Stage模型生命周期", desc: "规范 EntryAbility 与 module.json5 权限声明" },
  { id: "Hvigor与HDC调试排错", desc: "自动诊断 hvigorw 构建失败并检索 hdc hilog 日志" },
];

const UPSTREAM_PROVIDERS: Array<{ id: ToolchainConfig["upstreamProvider"]; label: string }> = [
  { id: "deepseek-coder", label: "DeepSeek Coder (deveco.json)" },
  { id: "huawei-pangu", label: "盘古代码大模型 (华为账号)" },
  { id: "claude-sonnet", label: "Claude Sonnet (OpenCode Relay)" },
  { id: "qwen-coder", label: "Qwen3 Coder (本地/云端)" },
];

export const ToolchainSettingsView: React.FC<ToolchainSettingsViewProps> = ({
  config,
  themePreference,
  resolvedDark,
  onChangeThemePreference,
  onChangeConfig,
  onApplyAndTest,
}) => {
  const toggleSkill = (skillId: string) => {
    const exists = config.activeSkills.includes(skillId);
    const nextSkills = exists
      ? config.activeSkills.filter((s) => s !== skillId)
      : [...config.activeSkills, skillId];
    onChangeConfig({ ...config, activeSkills: nextSkills });
  };

  return (
    <div className="max-w-[980px] mx-auto w-full p-6 space-y-6">
      <div className="island-surface p-6 space-y-6">
        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div>
            <h1 className="text-[20px] font-bold" style={{ color: "var(--ink)" }}>
              外观主题与鸿蒙工具链配置
            </h1>
            <p className="text-[13px] mt-1" style={{ color: "var(--ink-secondary)" }}>
              支持跟随系统背景自动切换黑白模式，并将鸿蒙 SDK 与 Skill 参数同步至 DevEco Code 智能体
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-xl"
            style={{ backgroundColor: "var(--segment-track)" }}
          >
            {(
              [
                { id: "auto", label: `跟随系统 (${resolvedDark ? "深色" : "浅色"})` },
                { id: "light", label: "浅色模式" },
                { id: "dark", label: "深色模式" },
              ] as const
            ).map((opt) => {
              const active = themePreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeThemePreference(opt.id)}
                  className="px-3 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--island-bg)" : "transparent",
                    color: active ? "var(--ink)" : "var(--ink-secondary)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
              HarmonyOS SDK API 版本
            </label>
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--segment-track)" }}>
              {(["API 12", "API 13", "API 15"] as const).map((api) => {
                const active = config.sdkApi === api;
                return (
                  <button
                    key={api}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, sdkApi: api })}
                    className="flex-1 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--island-bg)" : "transparent",
                      color: active ? "var(--workbench-blue)" : "var(--ink-secondary)",
                    }}
                  >
                    {api}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
              Hvigor 构建模式
            </label>
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--segment-track)" }}>
              {(
                [
                  { id: "debug", label: "调试包 (debug)" },
                  { id: "release", label: "发布包 (release)" },
                ] as const
              ).map((mode) => {
                const active = config.buildMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, buildMode: mode.id })}
                    className="flex-1 py-1.5 text-[12px] font-medium rounded-lg whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--island-bg)" : "transparent",
                      color: active ? "var(--workbench-blue)" : "var(--ink-secondary)",
                    }}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
              DevEco Studio 安装路径 (DEVECO_HOME)
            </label>
            <input
              type="text"
              value={config.devecoHome}
              onChange={(e) => onChangeConfig({ ...config, devecoHome: e.target.value })}
              className="w-full px-3 py-2 text-[13px] font-mono-code rounded-xl border outline-none"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--control-edge)",
                color: "var(--ink)",
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
              HDC 目标调试设备
            </label>
            <input
              type="text"
              value={config.targetDevice}
              onChange={(e) => onChangeConfig({ ...config, targetDevice: e.target.value })}
              className="w-full px-3 py-2 text-[13px] font-mono-code rounded-xl border outline-none"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--control-edge)",
                color: "var(--ink)",
              }}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-[12px] font-medium" style={{ color: "var(--ink-secondary)" }}>
              本地导出插件默认 Provider 映射（安装到桌面 OpenIDEA 后由本地 deveco CLI 读取）
            </label>
            <select
              value={config.upstreamProvider}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  upstreamProvider: e.target.value as ToolchainConfig["upstreamProvider"],
                })
              }
              className="w-full px-3 py-2 text-[13px] rounded-xl border outline-none cursor-pointer"
              style={{
                backgroundColor: "var(--raised-paper)",
                borderColor: "var(--control-edge)",
                color: "var(--ink)",
              }}
            >
              {UPSTREAM_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="text-[13px] font-semibold" style={{ color: "var(--ink)" }}>
            已汉化注入的 DevEco Code 技能库 (Skills)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {AVAILABLE_SKILLS.map((skill) => {
              const checked = config.activeSkills.includes(skill.id);
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => toggleSkill(skill.id)}
                  className="text-left p-3.5 rounded-xl border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: checked ? "var(--selection-wash)" : "var(--raised-paper)",
                    borderColor: checked ? "var(--workbench-blue)" : "var(--hairline)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                      {skill.id}
                    </span>
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: checked ? "var(--workbench-blue)" : "var(--ink-muted)" }}
                    >
                      {checked ? "已启用" : "未启用"}
                    </span>
                  </div>
                  <div className="text-[12px] mt-1" style={{ color: "var(--ink-secondary)" }}>
                    {skill.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t flex justify-end" style={{ borderColor: "var(--hairline)" }}>
          <button
            type="button"
            onClick={onApplyAndTest}
            className="px-4 py-2 text-[13px] font-medium text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: "var(--workbench-blue)" }}
          >
            保存配置并验证 Hvigor 构建
          </button>
        </div>
      </div>
    </div>
  );
};
