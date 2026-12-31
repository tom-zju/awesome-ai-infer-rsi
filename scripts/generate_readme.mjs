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
  L4: "L4 · 推理服务与系统优化",
  L3A: "L3A · 现有推理引擎优化",
  L3B: "L3B · 专用推理引擎自主生成",
  L2: "L2 · 算子优化（Kernel）",
  L1: "L1 · 推理评测系统",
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

function formatPushed(metrics) {
  if (!metrics?.pushedAt) return "—";
  return metrics.pushedAt.slice(0, 10);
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

function renderPrCell(project, metrics) {
  const prs = project.upstreamPrs || [];
  if (!prs.length) return "—";
  return prs
    .map((pr) => {
      const live = metrics?.upstreamPrs?.[pr.url];
      const status = live?.status || pr.status;
      const color = status === "MERGED" ? "2ea44f" : status === "OPEN" ? "1f6feb" : "6e7781";
      const badge = `https://img.shields.io/badge/${encodeURIComponent(pr.label)}-${prBadge(status)}-${color}`;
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
  const generatedAt = metricsDoc?.generatedAt
    ? metricsDoc.generatedAt.replace("T", " ").replace(/\.\d+Z$/, " UTC")
    : "尚未同步";

  const lines = [];
  lines.push("# Awesome AI Infer RSI");
  lines.push("");
  lines.push("> AI Inference Recursive Self-Improvement（AI 推理递归自我改进）中文开源精选：把推理服务、引擎、算子与评测连成可自我进化的闭环。");
  lines.push("");
  lines.push(`- 交互式网站：[${pages}](${pages})`);
  lines.push(`- 源仓库：[${repo}](${repo})`);
  lines.push(`- 项目数量：**${projects.length}**（已核验）`);
  lines.push(`- 指标同步：${generatedAt}`);
  lines.push("");
  lines.push("本仓库同时提供 **GitHub Awesome 列表** 与 **可交互静态站点**。所有条目以 [`data/projects.yaml`](data/projects.yaml) 为单一事实来源；Stars、最近推送与上游 PR 状态由 GitHub Actions 每日同步。");
  lines.push("");
  lines.push("## 什么是 AI Infer RSI");
  lines.push("");
  lines.push("AI Infer RSI 指推理基础设施在真实负载反馈下的递归自我改进：系统先 Profiling 与诊断，再沉淀记忆与知识，随后搜索/进化优化策略，最后连 Harness 本身也可以被改进。评测层把加速结果送回上层，形成闭环。");
  lines.push("");
  lines.push("## 四层架构");
  lines.push("");
  lines.push("| 层级 | 名称 | 角色 |");
  lines.push("| --- | --- | --- |");
  lines.push("| **L4** | 服务系统层 | 在线调度、资源编排、生产推理服务与 RL 训推基础设施 |");
  lines.push("| **L3A** | 推理引擎层 · 路线 A | 优化现有引擎（vLLM / SGLang / CANN 等），存量演进 |");
  lines.push("| **L3B** | 推理引擎层 · 路线 B | 针对模型与硬件自主生成专用推理引擎 |");
  lines.push("| **L2** | 算子层 | Kernel / Triton / AscendC 等底层算子的自动设计与进化 |");
  lines.push("| **L1** | 评测验证层 | 正确性门禁、保留集、Speed-of-Light 与端到端服务基准 |");
  lines.push("");
  lines.push("右侧闭环为 **RSI 自进化引擎**：`STAGE 01 Profiling 与反馈诊断` → `STAGE 02 Memory 与知识沉淀` → `STAGE 03 搜索与进化策略` → `STAGE 04 Harness 自我进化`，由 L1 评测反馈自底向上回流到 L2 / L3 / L4。");
  lines.push("");
  lines.push("网站首页提供 16:9 交互架构图，可点击项目节点查看五要素详情卡片，并导出 SVG / 高清 PNG。");
  lines.push("");

  for (const layer of LAYER_ORDER) {
    const group = projects.filter((p) => p.layer === layer);
    lines.push(`## ${LAYER_HEADINGS[layer]}`);
    lines.push("");
    lines.push("| 项目 | 机构 | 定位 | Stars | 最近推送 | 状态 | 上游 PR |");
    lines.push("| --- | --- | --- | ---: | --- | --- | --- |");
    for (const p of group) {
      const name = `[${escapeCell(p.name)}](${p.repoUrl})`;
      lines.push(
        `| ${name} | ${escapeCell(p.org)} | ${escapeCell(p.positioning)} | ${formatStars(p.metrics)} | ${formatPushed(p.metrics)} | ${escapeCell(liveStatus(p, p.metrics))} | ${renderPrCell(p, metricsDoc)} |`,
      );
    }
    lines.push("");
  }

  lines.push("## 硬件与引擎覆盖");
  lines.push("");
  lines.push("筛选维度与站点一致：硬件标签包括 `NVIDIA`、`AMD`、`华为昇腾`、`Apple`、`国产加速卡`、`跨平台`；引擎标签包括 `vLLM`、`SGLang`、`PyTorch`、`FlashInfer`、`Megatron-LM`、`CANN`。");
  lines.push("");
  lines.push("## 本地开发");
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
  lines.push("## 贡献");
  lines.push("");
  lines.push("欢迎补充经过核验的项目或上游 PR。请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，或使用 [提交项目 / 上游 PR](.github/ISSUE_TEMPLATE/submit-project.yml) Issue 表单。");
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
