import type { EngineFilter, Filters, HardwareFilter, LayerFilter, Project } from "../types";
import { formatStars, hasMergedPr, matchesQuery, prTone, starsValue } from "../lib/format";
import { layerDisplay, layerRank } from "../lib/layers";

const LAYERS: LayerFilter[] = ["全部", "L3 服务系统", "L2-A 现有引擎", "L2-B 专用生成", "L1 算子层", "跨层独立评测"];
const HARDWARE: HardwareFilter[] = ["NVIDIA", "AMD", "华为昇腾", "Apple", "国产加速卡", "跨平台"];
const ENGINES: EngineFilter[] = ["vLLM", "SGLang", "PyTorch", "FlashInfer", "CANN", "Megatron-LM"];

const LAYER_FROM_FILTER: Record<LayerFilter, Project["layer"] | null> = {
  全部: null,
  "L3 服务系统": "L4",
  "L2-A 现有引擎": "L3A",
  "L2-B 专用生成": "L3B",
  "L1 算子层": "L2",
  跨层独立评测: "L1",
};

interface Props {
  projects: Project[];
  filters: Filters;
  onChange: (next: Filters) => void;
  onOpen: (id: string) => void;
}

export function filterProjects(projects: Project[], filters: Filters): Project[] {
  const layer = LAYER_FROM_FILTER[filters.layer];
  const visible = projects.filter((project) => {
    if (layer && project.layer !== layer) return false;
    if (filters.hardware && !project.hardware.includes(filters.hardware)) return false;
    if (filters.engine && !project.engines.includes(filters.engine)) return false;
    if (filters.mergedOnly && !hasMergedPr(project)) return false;
    if (!matchesQuery(project, filters.query)) return false;
    return true;
  });

  return [...visible].sort((a, b) => {
    if (filters.sort === "stars") {
      const delta = starsValue(b) - starsValue(a);
      if (delta !== 0) return delta;
    }
    const layerDelta = layerRank(a.layer) - layerRank(b.layer);
    if (layerDelta !== 0) return layerDelta;
    return a.name.localeCompare(b.name, "zh-CN");
  });
}

export function DirectoryView({ projects, filters, onChange, onOpen }: Props) {
  const visible = filterProjects(projects, filters);

  return (
    <div className="view directory-view">
      <header className="editorial-head">
        <p className="kicker">项目筛选与对比</p>
        <h1>按层级、硬件、引擎与上游合入状态对照项目</h1>
        <p className="lede">点击任意项目卡片，进入主阅读区的完整技术档案。</p>
      </header>

      <section className="filter-panel">
        <div className="filter-row">
          <span className="filter-label">层级</span>
          {LAYERS.map((layer) => (
            <button
              key={layer}
              className={`chip ${filters.layer === layer ? "active" : ""}`}
              onClick={() => onChange({ ...filters, layer })}
              type="button"
            >
              {layer}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span className="filter-label">硬件</span>
          {HARDWARE.map((hardware) => (
            <button
              key={hardware}
              className={`chip ${filters.hardware === hardware ? "active" : ""}`}
              onClick={() => onChange({ ...filters, hardware: filters.hardware === hardware ? null : hardware })}
              type="button"
            >
              {hardware}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span className="filter-label">引擎</span>
          {ENGINES.map((engine) => (
            <button
              key={engine}
              className={`chip ${filters.engine === engine ? "active" : ""}`}
              onClick={() => onChange({ ...filters, engine: filters.engine === engine ? null : engine })}
              type="button"
            >
              {engine}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span className="filter-label">排序</span>
          <button
            className={`chip ${filters.sort === "layer" ? "active" : ""}`}
            type="button"
            onClick={() => onChange({ ...filters, sort: "layer" })}
          >
            按层级
          </button>
          <button
            className={`chip ${filters.sort === "stars" ? "active" : ""}`}
            type="button"
            onClick={() => onChange({ ...filters, sort: "stars" })}
          >
            按 Stars
          </button>
          <label className="toggle">
            <input
              type="checkbox"
              checked={filters.mergedOnly}
              onChange={(event) => onChange({ ...filters, mergedOnly: event.target.checked })}
            />
            仅看含已合入上游 PR
          </label>
          <input
            className="search"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            placeholder="搜索项目、机构、机制或档案关键词…"
          />
        </div>
        <p className="filter-count">当前 {visible.length} 项</p>
      </section>

      {visible.length ? (
        <div className="compare-list">
          {visible.map((project) => (
            <button key={project.id} type="button" className="compare-card" onClick={() => onOpen(project.id)}>
              <div className="card-top">
                <h3>{project.name}</h3>
                <span className="pill">{layerDisplay(project.layer).sidebar}</span>
              </div>
              <div className="meta-row">
                <span className="pill">{project.org}</span>
                <span className="pill">★ {formatStars(project)}</span>
                <span className="pill">{project.statusNote}</span>
              </div>
              <p>{project.positioning}</p>
              <div className="meta-row">
                {project.hardware.map((item) => (
                  <span className="pill" key={item}>
                    {item}
                  </span>
                ))}
                {project.engines.map((item) => (
                  <span className="pill" key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="meta-row">
                {(project.upstreamPrs || []).map((pr) => (
                  <span key={pr.url} className={`pill ${prTone(pr.status)}`}>
                    {pr.label} · {pr.status}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className="empty-state">没有符合当前筛选条件的项目。</p>
      )}
    </div>
  );
}
