# 贡献指南

感谢关注 **Awesome AI Infer RSI**。本仓库用 [`data/projects.yaml`](data/projects.yaml) 作为单一事实来源：README 与网站数据都由脚本生成。

## 可以贡献什么

- 新增经过公开核验的 AI Infer RSI 相关项目
- 更新已有项目的定位、机制、成绩或维护状态
- 补充已核验的上游 PR（已合并或仍在审核）
- 修正失效链接、机构名称或硬件 / 引擎标签
- 改进交互网站、同步脚本或文档

请不要提交无法打开的仓库、未经证实的 Star 数，或尚未公开的内部项目。

## 新增或修改项目

1. Fork 本仓库并创建分支。
2. 编辑 `data/projects.yaml`，按现有字段追加或更新条目：

```yaml
- id: example-engine
  name: ExampleEngine
  tag: 示例机构
  layer: L3A          # L4 | L3A | L3B | L2 | L1
  layerLabel: L3 现有引擎优化
  org: Example Org
  positioning: 一句话定位。
  mechanism: 核心 RSI 机制或评测防作弊机制。
  ecosystem: 生态与硬件覆盖说明。
  hardware: ["NVIDIA"]
  engines: ["vLLM"]
  results: 可核验的实测成绩或论文信息。
  repoUrl: https://github.com/example/example-engine
  repoLabel: example/example-engine
  statusNote: 活跃维护（2026-12 更新）
  background: 一两句说明项目背景与要解决的核心痛点。
  rsiDepth: 标明一阶优化 / 二阶元进化 / 在线自适应 / 评测基准，并说明是否有跨运行记忆。
  verification: 正确性、性能验收与防作弊机制。
  iterationSpeed: 试验周转与隔离/热更新机制；没有核验数字时不要编造延迟。
  integration: 接入方式、兼容的 Agent/模型与已知许可证。
  limitations: 擅长什么、不做什么。
  references:          # 可选，只收录可公开核验的论文/博客/榜单
    - label: 论文
      url: https://arxiv.org/abs/xxxx.xxxxx
  coreIdea:
    problem: 两三句说明该项目要解决的推理/RSI 瓶颈。
    insight: 两三句说明核心技术主张。
    principles:
      - { title: 机制一, detail: 两三句具体机制。 }
      - { title: 机制二, detail: 两三句具体机制。 }
      - { title: 机制三, detail: 两三句具体机制。 }
  features:
    - { title: 亮点, tag: 架构设计, detail: 两句说明如何工作以及为何重要。 }
  differentiator: 两三句说明与同层项目的差异及选型建议。
  architectureDiagram:   # 可选。有官方原图或定制架构图时填写；缺省则站点回退到通用闭环图
    kind: official       # official | custom-svg
    image: arch/example.png
    caption: 一句话图注。
    sourceLabel: 来源说明
    sourceUrl: https://github.com/example/example-engine
    walkthrough:
      overview: 如何读这张图。
      firstPrinciples:          # 可选。从第一性原理说明架构为何必须长成这样
        lead: 一两句点出该领域不可回避的系统约束。
        constraints:
          - title: 硬约束 1
            detail: 底层瓶颈，以及朴素做法为何失败。
            designResponse: 图中哪一列/哪条环专门打破这条约束。
        takeaway: 因此架构自然拆成这些子系统与闭环。
      loops:
        - name: Loop 1
          order: 1阶内环
          tone: blue
          path: A → B → C
          detail: 闭环深讲。
          whyNeeded: 去掉这一环会怎样。
      zones:
        - { title: 泳道 1, badge: 模块, detail: 子系统解读。 }
      endToEndRun:              # 可选。跟着箭头走完一轮
        scenario: 一个贴合项目领域的真实优化场景。
        steps:
          - { step: "1", actor: 泳道/模块名, action: 这一步发生了什么，以及沿箭头传给下一步的信号。 }
  architecture:
    summary: 一两句概括端到端架构与闭环数据流。
    nodes:            # 5–6 个模块：4 个 main + 1–2 个 support
      - { id: n1, label: 负载剖析, sublabel: 瓶颈定位, role: input, stage: main, detail: 模块职责。 }
      - { id: n2, label: 任务规划, sublabel: 预算与合同, role: planner, stage: main, detail: 模块职责。 }
      - { id: n3, label: 搜索优化, sublabel: 框架或 Kernel, role: optimizer, stage: main, detail: 模块职责。 }
      - { id: n4, label: 验收门禁, sublabel: 精度与性能, role: verifier, stage: main, detail: 模块职责。 }
      - { id: s1, label: 经验记忆, sublabel: 跨运行知识, role: memory, stage: support, detail: 模块职责。 }
    edges:
      - { from: n1, to: n2, label: Trace 与瓶颈定位 }
    feedbackLoop: { from: n4, to: n3, label: 失败回滚, detail: 一阶闭环如何回灌。 }
    # outerLoop 仅用于二阶 RSI 项目
  upstreamPrs:        # 可选
    - label: vllm#12345
      url: https://github.com/vllm-project/vllm/pull/12345
      status: MERGED  # MERGED | OPEN | CLOSED
```

3. 字段说明：
   - `id`：稳定的短横线标识，站点锚点与指标文件都依赖它，新增后不要随意改名。
   - `layer`：`L4` 服务系统、`L3A` 现有引擎优化、`L3B` 专用引擎生成、`L2` 算子、`L1` 评测。
   - `hardware`：使用既有标签，如 `NVIDIA`、`AMD`、`华为昇腾`、`Apple`、`国产加速卡`、`跨平台`。
   - `engines`：使用既有标签，如 `vLLM`、`SGLang`、`PyTorch`、`FlashInfer`、`Megatron-LM`、`CANN`。
   - `upstreamPrs`：只收录能打开的 GitHub PR，并填写当时核验到的状态。
   - `coreIdea` / `features` / `differentiator` / `architecture`：项目技术档案字段。架构图主链路固定 4 个 `stage: main` 模块，另加 1–2 个 `stage: support` 模块；`role` 取 `input | planner | optimizer | memory | verifier | output`。
   - 成绩、论文与加速比必须能在公开仓库、论文或榜单中复核，禁止编造数字。
4. 在仓库根目录生成 README 与站点数据：

```bash
npm install
node scripts/generate_readme.mjs
```

如需刷新 Stars 与 PR 状态：

```bash
GITHUB_TOKEN=你的令牌 node scripts/sync_metrics.mjs
node scripts/generate_readme.mjs
```

5. 本地预览网站：

```bash
npm install --prefix web
npm run dev --prefix web
```

6. 提交 Pull Request，说明核验来源（仓库 README、论文、已合并 PR 链接等）。

## 只更新上游 PR

在对应项目的 `upstreamPrs` 中追加或改状态即可，然后重新运行 `node scripts/generate_readme.mjs`。每日同步工作流会再次核对 GitHub 上的实时状态。

## Issue 表单

如果不方便直接改 YAML，请使用 [提交项目或上游 PR](.github/ISSUE_TEMPLATE/submit-project.yml) 表单，维护者核验后会写入 `data/projects.yaml`。

## 行为准则

讨论请围绕可核验的技术事实。引用成绩时请给出仓库、论文或评测页面，避免无法复核的宣传表述。
