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
  architecture:        # 闭环架构小图，固定 4 个节点
    nodes:
      - { id: n1, label: 负载剖析, sublabel: 瓶颈定位, role: input }
      - { id: n2, label: 搜索优化, sublabel: 框架或 Kernel, role: optimizer }
      - { id: n3, label: 验收门禁, sublabel: 精度与性能, role: verifier }
      - { id: n4, label: 结果交付, sublabel: 知识或上游, role: output }
    feedbackLoop: { from: n3, to: n2, label: 失败回滚 · 通过沉淀并驱动下一轮 }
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
