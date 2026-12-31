#!/usr/bin/env node
/**
 * Generate root README.md and web/src/data/projects.generated.json
 * from data/projects.yaml (+ optional data/metrics.json).
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const YAML_PATH = resolve(ROOT, "data/projects.yaml");
const METRICS_PATH = resolve(ROOT, "data/metrics.json");
const README_PATH = resolve(ROOT, "README.md");
const WEB_DATA_PATH = resolve(ROOT, "web/src/data/projects.generated.json");

const LAYER_ORDER = ["L4", "L3A", "L3B", "L2", "L1"];

const LAYER_HEADINGS = {
  L4: "L3 · 服务系统层（推理服务与系统自主优化）",
  L3A: "L2 · 推理引擎层 · 路线 A（现有推理引擎自主优化）",
  L3B: "L2 · 推理引擎层 · 路线 B（专用推理引擎自主生成）",
  L2: "L1 · 算子层（Kernel 自主优化）",
  L1: "跨层独立评测与比较",
};

const LAYER_INTROS = {
  L4: "集群调度、服务编排、PD 分离与系统配置仿真，覆盖在线推理服务与 RL 训推协同。",
  L3A: "围绕 vLLM、SGLang、CANN 等主流框架做插件开发，或把优化结果作为 PR 提交上游。",
  L3B: "针对特定模型与硬件，跳过通用框架开销，自动合成专用推理引擎。",
  L2: "CUDA、Triton、HIP 与 AscendC 底层算子的自动生成、融合与性能压榨。",
  L1: "以硬件性能上限（SOL）、同预算公平对比、正确性检查与防作弊验证，作为全栈裁判。",
};

async function readJsonIfExists(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

function escapeCell(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\n/g, " ");
}

function formatStars(metrics) {
  if (!metrics || metrics.skipped) return "—";
  if (typeof metrics.stars === "number") return String(metrics.stars);
  return "—";
}

function liveStatus(project, metrics) {
  if (metrics?.archived) return "已归档";
  return project.statusNote || "—";
}

function prBadge(status) {
  const s = String(status || "").toUpperCase();
  if (s === "MERGED") return "merged";
  if (s === "OPEN") return "open";
  if (s === "CLOSED") return "closed";
  return s.toLowerCase() || "unknown";
}

/** Escape shields.io static-badge segments: `-` → `--`, `_` → `__`. */
function escapeShieldsSegment(text) {
  return String(text ?? "")
    .replace(/_/g, "__")
    .replace(/-/g, "--");
}

function shieldsBadgeUrl(label, message, color) {
  return `https://img.shields.io/badge/${encodeURIComponent(escapeShieldsSegment(label))}-${encodeURIComponent(escapeShieldsSegment(message))}-${color}`;
}

function formatSyncTimeUtc8(iso) {
  if (!iso) return "尚未同步";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")} UTC+8`;
}

function renderPrCell(project, metrics) {
  const prs = project.upstreamPrs || [];
  if (!prs.length) return "—";
  return prs
    .map((pr) => {
      const live = metrics?.upstreamPrs?.[pr.url];
      const status = live?.status || pr.status;
      const color = status === "MERGED" ? "2ea44f" : status === "OPEN" ? "1f6feb" : "6e7781";
      const badge = shieldsBadgeUrl(pr.label, prBadge(status), color);
      return `[![${pr.label}](${badge})](${pr.url})`;
    })
    .join(" ");
}

function mergeProject(project, metricsDoc) {
  const live = metricsDoc?.projects?.[project.id] || null;
  const upstreamPrs = (project.upstreamPrs || []).map((pr) => {
    const livePr = metricsDoc?.upstreamPrs?.[pr.url];
    return {
      ...pr,
      status: livePr?.status || pr.status,
      liveStatus: livePr?.status || null,
      merged: livePr?.merged ?? pr.status === "MERGED",
      title: livePr?.title || null,
    };
  });
  return {
    ...project,
    hardware: project.hardware || [],
    engines: project.engines || [],
    upstreamPrs,
    metrics: live
      ? {
          host: live.host || null,
          stars: typeof live.stars === "number" ? live.stars : null,
          pushedAt: live.pushedAt || null,
          archived: Boolean(live.archived),
          license: live.license || null,
          skipped: Boolean(live.skipped),
          htmlUrl: live.htmlUrl || project.repoUrl,
          fetchedAt: live.fetchedAt || null,
        }
      : {
          host: null,
          stars: null,
          pushedAt: null,
          archived: false,
          license: null,
          skipped: false,
          htmlUrl: project.repoUrl,
          fetchedAt: null,
        },
  };
}

function renderReadme(doc, projects, metricsDoc) {
  const meta = doc.meta || {};
  const pages = meta.pages || "https://tom-zju.github.io/awesome-ai-infer-rsi/";
  const repo = meta.repo || "https://github.com/tom-zju/awesome-ai-infer-rsi";
  const generatedAt = formatSyncTimeUtc8(metricsDoc?.generatedAt);

  const issueForm = `${repo}/issues/new?template=submit-project.yml`;
  const syncBadge = `${repo}/actions/workflows/daily-sync.yml/badge.svg`;
  const syncUrl = `${repo}/actions/workflows/daily-sync.yml`;

  const lines = [];
  lines.push("# AI Infer RSI 技术全景");
  lines.push("");
  lines.push(
    [
      `[![在线交互全景站](${shieldsBadgeUrl("在线交互全景站", "GitHub Pages", "0b6bcb")})](${pages})`,
      `[![收录项目数](${shieldsBadgeUrl("收录项目", String(projects.length), "1f6feb")})](#分类项目)`,
      `[![License](${shieldsBadgeUrl("License", "各项目自有", "6e7781")})](#许可)`,
      `[![自动同步状态](${syncBadge})](${syncUrl})`,
    ].join(" "),
  );
  lines.push("");
  lines.push(
    "AI Infer RSI（AI Inference Recursive Self-Improvement，AI 推理递归自我改进）收录可核验的开源项目，把推理服务、引擎、算子与跨层评测连成可对照的技术全景。系统优化盯住推理性能与质量；递归改进则要求优化器在新任务上继续变强。",
  );
  lines.push("");
  lines.push("> 「系统优化关注推理性能与质量，递归改进关注优化器在新任务上的表现。」");
  lines.push("");
  lines.push("> [!NOTE]");
  lines.push(
    `> - **在线交互全景站**：[打开 GitHub Pages 站点](${pages})（支持按层级、硬件、引擎与上游 PR 筛选，点击项目可查看完整技术档案与架构闭环图）`,
  );
  lines.push("> - **单一事实来源**：全部条目与技术档案统一维护在 [`data/projects.yaml`](data/projects.yaml)");
  lines.push(
    `> - **每日自动同步**：Stars 与上游 PR 状态由 [GitHub Actions](${syncUrl}) 每日刷新（最近同步：\`${generatedAt}\`）`,
  );
  lines.push("");
  lines.push("![AI Infer RSI 技术全景图](assets/ai-infer-rsi-panorama.png)");
  lines.push("");
  lines.push("## 全景架构解读");
  lines.push("");
  lines.push(
    "全景图左侧是 **三层推理优化栈 + 跨层独立评测**，右侧是贯穿全栈的 **RSI 共性技术体系**。每一层都在真实负载上改进推理系统；右侧闭环再把这些经验沉淀下来，用来改进优化器本身。",
  );
  lines.push("");
  lines.push("### 三层推理优化栈 + 跨层独立评测");
  lines.push("");
  lines.push("| 层级 | 名称 | 关注点 |");
  lines.push("| --- | --- | --- |");
  lines.push("| **L3** | 服务系统层 | 推理服务与系统自主优化：集群调度、服务编排、PD 分离与系统配置仿真，覆盖在线推理服务与 RL 训推协同。 |");
  lines.push("| **L2** | 推理引擎层 | 双路线并进。**路线 A · 现有推理引擎自主优化**：围绕 vLLM、SGLang、CANN 等主流框架做插件开发或向上游提交 PR。**路线 B · 专用推理引擎自主生成**：针对特定模型与硬件，跳过通用框架开销，自动合成专用推理引擎。 |");
  lines.push("| **L1** | 算子层 | Kernel 自主优化：CUDA、Triton、HIP 与 AscendC 底层算子的自动生成、融合与性能压榨。 |");
  lines.push("| **跨层** | 独立评测与比较 | 以硬件性能上限（SOL）、同预算公平对比、正确性检查与防作弊验证作为全栈裁判。 |");
  lines.push("");
  lines.push("### RSI 共性技术体系：双闭环");
  lines.push("");
  lines.push("右侧把优化过程拆成两个闭环。一阶闭环改进推理系统本身；二阶闭环改进优化器，并用相同预算在新任务上验证改进是否成立。");
  lines.push("");
  lines.push("**闭环一 · 推理系统自主优化闭环（1 阶）**");
  lines.push("");
  lines.push("1. **Profiling 与瓶颈诊断**：定位瓶颈，估算优化收益。");
  lines.push("2. **Agent 规划与任务编排**：拆解任务，协调多个智能体。");
  lines.push("3. **搜索算法与进化策略**：生成候选方案，择优迭代。");
  lines.push("4. **内部评测与验收**：验证正确性与性能，按需回退。");
  lines.push("");
  lines.push("**闭环二 · 优化器自我改进闭环（2 阶）**");
  lines.push("");
  lines.push("5. **Memory 与知识积累**：积累专家知识，跨任务复用经验。");
  lines.push("6. **Harness 自我进化**：改进工具、技能与工作流。");
  lines.push("7. **递归自我改进**：让新一代优化器继续改进自身。核心准绳是 **用相同预算在新任务上验证改进**。");
  lines.push("");
  lines.push(
    `[在线交互全景站](${pages}) 提供可点击的项目节点、五要素详情卡片、v1.2 完整技术档案与架构闭环图，并支持按层级、硬件、引擎与已合入上游 PR 筛选。`,
  );
  lines.push("");
  lines.push("## 为什么值得关注");
  lines.push("");
  lines.push(
    "推理成本、时延与输出质量已经决定大模型能否稳定上线。越来越多的工作开始让 Agent 自己做 Profiling、改引擎、写 Kernel，再把结果送回评测。本仓库把分散在论文、开源仓库与上游引擎中的项目收成一张可对照的全景图，便于按层级、硬件生态和已合入 PR 做选型。",
  );
  lines.push("");
  lines.push("## 选型与收录标准");
  lines.push("");
  lines.push("收录遵循可核验、可对照、可追踪的原则：");
  lines.push("");
  lines.push("1. **只收录可核验开源仓库**：仓库链接、论文与上游 PR 必须能公开打开。");
  lines.push("2. **明确标注硬件生态与适配引擎**：硬件标签覆盖 `NVIDIA`、`AMD`、`华为昇腾`、`Apple`、`国产加速卡` 与 `跨平台`；引擎标签覆盖 `vLLM`、`SGLang`、`PyTorch`、`FlashInfer`、`Megatron-LM` 与 `CANN`。");
  lines.push("3. **重点追踪已合入上游的真实 PR**：表格中的上游 PR 徽章来自公开 GitHub 记录，并由每日同步刷新状态。");
  lines.push("4. **通过 GitHub Actions 每日自动同步仓库活跃状态**：Stars、归档状态与 PR 状态会更新。纯口号项目，以及已归档停更的死链，不进入列表。");
  lines.push("");
  lines.push("选型时可先看全景图定位层级，再在对应表格里比较机构、Stars、维护状态与已合入上游 PR。需要交互筛选时，请使用在线全景站。");
  lines.push("");
  lines.push("## 分类项目");
  lines.push("");
  lines.push("下列表格按全景图层级排列。项目名链到开源仓库；上游 PR 列给出已核验的公开链接与当前状态。");
  lines.push("");

  for (const layer of LAYER_ORDER) {
    const group = projects.filter((p) => p.layer === layer);
    lines.push(`### ${LAYER_HEADINGS[layer]}`);
    lines.push("");
    lines.push(LAYER_INTROS[layer]);
    lines.push("");
    lines.push("| 项目 | 机构 | 定位 | Stars | 状态 | 上游 PR |");
    lines.push("| --- | --- | --- | ---: | --- | --- |");
    for (const p of group) {
      const name = `[${escapeCell(p.name)}](${p.repoUrl})`;
      lines.push(
        `| ${name} | ${escapeCell(p.org)} | ${escapeCell(p.positioning)} | ${formatStars(p.metrics)} | ${escapeCell(liveStatus(p, p.metrics))} | ${renderPrCell(p, metricsDoc)} |`,
      );
    }
    lines.push("");
  }

  lines.push("## 使用与共建指南");
  lines.push("");
  lines.push(`- 交互浏览与筛选：打开 [在线交互全景站](${pages})，可按层级、硬件、引擎和已合入上游 PR 查看项目。`);
  lines.push("- 贡献流程：阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。新增项目或补充上游 PR 时，只改 `data/projects.yaml`，再运行生成脚本。");
  lines.push(`- 结构化提交：使用 [提交项目 / 上游 PR](${issueForm}) Issue 表单，维护者核验后写入目录。`);
  lines.push("");
  lines.push("本地生成 README 与站点数据：");
  lines.push("");
  lines.push("```bash");
  lines.push("npm install");
  lines.push("node scripts/sync_metrics.mjs    # 可选，需要网络；GITHUB_TOKEN 可提高限额");
  lines.push("node scripts/generate_readme.mjs");
  lines.push("npm install --prefix web");
  lines.push("npm run build --prefix web");
  lines.push("```");
  lines.push("");
  lines.push("站点使用 Vite `base: \"/awesome-ai-infer-rsi/\"`，以便 GitHub Pages 正确解析静态资源。前端数据来自构建期打包的 `web/src/data/projects.generated.json`，运行时不再请求 GitHub API。");
  lines.push("");
  lines.push("核心约定：");
  lines.push("");
  lines.push("1. 只改 `data/projects.yaml`，不要手改本 README 或 `projects.generated.json`。");
  lines.push("2. 仓库链接、论文与上游 PR 必须可公开核验，禁止虚构条目。");
  lines.push("3. 提交 PR 前运行 `node scripts/generate_readme.mjs`，把生成结果一并纳入变更。");
  lines.push("");
  lines.push("## 许可");
  lines.push("");
  lines.push("列表与站点内容用于导航与研究索引。各项目版权与许可证归原仓库所有。");
  lines.push("");
  return `${lines.join("\n")}\n`;
}

async function main() {
  const raw = await readFile(YAML_PATH, "utf8");
  const doc = YAML.parse(raw);
  const metricsDoc = await readJsonIfExists(METRICS_PATH);
  const projects = (doc.projects || []).map((p) => mergeProject(p, metricsDoc));

  if (projects.length !== 27) {
    console.warn(`expected 27 projects, found ${projects.length}`);
  }

  for (const project of projects) {
    const arch = project.architecture || {};
    const nodes = arch.nodes || [];
    const mainCount = nodes.filter((node) => node.stage === "main").length;
    const supportCount = nodes.filter((node) => node.stage === "support").length;
    if (!project.coreIdea || !project.features || !project.differentiator || !arch.summary) {
      console.warn(`missing dossier fields: ${project.id}`);
    }
    if (nodes.length < 5 || nodes.length > 6 || mainCount !== 4 || supportCount < 1 || supportCount > 2) {
      console.warn(`architecture shape unexpected: ${project.id}`);
    }
  }

  const previous = await readJsonIfExists(WEB_DATA_PATH);
  const payload = {
    generatedAt: metricsDoc?.generatedAt || previous?.generatedAt || new Date().toISOString(),
    metricsGeneratedAt: metricsDoc?.generatedAt || null,
    meta: doc.meta || {},
    layers: doc.layers || [],
    projects,
  };

  await mkdir(dirname(WEB_DATA_PATH), { recursive: true });
  await writeFile(README_PATH, renderReadme(doc, projects, metricsDoc), "utf8");
  await writeFile(WEB_DATA_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`wrote ${README_PATH}`);
  console.log(`wrote ${WEB_DATA_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
