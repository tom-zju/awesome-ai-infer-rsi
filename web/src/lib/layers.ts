import type { LayerId } from "../types";

export const LAYER_ORDER: LayerId[] = ["L4", "L3A", "L3B", "L2", "L1"];

export interface LayerDisplay {
  id: LayerId;
  sidebar: string;
  breadcrumb: string;
  short: string;
  title: string;
  blurb: string;
  filter: string;
}

export const LAYER_DISPLAY: Record<LayerId, LayerDisplay> = {
  L4: {
    id: "L4",
    sidebar: "L3 · 服务系统层",
    breadcrumb: "L3 服务系统层",
    short: "L3",
    title: "服务系统层",
    blurb: "集群调度、服务编排、PD 分离与系统配置仿真，覆盖在线推理与 RL 训推协同。",
    filter: "L3 服务系统",
  },
  L3A: {
    id: "L3A",
    sidebar: "L2-A · 现有推理引擎优化",
    breadcrumb: "L2-A 现有推理引擎优化",
    short: "L2-A",
    title: "现有推理引擎优化",
    blurb: "围绕 vLLM、SGLang、CANN 等主流框架做插件开发，或把优化结果提交上游。",
    filter: "L2-A 现有引擎",
  },
  L3B: {
    id: "L3B",
    sidebar: "L2-B · 专用推理引擎生成",
    breadcrumb: "L2-B 专用推理引擎生成",
    short: "L2-B",
    title: "专用推理引擎生成",
    blurb: "针对特定模型与硬件，跳过通用框架开销，自动合成专用推理引擎。",
    filter: "L2-B 专用生成",
  },
  L2: {
    id: "L2",
    sidebar: "L1 · 算子层（Kernel）",
    breadcrumb: "L1 算子层",
    short: "L1",
    title: "算子层（Kernel）",
    blurb: "CUDA、Triton、HIP 与 AscendC 底层算子的自动生成、融合与性能压榨。",
    filter: "L1 算子层",
  },
  L1: {
    id: "L1",
    sidebar: "跨层 · 独立评测与比较",
    breadcrumb: "跨层独立评测",
    short: "跨层",
    title: "独立评测与比较",
    blurb: "以硬件性能上限、同预算公平对比、正确性检查与防作弊验证作为全栈裁判。",
    filter: "跨层独立评测",
  },
};

export function layerDisplay(id: LayerId): LayerDisplay {
  return LAYER_DISPLAY[id];
}

export function layerRank(id: LayerId): number {
  return LAYER_ORDER.indexOf(id);
}
