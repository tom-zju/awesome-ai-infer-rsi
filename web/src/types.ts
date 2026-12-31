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

export type ArchRole = "input" | "planner" | "optimizer" | "memory" | "verifier" | "output";
export type ArchStage = "main" | "support";

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  role: ArchRole;
  stage: ArchStage;
  detail: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  label: string;
}

export interface ArchLoop {
  from: string;
  to: string;
  label: string;
  detail?: string;
}

export interface ProjectArchitecture {
  summary: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  feedbackLoop: ArchLoop;
  outerLoop?: ArchLoop;
}

export type ArchitectureDiagramKind = "official" | "custom-svg";
export type ArchitectureLoopTone = "blue" | "orange" | "purple" | "green";

export interface ArchitectureWalkthroughLoop {
  name: string;
  order: string;
  tone: ArchitectureLoopTone;
  path: string;
  detail: string;
  whyNeeded?: string;
}

export interface ArchitectureWalkthroughZone {
  title: string;
  badge: string;
  detail: string;
}

export interface ArchitectureFirstPrinciplesConstraint {
  title: string;
  detail: string;
  designResponse: string;
}

export interface ArchitectureFirstPrinciples {
  lead: string;
  constraints: ArchitectureFirstPrinciplesConstraint[];
  takeaway: string;
}

export interface ArchitectureEndToEndStep {
  step: string;
  actor: string;
  action: string;
}

export interface ArchitectureEndToEndRun {
  scenario: string;
  steps: ArchitectureEndToEndStep[];
}

export interface ArchitectureWalkthrough {
  overview: string;
  firstPrinciples?: ArchitectureFirstPrinciples;
  loops: ArchitectureWalkthroughLoop[];
  zones: ArchitectureWalkthroughZone[];
  endToEndRun?: ArchitectureEndToEndRun;
}

export interface ArchitectureDiagram {
  kind: ArchitectureDiagramKind;
  image: string;
  caption: string;
  sourceLabel: string;
  sourceUrl: string;
  walkthrough: ArchitectureWalkthrough;
}

export interface CoreIdeaPrinciple {
  title: string;
  detail: string;
}

export interface CoreIdea {
  problem: string;
  insight: string;
  principles: CoreIdeaPrinciple[];
}

export interface ProjectFeature {
  title: string;
  tag: string;
  detail: string;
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
  coreIdea: CoreIdea;
  features: ProjectFeature[];
  differentiator: string;
  references?: ProjectReference[];
  architecture: ProjectArchitecture;
  architectureDiagram?: ArchitectureDiagram;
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

export const ROLE_LABELS: Record<ArchRole, string> = {
  input: "输入/负载",
  planner: "规划/编排",
  optimizer: "优化/搜索",
  memory: "记忆/知识库",
  verifier: "评测/验收",
  output: "输出/上游PR",
};
