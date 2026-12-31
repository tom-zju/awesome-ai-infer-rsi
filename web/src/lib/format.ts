import type { Project, UpstreamPr } from "../types";

export function formatStars(project: Project): string {
  if (project.metrics.skipped) return "GitCode";
  if (typeof project.metrics.stars === "number") {
    return project.metrics.stars.toLocaleString("zh-CN");
  }
  return "—";
}

export function formatPushed(iso: string | null | undefined): string {
  if (!iso) return "暂无实时推送时间";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function formatSyncTime(iso: string | null | undefined): string {
  if (!iso) return "构建时未附带实时指标";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const utc8 = new Date(date.getTime() + 8 * 3_600_000);
  const year = utc8.getUTCFullYear();
  const month = String(utc8.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc8.getUTCDate()).padStart(2, "0");
  const hour = String(utc8.getUTCHours()).padStart(2, "0");
  const minute = String(utc8.getUTCMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute} UTC+8`;
}

export function activityLabel(project: Project): string {
  if (project.metrics.archived) return "已归档";
  if (project.metrics.skipped) return project.statusNote;
  if (!project.metrics.pushedAt) return project.statusNote;
  const pushed = new Date(project.metrics.pushedAt).getTime();
  const days = Math.max(0, Math.round((Date.now() - pushed) / 86_400_000));
  if (days <= 14) return `近 ${days} 天有更新`;
  if (days <= 60) return `${days} 天前更新`;
  return `${days} 天前更新 · 维护放缓`;
}

export function hasMergedPr(project: Project): boolean {
  return (project.upstreamPrs || []).some((pr) => pr.status === "MERGED");
}

export function mergedPrCount(projects: Project[]): number {
  return projects.reduce(
    (count, project) => count + (project.upstreamPrs || []).filter((pr) => pr.status === "MERGED").length,
    0,
  );
}

export function prTone(status: string): "merged" | "open" | "closed" {
  const s = status.toUpperCase();
  if (s === "MERGED") return "merged";
  if (s === "OPEN") return "open";
  return "closed";
}

export function repoHostLabel(project: Project): string {
  return project.repoUrl.includes("gitcode.com") ? "GitCode ↗" : "GitHub ↗";
}

function dossierHaystack(project: Project): string {
  return [
    project.name,
    project.tag,
    project.org,
    project.positioning,
    project.mechanism,
    project.ecosystem,
    project.results,
    project.repoLabel,
    project.statusNote,
    project.background,
    project.rsiDepth,
    project.verification,
    project.iterationSpeed,
    project.integration,
    project.limitations,
    ...project.hardware,
    ...project.engines,
    ...(project.architecture.nodes.flatMap((node) => [node.label, node.sublabel])),
    project.architecture.summary,
    project.architecture.feedbackLoop.label,
    project.architecture.feedbackLoop.detail ?? "",
    project.architecture.outerLoop?.label ?? "",
    project.architecture.outerLoop?.detail ?? "",
    project.coreIdea.problem,
    project.coreIdea.insight,
    ...project.coreIdea.principles.flatMap((item) => [item.title, item.detail]),
    ...project.features.flatMap((item) => [item.title, item.tag, item.detail]),
    project.differentiator,
    ...project.architecture.nodes.flatMap((node) => [node.detail]),
    ...project.architecture.edges.map((edge) => edge.label),
    ...(project.references || []).map((item) => item.label),
    ...(project.upstreamPrs || []).map((pr: UpstreamPr) => `${pr.label} ${pr.title ?? ""}`),
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesQuery(project: Project, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return dossierHaystack(project).includes(q);
}

export function searchScore(project: Project, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = project.name.toLowerCase();
  const org = project.org.toLowerCase();
  if (name === q) return 100;
  if (name.startsWith(q)) return 90;
  if (name.includes(q)) return 80;
  if (org.includes(q) || project.tag.toLowerCase().includes(q)) return 70;
  if (project.positioning.toLowerCase().includes(q)) return 60;
  if (project.hardware.some((item) => item.toLowerCase().includes(q))) return 50;
  if (project.engines.some((item) => item.toLowerCase().includes(q))) return 50;
  if (matchesQuery(project, query)) return 40;
  return 0;
}

export function starsValue(project: Project): number {
  return typeof project.metrics.stars === "number" ? project.metrics.stars : -1;
}
