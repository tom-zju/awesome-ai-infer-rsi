# Awesome AI Infer RSI

> AI Inference Recursive Self-Improvement（AI 推理递归自我改进）中文开源精选：把推理服务、引擎、算子与评测连成可自我进化的闭环。

- 交互式网站：[https://tom-zju.github.io/awesome-ai-infer-rsi/](https://tom-zju.github.io/awesome-ai-infer-rsi/)
- 源仓库：[https://github.com/tom-zju/awesome-ai-infer-rsi](https://github.com/tom-zju/awesome-ai-infer-rsi)
- 项目数量：**27**（已核验）
- 指标同步：2026-12-31 07:46:52 UTC

![AI Infer RSI 四层闭环架构](assets/architecture.png)

本仓库同时提供 **GitHub Awesome 列表** 与 **可交互静态站点**。所有条目以 [`data/projects.yaml`](data/projects.yaml) 为单一事实来源；Stars 与上游 PR 状态由 GitHub Actions 每日同步。

## 什么是 AI Infer RSI

AI Infer RSI 指推理基础设施在真实负载反馈下的递归自我改进：系统先 Profiling 与诊断，再沉淀记忆与知识，随后搜索/进化优化策略，最后连 Harness 本身也可以被改进。评测层把加速结果送回上层，形成闭环。

## 四层架构

| 层级 | 名称 | 角色 |
| --- | --- | --- |
| **L4** | 服务系统层 | 在线调度、资源编排、生产推理服务与 RL 训推基础设施 |
| **L3A** | 推理引擎层 · 路线 A | 优化现有引擎（vLLM / SGLang / CANN 等），存量演进 |
| **L3B** | 推理引擎层 · 路线 B | 针对模型与硬件自主生成专用推理引擎 |
| **L2** | 算子层 | Kernel / Triton / AscendC 等底层算子的自动设计与进化 |
| **L1** | 评测验证层 | 正确性门禁、保留集、Speed-of-Light 与端到端服务基准 |

右侧闭环为 **RSI 自进化引擎**：`STAGE 01 Profiling 与反馈诊断` → `STAGE 02 Memory 与知识沉淀` → `STAGE 03 搜索与进化策略` → `STAGE 04 Harness 自我进化`，由 L1 评测反馈自底向上回流到 L2 / L3 / L4。

网站首页提供 16:9 交互架构图，可点击项目节点查看五要素详情卡片，并导出 SVG / 高清 PNG。每个项目还可打开技术档案抽屉，查看闭环架构小图与结构化深潜字段。

## L4 · 推理服务与系统优化

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [EvolvingInfra](https://github.com/mit-han-lab/EvolvingInfra) | MIT-HAN-Lab | 面向多智能体推理负载的在线自适应服务系统框架。 | 472 | 持续维护（2026-12 更新） | — |
| [RedRSI-Serve](https://github.com/redai-studio/RedRSI-Serve) | 小红书（RAI Studio） | 面向生产环境 LLM/VLM 推理服务的多智能体 Infra RSI 系统。 | 165 | Apache-2.0 · 活跃维护 | — |
| [RedRSI-RL](https://github.com/redai-studio/RedRSI-RL) | 小红书（RAI Studio） | 面向后训练与 RL 基础设施（含 SGLang Rollout 推理采样）的递归自我改进框架。 | 35 | Apache-2.0 · 活跃维护 | — |
| [AISimulate](https://github.com/ai-dynamo/aisimulate) | NVIDIA（AI Dynamo） | AIConfigurator 的继任项目，用于大规模推理部署的仿真建模与并行配置优化。 | 191 | 活跃维护（2026-12 更新） | — |

## L3A · 现有推理引擎优化

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [Hyperloom](https://github.com/AMD-AGI/Hyperloom) | AMD AGI | 端到端自动优化现有主流推理引擎的多智能体 Harness。 | 366 | 高频维护（2026-12 更新） | [![sglang#41071](https://img.shields.io/badge/sglang%2341071-merged-2ea44f)](https://github.com/sgl-project/sglang/pull/41071) [![vllm#58539](https://img.shields.io/badge/vllm%2358539-merged-2ea44f)](https://github.com/vllm-project/vllm/pull/58539) |
| [InferRSI](https://github.com/InferMatrixLab/InferRSI) | InferMatrixLab | 通用型跨硬件推理优化 RSI 引擎。 | 339 | 高频维护（2026-12 更新） | [![vllm-omni#9827](https://img.shields.io/badge/vllm-omni%239827-merged-2ea44f)](https://github.com/vllm-project/vllm-omni/pull/9827) [![vllm-omni#8729](https://img.shields.io/badge/vllm-omni%238729-merged-2ea44f)](https://github.com/vllm-project/vllm-omni/pull/8729) |
| [GEAK V5](https://github.com/AMD-AGI/GEAK) | AMD AGI | 从请求调度到关键路径 Kernel 的全栈 LLM 服务自进化优化系统。 | 242 | 活跃维护（2026-12 更新） | — |
| [ResearchBoost-Agent](https://github.com/DAGroup-PKU/ResearchBoost-Agent) | 北京大学 DAGroup | 面向 AI 训练与推理代码的自主剖析、优化与严格验收 Agent。 | 746 | 活跃维护（2026-12 更新） | — |
| [EvoInfer](https://github.com/infinigence/EvoInf-EvoInfer) | 无问芯穹（EvoInf） | 面向 vLLM 与 SGLang 的插件化端到端自动优化参考框架。 | 38 | 早期活跃（v0.0.1） | — |
| [CANNBot](https://gitcode.com/cann/cannbot) | 华为 CANN 社区 | 昇腾 NPU 的官方 Infra 智能体层，覆盖算子开发、模型迁移与推理优化。 | — | CANN Open License 2.0 · 活跃 | — |

## L3B · 专用推理引擎自主生成

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [SkyDiscover / SkySynth](https://github.com/skydiscover-ai/skydiscover) | UC Berkeley SkyDiscover | 集通用进化发现（EvoX）、系统优化（SkyOpt）与专用引擎合成（SkySynth）于一体的开源平台。 | 808 | Apache-2.0 · 活跃维护 | — |
| [EvoEngine](https://github.com/infinigence/EvoInf-EvoEngine) | 无问芯穹（EvoInf） | 论文名 EngineTailor，面向单模型与单设备的最小完整推理引擎沙箱优化框架。 | 34 | 活跃维护（2026-12 更新） | [![ApxInf#283](https://img.shields.io/badge/ApxInf%23283-open-1f6feb)](https://github.com/infinigence/ApxInf/pull/283) [![ApxInf#284](https://img.shields.io/badge/ApxInf%23284-open-1f6feb)](https://github.com/infinigence/ApxInf/pull/284) |
| [crit](https://github.com/crit-labs/crit) | crit-labs | 面向 Agent 为指定 GPU 与 LLM 构建高性能专用推理引擎的工具包。 | 60 | 活跃维护（2026-12 更新） | — |
| [ApxInf](https://github.com/infinigence/ApxInf) | 无问芯穹 | 基于 Rust、面向具身智能与边缘设备的 Agent 友好型专用推理引擎。 | 173 | 活跃维护（2026-12 更新） | — |
| [JITEngine](https://github.com/skydiscover-ai/jitengine) | UC Berkeley SkyDiscover | 面向特定模型与本地硬件即时生成专用 LLM 服务引擎的实验集合。 | 48 | 维护中（2026-11 更新） | — |

## L2 · 算子优化（Kernel）

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [KDA](https://github.com/NVlabs/kda) | NVIDIA NVlabs（联合 MIT-HAN-Lab） | Kernel Design Agents，大规模并行自主优化 CUDA 算子的标杆框架。 | 1993 | Apache-2.0 · 活跃维护 | — |
| [ForgeKernel](https://github.com/OpenBMB/ForgeKernel) | OpenBMB | 具备课程学习与跨算子知识库的自进化 GPU/NPU Kernel Agent。 | 377 | Apache-2.0 · 维护中 | — |
| [EvoKernel](https://github.com/infinigence/EvoInf-EvoKernel) | 无问芯穹（EvoInf） | 隔离工作区驱动、支持跨任务共享记忆的编码 Agent 算子优化框架。 | 48 | 早期活跃（2026-12 开源） | — |
| [CAKE2](https://gitcode.com/cann/cannbot/tree/master/plugins-community/collaborative-agent-kernel-evolution) | 华为 CANN 社区 | Collaborative Agent Kernel Evolution 2，面向昇腾 NPU 的协作进化算子生成插件。 | — | 活跃维护（2026-12 更新） | — |
| [KernelAgent](https://github.com/meta-pytorch/KernelAgent) | Meta PyTorch | 将 PyTorch 程序自动转为高性能 Triton Kernel 的硬件引导多智能体系统。 | 664 | 维护放缓（2026-07 更新） | — |
| [AKO4X](https://github.com/TongmingLAIC/AKO4X) | TongmingLAIC | 支持「改进改进者」的闭环多智能体算子优化系统。 | 89 | 维护中（2026-09 更新） | — |

## L1 · 推理评测系统

| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |
| --- | --- | --- | ---: | --- | --- |
| [OpenRSI AI Infra Bench](https://github.com/OpenRSI-Foundation/OpenRSI-AI-Infra-Bench) | OpenRSI Foundation | 面向多模态语音推理流水线的端到端基础设施优化基准。 | 43 | 活跃维护（2026-12 更新） | [![sglang-omni#3136](https://img.shields.io/badge/sglang-omni%233136-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/3136) [![sglang-omni#3071](https://img.shields.io/badge/sglang-omni%233071-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/3071) [![sglang-omni#2901](https://img.shields.io/badge/sglang-omni%232901-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2901) [![sglang-omni#2881](https://img.shields.io/badge/sglang-omni%232881-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2881) [![sglang-omni#2859](https://img.shields.io/badge/sglang-omni%232859-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2859) [![sglang-omni#2779](https://img.shields.io/badge/sglang-omni%232779-merged-2ea44f)](https://github.com/sgl-project/sglang-omni/pull/2779) |
| [InferenceBench](https://github.com/aisa-group/InferenceBench) | AISA Group | 考察 Agent 从零部署并端到端优化 OpenAI 兼容推理服务的实战基准。 | 60 | 活跃维护（2026-12 更新） | — |
| [AgentKernelArena](https://github.com/AMD-AGI/AgentKernelArena) | AMD AGI | 面向完整 Agent 算子工作流与泛化能力的大规模评测竞技场。 | 133 | 活跃维护（2026-12 更新） | — |
| [FlashInfer Bench](https://github.com/flashinfer-ai/flashinfer-bench) | FlashInfer 社区 | 打通算子生成、标准化评测与生产部署的闭环基准框架。 | 319 | 活跃维护 · MLSys 2026 官方 | — |
| [HLS](https://github.com/humanityslastsystem/hls) | University of Washington / Stanford | Humanity's Last System，考验 Agent 从零构建推理引擎的超长周期极限基准。 | 19 | 较新基准（2026-11 更新） | — |
| [SOL-ExecBench](https://github.com/nvidia/sol-execbench) | NVIDIA Research | 以硬件理论上限（Speed of Light）为核心标尺的 CUDA 算子评测基准。 | 362 | 活跃维护（2026-12 更新） | — |

## 硬件与引擎覆盖

筛选维度与站点一致：硬件标签包括 `NVIDIA`、`AMD`、`华为昇腾`、`Apple`、`国产加速卡`、`跨平台`；引擎标签包括 `vLLM`、`SGLang`、`PyTorch`、`FlashInfer`、`Megatron-LM`、`CANN`。

## 本地开发

```bash
npm install
node scripts/sync_metrics.mjs    # 可选，需要网络；GITHUB_TOKEN 可提高限额
node scripts/generate_readme.mjs
npm install --prefix web
npm run build --prefix web
```

站点使用 Vite `base: "/awesome-ai-infer-rsi/"`，以便 GitHub Pages 正确解析静态资源。前端数据来自构建期打包的 `web/src/data/projects.generated.json`，运行时不再请求 GitHub API。

## 贡献

欢迎补充经过核验的项目或上游 PR。请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，或使用 [提交项目 / 上游 PR](.github/ISSUE_TEMPLATE/submit-project.yml) Issue 表单。

核心约定：

1. 只改 `data/projects.yaml`，不要手改本 README 或 `projects.generated.json`。
2. 仓库链接、论文与上游 PR 必须可公开核验，禁止虚构条目。
3. 提交 PR 前运行 `node scripts/generate_readme.mjs`，把生成结果一并纳入变更。

## 许可

列表与站点内容用于导航与研究索引。各项目版权与许可证归原仓库所有。

