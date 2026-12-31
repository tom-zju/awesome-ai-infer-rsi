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

export function prTone(status: string): "merged" | "open" | "closed" {
  const s = status.toUpperCase();
  if (s === "MERGED") return "merged";
  if (s === "OPEN") return "open";
  return "closed";
}

export function matchesQuery(project: Project, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [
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
    project.limitations,
    ...project.hardware,
    ...project.engines,
    ...(project.upstreamPrs || []).map((pr: UpstreamPr) => pr.label),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}
