export type LayerId = "L4" | "L3A" | "L3B" | "L2" | "L1";

export type PrStatus = "MERGED" | "OPEN" | "CLOSED" | string;

export interface UpstreamPr {
  label: string;
  url: string;
  status: PrStatus;
  liveStatus?: string | null;
  merged?: boolean;
  title?: string | null;
}

export type ArchRole = "input" | "optimizer" | "verifier" | "output";

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  role: ArchRole;
}

export interface ArchLoop {
  from: string;
  to: string;
  label: string;
}

export interface ProjectArchitecture {
  nodes: ArchNode[];
  feedbackLoop: ArchLoop;
  outerLoop?: ArchLoop;
}

export interface ProjectReference {
  label: string;
  url: string;
}

export interface ProjectMetrics {
  host: string | null;
  stars: number | null;
  pushedAt: string | null;
  archived: boolean;
  license: string | null;
  skipped: boolean;
  htmlUrl: string;
  fetchedAt: string | null;
}

export interface Project {
  id: string;
  name: string;
  tag: string;
  layer: LayerId;
  layerLabel: string;
  org: string;
  positioning: string;
  mechanism: string;
  ecosystem: string;
  hardware: string[];
  engines: string[];
  results: string;
  repoUrl: string;
  repoLabel: string;
  statusNote: string;
  background: string;
  rsiDepth: string;
  verification: string;
  iterationSpeed: string;
  integration: string;
  limitations: string;
  references?: ProjectReference[];
  architecture: ProjectArchitecture;
  upstreamPrs?: UpstreamPr[];
  metrics: ProjectMetrics;
}

export interface LayerMeta {
  id: LayerId;
  label: string;
  shortLabel: string;
  title: string;
  filterLabel: string;
}

export interface Catalog {
  generatedAt: string;
  metricsGeneratedAt: string | null;
  meta: {
    title?: string;
    titleZh?: string;
    repo?: string;
    pages?: string;
    description?: string;
  };
  layers: LayerMeta[];
  projects: Project[];
}

export type LayerFilter =
  | "全部"
  | "L3 服务系统"
  | "L2-A 现有引擎"
  | "L2-B 专用生成"
  | "L1 算子层"
  | "跨层独立评测";
export type HardwareFilter = "NVIDIA" | "AMD" | "华为昇腾" | "Apple" | "国产加速卡" | "跨平台";
export type EngineFilter = "vLLM" | "SGLang" | "PyTorch" | "FlashInfer" | "CANN" | "Megatron-LM";
export type SortKey = "layer" | "stars";

export interface Filters {
  layer: LayerFilter;
  hardware: HardwareFilter | null;
  engine: EngineFilter | null;
  mergedOnly: boolean;
  query: string;
  sort: SortKey;
}

export type ThemeMode = "light" | "dark";
