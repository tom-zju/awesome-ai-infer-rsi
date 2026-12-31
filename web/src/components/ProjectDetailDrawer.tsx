import { useEffect, useState } from "react";
import type { Project } from "../types";
import { activityLabel, formatPushed, formatStars, prTone } from "../lib/format";
import { ProjectArchDiagram, type DiagramTheme } from "./ProjectArchDiagram";

interface Props {
  project: Project | null;
  projects: Project[];
  theme: DiagramTheme;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

function dossierUrl(id: string): string {
  const url = new URL(window.location.href);
  url.hash = `project=${id}`;
  return url.toString();
}

export function ProjectDetailDrawer({ project, projects, theme, onClose, onNavigate }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!project) return;
    const currentId = project.id;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const index = projects.findIndex((item) => item.id === currentId);
        if (index < 0) return;
        const delta = event.key === "ArrowLeft" ? -1 : 1;
        const next = projects[(index + delta + projects.length) % projects.length];
        onNavigate(next.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, projects, onClose, onNavigate]);

  useEffect(() => {
    setCopied(false);
  }, [project?.id]);

  if (!project) return null;

  const index = projects.findIndex((item) => item.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const prs = project.upstreamPrs || [];
  const refs = project.references || [];
  const repoButton = project.repoUrl.includes("gitcode.com") ? "打开 GitCode" : "打开 GitHub";

  async function copyLink() {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(dossierUrl(project.id));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="drawer-root" role="presentation">
      <button className="drawer-backdrop" type="button" aria-label="关闭技术档案" onClick={onClose} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="dossier-title">
        <div className="drawer-toolbar">
          <div className="drawer-nav">
            <button className="btn" type="button" onClick={() => onNavigate(prev.id)}>
              上一项
            </button>
            <button className="btn" type="button" onClick={() => onNavigate(next.id)}>
              下一项
            </button>
          </div>
          <div className="drawer-nav">
            <button className="btn" type="button" onClick={copyLink}>
              {copied ? "已复制直达链接" : "复制直达链接"}
            </button>
            <button className="btn" type="button" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>

        <header className="drawer-head">
          <p className="brand-kicker">单项目技术档案</p>
          <h2 id="dossier-title">{project.name}</h2>
          <div className="meta-row">
            <span className="pill">{project.layerLabel}</span>
            <span className="pill">{project.org}</span>
            <span className="pill">★ {formatStars(project)}</span>
            <span className="pill">{activityLabel(project)}</span>
            <span className="pill">{project.statusNote}</span>
          </div>
          <div className="drawer-links">
            <a className="btn primary" href={project.repoUrl} target="_blank" rel="noreferrer">
              {repoButton}
            </a>
            {refs.map((item) => (
              <a key={item.url} className="btn" href={item.url} target="_blank" rel="noreferrer">
                {item.label}
              </a>
            ))}
          </div>
        </header>

        <section className="drawer-section">
          <h3>闭环架构图</h3>
          <ProjectArchDiagram architecture={project.architecture} theme={theme} />
        </section>

        <section className="drawer-section">
          <h3>项目背景</h3>
          <p>{project.background}</p>
        </section>
        <section className="drawer-section">
          <h3>RSI 闭环深度</h3>
          <p>{project.rsiDepth}</p>
        </section>
        <section className="drawer-section">
          <h3>验证门禁与防作弊机制</h3>
          <p>{project.verification}</p>
        </section>
        <section className="drawer-section">
          <h3>迭代耗时与热更新能力</h3>
          <p>{project.iterationSpeed}</p>
        </section>
        <section className="drawer-section">
          <h3>生态与硬件覆盖</h3>
          <p>{project.ecosystem}</p>
          <div className="meta-row" style={{ marginTop: 10 }}>
            {project.hardware.map((item) => (
              <span className="pill" key={item}>
                {item}
              </span>
            ))}
            {project.engines.map((item) => (
              <span className="pill" key={item}>
                {item}
              </span>
            ))}
          </div>
        </section>
        <section className="drawer-section">
          <h3>接入成本与商用边界</h3>
          <p>{project.integration}</p>
        </section>
        <section className="drawer-section">
          <h3>实测成绩与上游 PR</h3>
          <p>{project.results}</p>
          <p className="drawer-meta">
            {project.repoLabel} · 最近推送 {formatPushed(project.metrics.pushedAt)}
            {project.metrics.license && project.metrics.license !== "NOASSERTION"
              ? ` · ${project.metrics.license}`
              : ""}
          </p>
          <div className="meta-row" style={{ marginTop: 10 }}>
            {prs.length ? (
              prs.map((pr) => (
                <a
                  key={pr.url}
                  className={`pill ${prTone(pr.status)}`}
                  href={pr.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {pr.label} · {pr.status}
                </a>
              ))
            ) : (
              <span className="pill">暂无已核验上游 PR</span>
            )}
          </div>
        </section>
        <section className="drawer-section">
          <h3>局限与适用场景</h3>
          <p>{project.limitations}</p>
        </section>
      </aside>
    </div>
  );
}
