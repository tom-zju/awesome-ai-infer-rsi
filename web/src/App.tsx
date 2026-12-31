import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import catalogJson from "./data/projects.generated.json";
import { ArchitectureDiagram } from "./components/ArchitectureDiagram";
import { FilterBar } from "./components/FilterBar";
import { ProjectDetailCard } from "./components/ProjectDetailCard";
import { ProjectDetailDrawer } from "./components/ProjectDetailDrawer";
import { ProjectDirectory } from "./components/ProjectDirectory";
import { exportDiagramPng, exportDiagramSvg } from "./lib/exportDiagram";
import { hasMergedPr, matchesQuery } from "./lib/format";
import type { Catalog, Filters, LayerId, Project } from "./types";

const catalog = catalogJson as Catalog;

const LAYER_FROM_FILTER: Record<Filters["layer"], LayerId | null> = {
  全部: null,
  L4: "L4",
  "L3 现有引擎": "L3A",
  "L3 专用生成": "L3B",
  "L2 算子优化": "L2",
  "L1 评测验证": "L1",
};

function initialTheme(): "light" | "dark" {
  const stored = localStorage.getItem("ai-infer-rsi-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readProjectHash(): string | null {
  const match = window.location.hash.match(/(?:^|#|&)project=([^&]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function writeProjectHash(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.hash = `project=${id}`;
  else url.hash = "";
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export default function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof window === "undefined" ? "light" : initialTheme(),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dossierId, setDossierId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    layer: "全部",
    hardware: null,
    engine: null,
    mergedOnly: false,
    query: "",
  });
  const [exporting, setExporting] = useState<"svg" | "png" | null>(null);
  const [cleanExport, setCleanExport] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ai-infer-rsi-theme", theme);
  }, [theme]);

  const selected = catalog.projects.find((project) => project.id === selectedId) ?? null;
  const dossier = catalog.projects.find((project) => project.id === dossierId) ?? null;

  const openDossier = (id: string) => {
    setSelectedId(id);
    setDossierId(id);
    writeProjectHash(id);
  };

  const closeDossier = () => {
    setDossierId(null);
    writeProjectHash(null);
  };

  useEffect(() => {
    const syncFromHash = () => {
      const id = readProjectHash();
      if (id && catalog.projects.some((project) => project.id === id)) {
        setSelectedId(id);
        setDossierId(id);
      } else if (!id) {
        setDossierId(null);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const visible = useMemo(() => {
    const layer = LAYER_FROM_FILTER[filters.layer];
    return catalog.projects.filter((project: Project) => {
      if (layer && project.layer !== layer) return false;
      if (filters.hardware && !project.hardware.includes(filters.hardware)) return false;
      if (filters.engine && !project.engines.includes(filters.engine)) return false;
      if (filters.mergedOnly && !hasMergedPr(project)) return false;
      if (!matchesQuery(project, filters.query)) return false;
      return true;
    });
  }, [filters]);

  async function handleExport(kind: "svg" | "png") {
    setExporting(kind);
    flushSync(() => setCleanExport(true));
    try {
      if (!svgRef.current) return;
      if (kind === "svg") exportDiagramSvg(svgRef.current);
      else await exportDiagramPng(svgRef.current, 3);
    } finally {
      flushSync(() => setCleanExport(false));
      setExporting(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <p className="brand-kicker">Awesome AI Infer RSI · v1.2</p>
          <h1>AI 推理递归自我改进开源精选</h1>
          <p>
            把 L4 服务系统、L3 推理引擎、L2 算子与 L1 评测连成闭环。当前收录 {catalog.projects.length}{" "}
            个已核验项目，站点数据在构建期打包，避免浏览器端触发 GitHub API 限额。
          </p>
        </div>
        <div className="top-actions">
          <a className="btn" href="https://github.com/tom-zju/awesome-ai-infer-rsi" target="_blank" rel="noreferrer">
            GitHub 仓库
          </a>
          <button className="btn" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? "深色模式" : "浅色模式"}
          </button>
        </div>
      </header>

      <section className="hero-panel">
        <div className="hero-toolbar">
          <div>
            <h2>16:9 交互架构图</h2>
            <p>左侧四层栈，中间 L3 双路线，右侧 RSI 自进化引擎自底向上回流。</p>
          </div>
          <div className="top-actions">
            <button className="btn" type="button" onClick={() => handleExport("svg")} disabled={exporting !== null}>
              {exporting === "svg" ? "导出中…" : "导出 SVG"}
            </button>
            <button className="btn primary" type="button" onClick={() => handleExport("png")} disabled={exporting !== null}>
              {exporting === "png" ? "导出中…" : "导出高清 PNG"}
            </button>
          </div>
        </div>
        <div className="diagram-wrap">
          <ArchitectureDiagram
            ref={svgRef}
            projects={catalog.projects}
            selectedId={cleanExport ? null : selectedId}
            theme={theme}
            onSelect={setSelectedId}
          />
        </div>
        <ProjectDetailCard project={selected} onOpenDossier={openDossier} />
      </section>

      <section className="arch-overview">
        <h2 className="section-title">四层架构速览</h2>
        <ol>
          <li>L4 服务系统层：在线调度、生产推理服务与 RL 训推基础设施。</li>
          <li>L3 推理引擎层：路线 A 优化现有引擎，路线 B 自主生成专用引擎；国产生态见 CANNBot 与 CAKE2。</li>
          <li>L2 算子层：CUDA / Triton / AscendC 等 Kernel 的自动设计与进化。</li>
          <li>L1 评测验证层：正确性门禁、保留集与端到端服务基准，把反馈送回上层。</li>
        </ol>
      </section>

      <FilterBar filters={filters} resultCount={visible.length} onChange={setFilters} />
      <ProjectDirectory projects={visible} onSelect={setSelectedId} onOpenDossier={openDossier} />
      <ProjectDetailDrawer
        project={dossier}
        projects={catalog.projects}
        theme={theme}
        onClose={closeDossier}
        onNavigate={openDossier}
      />

      <footer className="footer">
        <span>数据源：data/projects.yaml · 指标同步：{catalog.metricsGeneratedAt ?? "构建时未附带实时指标"}</span>
        <span>github.com/tom-zju/awesome-ai-infer-rsi</span>
      </footer>
    </div>
  );
}
