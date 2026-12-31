import { useRef, useState } from "react";
import type { Catalog, LayerId, ThemeMode } from "../types";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { exportDiagramPng, exportDiagramSvg } from "../lib/exportDiagram";
import { mergedPrCount } from "../lib/format";
import { LAYER_DISPLAY, LAYER_ORDER } from "../lib/layers";
import type { AppRoute } from "../lib/route";

interface Props {
  catalog: Catalog;
  theme: ThemeMode;
  onNavigate: (route: AppRoute) => void;
  onBrowseLayer: (layer: LayerId) => void;
}

export function OverviewView({ catalog, theme, onNavigate, onBrowseLayer }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [exporting, setExporting] = useState<"svg" | "png" | null>(null);
  const merged = mergedPrCount(catalog.projects);

  async function handleExport(kind: "svg" | "png") {
    setExporting(kind);
    try {
      if (!svgRef.current) return;
      if (kind === "svg") exportDiagramSvg(svgRef.current);
      else await exportDiagramPng(svgRef.current, 3);
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="view overview-view">
      <header className="editorial-head">
        <p className="kicker">技术全景总览</p>
        <h1>把推理服务、引擎、算子与跨层评测放进同一张图谱</h1>
        <p className="lede">
          系统优化关注推理性能与质量，递归改进关注优化器在新任务上的表现。点击架构图中的项目节点，即可打开完整技术档案。
        </p>
      </header>

      <div className="metric-row">
        <article>
          <strong>{catalog.projects.length}</strong>
          <span>收录项目</span>
        </article>
        <article>
          <strong>5</strong>
          <span>大赛道</span>
        </article>
        <article>
          <strong>{merged}</strong>
          <span>已核验合入上游 PR</span>
        </article>
      </div>

      <section className="diagram-panel">
        <div className="panel-toolbar">
          <div>
            <h2>交互架构图</h2>
            <p>左侧三层优化栈与跨层评测，右侧 1 阶系统闭环与 2 阶优化器闭环。</p>
          </div>
          <div className="toolbar-actions">
            <button className="btn" type="button" onClick={() => handleExport("svg")} disabled={exporting !== null}>
              {exporting === "svg" ? "导出中…" : "导出 SVG"}
            </button>
            <button className="btn primary" type="button" onClick={() => handleExport("png")} disabled={exporting !== null}>
              {exporting === "png" ? "导出中…" : "导出 PNG"}
            </button>
          </div>
        </div>
        <div className="diagram-wrap">
          <ArchitectureDiagram
            ref={svgRef}
            projects={catalog.projects}
            selectedId={null}
            theme={theme}
            onSelect={(id) => onNavigate({ view: "project", id })}
          />
        </div>
      </section>

      <section className="track-grid">
        {LAYER_ORDER.map((layerId) => {
          const meta = LAYER_DISPLAY[layerId];
          const count = catalog.projects.filter((project) => project.layer === layerId).length;
          return (
            <button
              key={layerId}
              type="button"
              className={`track-card layer-${layerId}`}
              onClick={() => onBrowseLayer(layerId)}
            >
              <span className="track-kicker">{meta.sidebar}</span>
              <strong>{meta.title}</strong>
              <p>{meta.blurb}</p>
              <em>{count} 个项目 · 前往筛选</em>
            </button>
          );
        })}
      </section>
    </div>
  );
}
