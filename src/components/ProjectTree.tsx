import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, FileCode2, Folder, FolderOpen, Plus, Search } from "lucide-react";

interface ProjectTreeProps {
  files: Record<string, string>;
  activeFile: string;
  modifiedFiles: Set<string>;
  onSelectFile: (path: string) => void;
  onCreateFile: (path: string) => void;
}

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  children: TreeNode[];
}

function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", isDir: true, children: [] };

  for (const fullPath of paths.sort()) {
    const parts = fullPath.split("/");
    let current = root;
    let acc = "";
    parts.forEach((part, idx) => {
      acc = acc ? `${acc}/${part}` : part;
      const isDir = idx < parts.length - 1;
      let child = current.children.find((c) => c.name === part && c.isDir === isDir);
      if (!child) {
        child = { name: part, path: acc, isDir, children: [] };
        current.children.push(child);
      }
      current = child;
    });
  }

  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(root.children);
  return root.children;
}

export const ProjectTree: React.FC<ProjectTreeProps> = ({
  files,
  activeFile,
  modifiedFiles,
  onSelectFile,
  onCreateFile,
}) => {
  const [filterText, setFilterText] = useState("");
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(
    () =>
      new Set([
        "entry",
        "entry/src",
        "entry/src/main",
        "entry/src/main/ets",
        "entry/src/main/ets/pages",
        "entry/src/main/ets/entryability",
        ".openidea",
        ".openidea/plugins",
        ".openidea/plugins/deveco-code",
      ])
  );
  const [creatingFile, setCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  const filteredPaths = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const keys = Object.keys(files);
    if (!q) return keys;
    return keys.filter((k) => k.toLowerCase().includes(q));
  }, [files, filterText]);

  const treeNodes = useMemo(() => buildTree(filteredPaths), [filteredPaths]);

  const toggleDir = (dirPath: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(dirPath)) next.delete(dirPath);
      else next.add(dirPath);
      return next;
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFileName.trim();
    if (!trimmed) return;
    const normalized = trimmed.includes("/")
      ? trimmed
      : `entry/src/main/ets/pages/${trimmed.endsWith(".ets") ? trimmed : `${trimmed}.ets`}`;
    onCreateFile(normalized);
    setNewFileName("");
    setCreatingFile(false);
    setExpandedDirs((prev) => new Set(prev).add("entry/src/main/ets/pages"));
  };

  const renderNode = (node: TreeNode, depth: number) => {
    const isExpanded = expandedDirs.has(node.path) || filterText.trim().length > 0;
    const isSelected = !node.isDir && node.path === activeFile;
    const isModified = !node.isDir && modifiedFiles.has(node.path);

    return (
      <div key={node.path}>
        <button
          type="button"
          onClick={() => (node.isDir ? toggleDir(node.path) : onSelectFile(node.path))}
          className="w-full flex items-center gap-1.5 py-1.5 pr-2.5 text-left text-[12px] rounded-lg transition-colors duration-150 cursor-pointer"
          style={{
            paddingLeft: `${8 + depth * 12}px`,
            backgroundColor: isSelected ? "var(--selection-wash)" : "transparent",
            color: isSelected ? "var(--workbench-blue)" : "var(--ink-secondary)",
            fontWeight: isSelected ? 500 : 400,
          }}
        >
          {node.isDir ? (
            <>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-60" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
              )}
              {isExpanded ? (
                <FolderOpen className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--workbench-blue)" }} />
              ) : (
                <Folder className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
              )}
            </>
          ) : (
            <>
              <span className="w-3.5 shrink-0" />
              <FileCode2
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: node.name.endsWith(".ets") ? "var(--workbench-blue)" : "var(--ink-muted)" }}
              />
            </>
          )}
          <span className="truncate flex-1">{node.name}</span>
          {isModified && (
            <span className="text-[11px] shrink-0" style={{ color: "var(--workbench-blue)" }}>
              已改
            </span>
          )}
        </button>

        {node.isDir && isExpanded && (
          <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-full lg:w-[252px] shrink-0 island-surface flex flex-col overflow-hidden">
      <div
        className="px-3.5 py-3 border-b flex items-center justify-between gap-2"
        style={{ borderColor: "var(--hairline)" }}
      >
        <span className="text-[13px] font-semibold truncate" style={{ color: "var(--ink)" }}>
          工程文件
        </span>
        <button
          type="button"
          onClick={() => setCreatingFile((v) => !v)}
          title="新建 ArkTS 页面文件"
          className="p-1.5 rounded-lg transition-colors cursor-pointer"
          style={{
            backgroundColor: "var(--segment-track)",
            color: "var(--ink-secondary)",
          }}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="px-3 pt-2.5 pb-2">
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px]"
          style={{
            backgroundColor: "var(--segment-track)",
            color: "var(--ink)",
          }}
        >
          <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="搜索工程文件..."
            className="w-full bg-transparent outline-none text-[12px]"
          />
        </div>
      </div>

      {creatingFile && (
        <form onSubmit={handleCreateSubmit} className="px-3 pb-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            placeholder="例如 DetailPage.ets"
            autoFocus
            className="flex-1 min-w-0 px-2.5 py-1.5 text-[12px] rounded-lg border outline-none"
            style={{
              backgroundColor: "var(--island-bg)",
              borderColor: "var(--workbench-blue)",
              color: "var(--ink)",
            }}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 text-[11px] font-medium text-white rounded-lg shrink-0 cursor-pointer"
            style={{ backgroundColor: "var(--workbench-blue)" }}
          >
            创建
          </button>
        </form>
      )}

      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
        {treeNodes.length > 0 ? (
          treeNodes.map((n) => renderNode(n, 0))
        ) : (
          <div className="px-3 py-6 text-center text-[12px]" style={{ color: "var(--ink-muted)" }}>
            未匹配到文件
          </div>
        )}
      </div>
    </aside>
  );
};
