# AI Infer RSI 技术全景

[![在线交互全景站](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BA%A4%E4%BA%92%E5%85%A8%E6%99%AF%E7%AB%99-GitHub%20Pages-0b6bcb)](https://tom-zju.github.io/awesome-ai-infer-rsi/) [![收录项目数](https://img.shields.io/badge/%E6%94%B6%E5%BD%95%E9%A1%B9%E7%9B%AE-27-1f6feb)](#分类项目) [![License](https://img.shields.io/badge/License-%E5%90%84%E9%A1%B9%E7%9B%AE%E8%87%AA%E6%9C%89-6e7781)](#许可) [![自动同步状态](https://github.com/tom-zju/awesome-ai-infer-rsi/actions/workflows/daily-sync.yml/badge.svg)](https://github.com/tom-zju/awesome-ai-infer-rsi/actions/workflows/daily-sync.yml)

AI Infer RSI（AI Inference Recursive Self-Improvement，AI 推理递归自我改进）收录可核验的开源项目，把推理服务、引擎、算子与跨层评测连成可对照的技术全景。系统优化盯住推理性能与质量；递归改进则要求优化器在新任务上继续变强。

> 「系统优化关注推理性能与质量，递归改进关注优化器在新任务上的表现。」

> [!NOTE]
> - **在线交互全景站**：[打开 GitHub Pages 站点](https://tom-zju.github.io/awesome-ai-infer-rsi/)（支持按层级、硬件、引擎与上游 PR 筛选，点击项目可查看完整技术档案与架构闭环图）
> - **单一事实来源**：全部条目与技术档案统一维护在 [`data/projects.yaml`](data/projects.yaml)
> - **每日自动同步**：Stars 与上游 PR 状态由 [GitHub Actions](https://github.com/tom-zju/awesome-ai-infer-rsi/actions/workflows/daily-sync.yml) 每日刷新（最近同步：`2027-01-02 16:37 UTC+8`）

![AI Infer RSI 技术全景图](assets/ai-infer-rsi-panorama.png)

## 全景架构解读

全景图左侧是 **三层推理优化栈 + 跨层独立评测**，右侧是贯穿全栈的 **RSI 共性技术体系**。每一层都在真实负载上改进推理系统；右侧闭环再把这些经验沉淀下来，用来改进优化器本身。

### 三层推理优化栈 + 跨层独立评测

| 层级 | 名称 | 关注点 |
| --- | --- | --- |
| **L3** | 服务系统层 | 推理服务与系统自主优化：集群调度、服务编排、PD 分离与系统配置仿真，覆盖在线推理服务与 RL 训推协同。 |
| **L2** | 推理引擎层 | 双路线并进。**路线 A · 现有推理引擎自主优化**：围绕 vLLM、SGLang、CANN 等主流框架做插件开发或向上游提交 PR。**路线 B · 专用推理引擎自主生成**：针对特定模型与硬件，跳过通用框架开销，自动合成专用推理引擎。 |
| **L1** | 算子层 | Kernel 自主优化：CUDA、Triton、HIP 与 AscendC 底层算子的自动生成、融合与性能压榨。 |
| **跨层** | 独立评测与比较 | 以硬件性能上限（SOL）、同预算公平对比、正确性检查与防作弊验证作为全栈裁判。 |

### RSI 共性技术体系：双闭环

右侧把优化过程拆成两个闭环。一阶闭环改进推理系统本身；二阶闭环改进优化器，并用相同预算在新任务上验证改进是否成立。

**闭环一 · 推理系统自主优化闭环（1 阶）**

1. **Profiling 与瓶颈诊断**：定位瓶颈，估算优化收益。
2. **Agent 规划与任务编排**：拆解任务，协调多个智能体。
3. **搜索算法与进化策略**：生成候选方案，择优迭代。
4. **内部评测与验收**：验证正确性与性能，按需回退。

**闭环二 · 优化器自我改进闭环（2 阶）**

5. **Memory 与知识积累**：积累专家知识，跨任务复用经验。
6. **Harness 自我进化**：改进工具、技能与工作流。
7. **递归自我改进**：让新一代优化器继续改进自身。核心准绳是 **用相同预算在新任务上验证改进**。

[在线交互全景站](https://tom-zju.github.io/awesome-ai-infer-rsi/) 提供可点击的项目节点、五要素详情卡片、v1.2 完整技术档案与架构闭环图，并支持按层级、硬件、引擎与已合入上游 PR 筛选。

## 为什么值得关注

推理成本、时延与输出质量已经决定大模型能否稳定上线。越来越多的工作开始让 Agent 自己做 Profiling、改引擎、写 Kernel，再把结果送回评测。本仓库把分散在论文、开源仓库与上游引擎中的项目收成一张可对照的全景图，便于按层级、硬件生态和已合入 PR 做选型。

## 选型与收录标准

收录遵循可核验、可对照、可追踪的原则：

1. **只收录可核验开源仓库**：仓库链接、论文与上游 PR 必须能公开打开。
2. **明确标注硬件生态与适配引擎**：硬件标签覆盖 `NVIDIA`、`AMD`、`华为昇腾`、`Apple`、`国产加速卡` 与 `跨平台`；引擎标签覆盖 `vLLM`、`SGLang`、`PyTorch`、`FlashInfer`、`Megatron-LM` 与 `CANN`。
3. **重点追踪已合入上游的真实 PR**：表格中的上游 PR 徽章来自公开 GitHub 记录，并由每日同步刷新状态。
4. **通过 GitHub Actions 每日自动同步仓库活跃状态**：Stars、归档状态与 PR 状态会更新。纯口号项目，以及已归档停更的死链，不进入列表。

选型时可先看全景图定位层级，再在对应表格里比较机构、Stars、维护状态与已合入上游 PR。需要交互筛选时，请使用在线全景站。

## 分类项目

下列表格按全景图层级排列。项目名链到开源仓库；上游 PR 列给出已核验的公开链接与当前状态。

### L3 · 服务系统层（推理服务与系统自主优化）

集群调度、服务编排、PD 分离与系统配置仿真，覆盖在线推理服务与 RL 训推协同。

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [EvolvingInfra](https://github.com/mit-han-lab/EvolvingInfra) | MIT-HAN-Lab | 面向多智能体推理负载的在线自适应服务系统框架。 | 474 | 持续维护（2026-12 更新） | — |
| [RedRSI-Serve](https://github.com/redai-studio/RedRSI-Serve) | 小红书（RAI Studio） | 面向生产环境 LLM/VLM 推理服务的多智能体 Infra RSI 系统。 | 166 | Apache-2.0 · 活跃维护 | — |
| [RedRSI-RL](https://github.com/redai-studio/RedRSI-RL) | 小红书（RAI Studio） | 面向后训练与 RL 基础设施（含 SGLang Rollout 推理采样）的递归自我改进框架。 | 35 | Apache-2.0 · 活跃维护 | — |
| [AISimulate](https://github.com/ai-dynamo/aisimulate) | NVIDIA（AI Dynamo） | AIConfigurator 的继任项目，用于大规模推理部署的仿真建模与并行配置优化。 | 193 | 活跃维护（2026-12 更新） | — |

### L2 · 推理引擎层 · 路线 A（现有推理引擎自主优化）

围绕 vLLM、SGLang、CANN 等主流框架做插件开发，或把优化结果作为 PR 提交上游。

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [Hyperloom](https://github.com/AMD-AGI/Hyperloom) | AMD AGI | 端到端自动优化现有主流推理引擎的多智能体 Harness。 | 368 | 高频维护（2026-12 更新） | [![sglang#41071](https://img.shields.io/badge/sglang%2341071-merged-2ea44f)](https://github.com/sgl-project/sglang/pull/41071) [![vllm#58539](https://img.shields.io/badge/vllm%2358539-merged-2ea44f)](https://github.com/vllm-project/vllm/pull/58539) |
| [InferRSI](https://github.com/InferMatrixLab/InferRSI) | InferMatrixLab | 通用型跨硬件推理优化 RSI 引擎。 | 341 | 高频维护（2026-12 更新） | [![vllm-omni#9827](https://img.shields.io/badge/vllm--omni%239827-merged-2ea44f)](https://github.com/vllm-project/vllm-omni/pull/9827) [![vllm-omni#8729](https://img.shields.io/badge/vllm--omni%238729-merged-2ea44f)](https://github.com/vllm-project/vllm-omni/pull/8729) |
| [GEAK V5](https://github.com/AMD-AGI/GEAK) | AMD AGI | 从请求调度到关键路径 Kernel 的全栈 LLM 服务自进化优化系统。 | 243 | 活跃维护（2026-12 更新） | — |
| [ResearchBoost-Agent](https://github.com/DAGroup-PKU/ResearchBoost-Agent) | 北京大学 DAGroup | 面向 AI 训练与推理代码的自主剖析、优化与严格验收 Agent。 | 748 | 活跃维护（2026-12 更新） | — |
| [EvoInfer](https://github.com/infinigence/EvoInf-EvoInfer) | 无问芯穹（EvoInf） | 面向 vLLM 与 SGLang 的插件化端到端自动优化参考框架。 | 39 | 早期活跃（v0.0.1） | — |
| [CANNBot](https://gitcode.com/cann/cannbot) | 华为 CANN 社区 | 昇腾 NPU 的官方 Infra 智能体层，覆盖算子开发、模型迁移与推理优化。 | — | CANN Open License 2.0 · 活跃 | — |

### L2 · 推理引擎层 · 路线 B（专用推理引擎自主生成）

针对特定模型与硬件，跳过通用框架开销，自动合成专用推理引擎。

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [SkyDiscover / SkySynth](https://github.com/skydiscover-ai/skydiscover) | UC Berkeley SkyDiscover | 集通用进化发现（EvoX）、系统优化（SkyOpt）与专用引擎合成（SkySynth）于一体的开源平台。 | 809 | Apache-2.0 · 活跃维护 | — |
| [EvoEngine](https://github.com/infinigence/EvoInf-EvoEngine) | 无问芯穹（EvoInf） | 论文名 EngineTailor，面向单模型与单设备的最小完整推理引擎沙箱优化框架。 | 35 | 活跃维护（2026-12 更新） | [![ApxInf#283](https://img.shields.io/badge/ApxInf%23283-open-1f6feb)](https://github.com/infinigence/ApxInf/pull/283) [![ApxInf#284](https://img.shields.io/badge/ApxInf%23284-open-1f6feb)](https://github.com/infinigence/ApxInf/pull/284) |
| [crit](https://github.com/crit-labs/crit) | crit-labs | 面向 Agent 为指定 GPU 与 LLM 构建高性能专用推理引擎的工具包。 | 60 | 活跃维护（2026-12 更新） | — |
| [ApxInf](https://github.com/infinigence/ApxInf) | 无问芯穹 | 基于 Rust、面向具身智能与边缘设备的 Agent 友好型专用推理引擎。 | 174 | 活跃维护（2026-12 更新） | — |
| [JITEngine](https://github.com/skydiscover-ai/jitengine) | UC Berkeley SkyDiscover | 面向特定模型与本地硬件即时生成专用 LLM 服务引擎的实验集合。 | 48 | 维护中（2026-11 更新） | — |

### L1 · 算子层（Kernel 自主优化）

CUDA、Triton、HIP 与 AscendC 底层算子的自动生成、融合与性能压榨。

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [KDA](https://github.com/NVlabs/kda) | NVIDIA NVlabs（联合 MIT-HAN-Lab） | Kernel Design Agents，大规模并行自主优化 CUDA 算子的标杆框架。 | 2000 | Apache-2.0 · 活跃维护 | — |
| [ForgeKernel](https://github.com/OpenBMB/ForgeKernel) | OpenBMB | 具备课程学习与跨算子知识库的自进化 GPU/NPU Kernel Agent。 | 378 | Apache-2.0 · 维护中 | — |
| [EvoKernel](https://github.com/infinigence/EvoInf-EvoKernel) | 无问芯穹（EvoInf） | 隔离工作区驱动、支持跨任务共享记忆的编码 Agent 算子优化框架。 | 49 | 早期活跃（2026-12 开源） | — |
| [CAKE2](https://gitcode.com/cann/cannbot/tree/master/plugins-community/collaborative-agent-kernel-evolution) | 华为 CANN 社区 | Collaborative Agent Kernel Evolution 2，面向昇腾 NPU 的协作进化算子生成插件。 | — | 活跃维护（2026-12 更新） | — |
| [KernelAgent](https://github.com/meta-pytorch/KernelAgent) | Meta PyTorch | 将 PyTorch 程序自动转为高性能 Triton Kernel 的硬件引导多智能体系统。 | 666 | 维护放缓（2026-07 更新） | — |
| [AKO4X](https://github.com/TongmingLAIC/AKO4X) | TongmingLAIC | 支持「改进改进者」的闭环多智能体算子优化系统。 | 89 | 维护中（2026-09 更新） | — |

### 跨层独立评测与比较

以硬件性能上限（SOL）、同预算公平对比、正确性检查与防作弊验证，作为全栈裁判。

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [OpenRSI AI Infra Bench](https://github.com/OpenRSI-Foundation/OpenRSI-AI-Infra-Bench) | OpenRSI Foundation | 面向多模态语音推理流水线的端到端基础设施优化基准。 | 43 | 活跃维护（2026-12 更新） | [![sglang-omni#3136](https://img.shields.io/badge/sglang--omni%233136-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/3136) [![sglang-omni#3071](https://img.shields.io/badge/sglang--omni%233071-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/3071) [![sglang-omni#2901](https://img.shields.io/badge/sglang--omni%232901-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2901) [![sglang-omni#2881](https://img.shields.io/badge/sglang--omni%232881-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2881) [![sglang-omni#2859](https://img.shields.io/badge/sglang--omni%232859-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2859) [![sglang-omni#2779](https://img.shields.io/badge/sglang--omni%232779-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2779) |
| [InferenceBench](https://github.com/aisa-group/InferenceBench) | AISA Group | 考察 Agent 从零部署并端到端优化 OpenAI 兼容推理服务的实战基准。 | 60 | 活跃维护（2026-12 更新） | — |
| [AgentKernelArena](https://github.com/AMD-AGI/AgentKernelArena) | AMD AGI | 面向完整 Agent 算子工作流与泛化能力的大规模评测竞技场。 | 133 | 活跃维护（2026-12 更新） | — |
| [FlashInfer Bench](https://github.com/flashinfer-ai/flashinfer-bench) | FlashInfer 社区 | 打通算子生成、标准化评测与生产部署的闭环基准框架。 | 319 | 活跃维护 · MLSys 2026 官方 | — |
| [HLS](https://github.com/humanityslastsystem/hls) | University of Washington / Stanford | Humanity's Last System，考验 Agent 从零构建推理引擎的超长周期极限基准。 | 19 | 较新基准（2026-11 更新） | — |
| [SOL-ExecBench](https://github.com/nvidia/sol-execbench) | NVIDIA Research | 以硬件理论上限（Speed of Light）为核心标尺的 CUDA 算子评测基准。 | 362 | 活跃维护（2026-12 更新） | — |

## 使用与共建指南

- 交互浏览与筛选：打开 [在线交互全景站](https://tom-zju.github.io/awesome-ai-infer-rsi/)，可按层级、硬件、引擎和已合入上游 PR 查看项目。
- 贡献流程：阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。新增项目或补充上游 PR 时，只改 `data/projects.yaml`，再运行生成脚本。
- 结构化提交：使用 [提交项目 / 上游 PR](https://github.com/tom-zju/awesome-ai-infer-rsi/issues/new?template=submit-project.yml) Issue 表单，维护者核验后写入目录。

本地生成 README 与站点数据：

```bash
npm install
node scripts/sync_metrics.mjs    # 可选，需要网络；GITHUB_TOKEN 可提高限额
node scripts/generate_readme.mjs
npm install --prefix web
npm run build --prefix web
```

站点使用 Vite `base: "/awesome-ai-infer-rsi/"`，以便 GitHub Pages 正确解析静态资源。前端数据来自构建期打包的 `web/src/data/projects.generated.json`，运行时不再请求 GitHub API。

核心约定：

1. 只改 `data/projects.yaml`，不要手改本 README 或 `projects.generated.json`。
2. 仓库链接、论文与上游 PR 必须可公开核验，禁止虚构条目。
3. 提交 PR 前运行 `node scripts/generate_readme.mjs`，把生成结果一并纳入变更。

## 许可

列表与站点内容用于导航与研究索引。各项目版权与许可证归原仓库所有。

