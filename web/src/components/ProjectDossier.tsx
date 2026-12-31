import { useEffect, useState } from "react";
import type { Project, ThemeMode } from "../types";
import { activityLabel, formatPushed, formatStars, prTone, repoHostLabel } from "../lib/format";
import { layerDisplay } from "../lib/layers";
import { projectShareUrl } from "../lib/route";
import { ProjectArchDiagram } from "./ProjectArchDiagram";
import { ProjectArchShowcase } from "./ProjectArchShowcase";

interface Props {
  project: Project | null;
  projects: Project[];
  theme: ThemeMode;
  missingId?: string;
  onOpen: (id: string) => void;
  onBack: () => void;
}

export function ProjectDossier({ project, projects, theme, missingId, onOpen, onBack }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [project?.id]);

  if (!project) {
    return (
      <div className="view dossier-view">
        <p className="empty-state">未找到项目 {missingId ? `「${missingId}」` : ""}。</p>
        <button className="btn" type="button" onClick={onBack}>
          返回全景总览
        </button>
      </div>
    );
  }

  const layerProjects = projects.filter((item) => item.layer === project.layer);
  const index = layerProjects.findIndex((item) => item.id === project.id);
  const prev = layerProjects[(index - 1 + layerProjects.length) % layerProjects.length];
  const next = layerProjects[(index + 1) % layerProjects.length];
  const prs = project.upstreamPrs || [];
  const refs = project.references || [];
  const layer = layerDisplay(project.layer);

  async function copyLink() {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(projectShareUrl(project.id));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="view dossier-view">
      <header className="dossier-head dossier-header-card">
        <p className="kicker">{layer.sidebar}</p>
        <h1>{project.name}</h1>
        <p className="lede">{project.positioning}</p>
        <div className="meta-row">
          <span className="pill">{project.org}</span>
          <span className="pill">★ {formatStars(project)}</span>
          <span className="pill">{activityLabel(project)}</span>
          <span className="pill">{project.statusNote}</span>
        </div>
        <div className="meta-row">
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
        <div className="dossier-links">
          <a className="btn primary" href={project.repoUrl} target="_blank" rel="noreferrer">
            {repoHostLabel(project)}
          </a>
          {refs.map((item) => (
            <a key={item.url} className="btn" href={item.url} target="_blank" rel="noreferrer">
              {item.label} ↗
            </a>
          ))}
          <button className="btn" type="button" onClick={copyLink}>
            {copied ? "已复制直达链接" : "复制直达链接"}
          </button>
        </div>
        <p className="repo-meta">
          {project.repoLabel} · 最近推送 {formatPushed(project.metrics.pushedAt)}
          {project.metrics.license && project.metrics.license !== "NOASSERTION" ? ` · ${project.metrics.license}` : ""}
        </p>
      </header>

      <section className="dossier-section">
        <h2>系统架构与闭环拆解</h2>
        <p className="arch-summary">{project.architecture.summary}</p>
        {project.architectureDiagram ? (
          <ProjectArchShowcase diagram={project.architectureDiagram} />
        ) : (
          <ProjectArchDiagram architecture={project.architecture} theme={theme} />
        )}
      </section>

      <section className="dossier-section">
        <h2>核心思想（Core Idea）</h2>
        <div className="idea-callouts">
          <article className="callout-card">
            <h3>核心痛点</h3>
            <p>{project.coreIdea.problem}</p>
          </article>
          <article className="callout-card insight">
            <h3>核心洞见</h3>
            <p>{project.coreIdea.insight}</p>
          </article>
        </div>
        <div className="dossier-grid principle-grid">
          {project.coreIdea.principles.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dossier-section">
        <h2>关键特点与技术亮点（Key Features）</h2>
        <div className="feature-grid">
          {project.features.map((item) => (
            <article key={item.title} className="feature-card">
              <div className="feature-head">
                <h3>{item.title}</h3>
                <span className="pill">{item.tag}</span>
              </div>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dossier-section">
        <h2>同层选型与差异定位（Differentiator）</h2>
        <article className="diff-card">
          <p>{project.differentiator}</p>
        </article>
      </section>

      <section className="dossier-section">
        <h2>核心基准结果与已核验上游 PR</h2>
        <p>{project.results}</p>
        <div className="meta-row">
          {prs.length ? (
            prs.map((pr) => (
              <a key={pr.url} className={`pill ${prTone(pr.status)}`} href={pr.url} target="_blank" rel="noreferrer">
                {pr.label} · {pr.status}
              </a>
            ))
          ) : (
            <span className="pill">暂无已核验上游 PR</span>
          )}
        </div>
      </section>

      <section className="dossier-section">
        <h2>验证与防作弊 / 迭代开销</h2>
        <div className="dossier-grid">
          <article>
            <h3>验证与防作弊</h3>
            <p>{project.verification}</p>
          </article>
          <article>
            <h3>迭代开销</h3>
            <p>{project.iterationSpeed}</p>
          </article>
        </div>
      </section>

      <section className="dossier-section">
        <h2>工程接入与局限</h2>
        <div className="dossier-grid">
          <article>
            <h3>接入方式</h3>
            <p>{project.integration}</p>
          </article>
          <article>
            <h3>工程局限</h3>
            <p>{project.limitations}</p>
          </article>
        </div>
      </section>

      {refs.length ? (
        <section className="dossier-section">
          <h2>参考资料</h2>
          <ul className="ref-list">
            {refs.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="dossier-nav" aria-label="同层项目导航">
        <button type="button" className="nav-card" onClick={() => onOpen(prev.id)}>
          <span>← 上一个</span>
          <strong>{prev.name}</strong>
          <em>{prev.org}</em>
        </button>
        <button type="button" className="nav-card back" onClick={onBack}>
          <span>返回</span>
          <strong>全景总览</strong>
        </button>
        <button type="button" className="nav-card" onClick={() => onOpen(next.id)}>
          <span>下一个 →</span>
          <strong>{next.name}</strong>
          <em>{next.org}</em>
        </button>
      </nav>
    </article>
  );
}
