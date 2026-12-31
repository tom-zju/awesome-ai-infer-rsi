import type { EngineFilter, Filters, HardwareFilter, LayerFilter } from "../types";

const LAYERS: LayerFilter[] = ["全部", "L4", "L3 现有引擎", "L3 专用生成", "L2 算子优化", "L1 评测验证"];
const HARDWARE: HardwareFilter[] = ["NVIDIA", "AMD", "华为昇腾", "Apple", "国产加速卡"];
const ENGINES: EngineFilter[] = ["vLLM", "SGLang", "PyTorch", "FlashInfer"];

interface Props {
  filters: Filters;
  resultCount: number;
  onChange: (next: Filters) => void;
}

export function FilterBar({ filters, resultCount, onChange }: Props) {
  return (
    <section className="filter-panel">
      <h2 className="section-title">工程筛选与项目目录</h2>
      <p className="section-lead">按层级、硬件、引擎、上游合入状态与关键词定位项目。当前 {resultCount} 项。</p>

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
            onClick={() =>
              onChange({ ...filters, hardware: filters.hardware === hardware ? null : hardware })
            }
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
        <label className="toggle">
          <input
            type="checkbox"
            checked={filters.mergedOnly}
            onChange={(event) => onChange({ ...filters, mergedOnly: event.target.checked })}
          />
          仅看有已合入上游 PR
        </label>
        <input
          className="search"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
          placeholder="搜索项目、机构、机制、成绩或 PR…"
        />
      </div>
    </section>
  );
}
