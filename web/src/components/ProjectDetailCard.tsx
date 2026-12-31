import type { Project } from "../types";
import { activityLabel, formatPushed, formatStars, prTone } from "../lib/format";

interface Props {
  project: Project | null;
  onOpenDossier: (id: string) => void;
}

export function ProjectDetailCard({ project, onOpenDossier }: Props) {
  if (!project) {
    return (
      <section className="detail-card" aria-live="polite">
        <p className="detail-empty">点击架构图中的项目节点，查看定位、机制、生态、成绩与仓库活跃度。</p>
      </section>
    );
  }

  const prs = project.upstreamPrs || [];

  return (
    <section className="detail-card" aria-live="polite">
      <div className="detail-head">
        <div>
          <h3>{project.name}</h3>
          <div className="meta-row">
            <span className="pill">{project.layerLabel}</span>
            <span className="pill">{project.tag}</span>
            <span className="pill">{project.org}</span>
          </div>
        </div>
        <div className="detail-actions">
          <button className="btn primary" type="button" onClick={() => onOpenDossier(project.id)}>
            查看完整技术档案与架构图
          </button>
          <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
            打开仓库
          </a>
        </div>
      </div>

      <div className="detail-grid">
        <article className="detail-block">
          <h4>1. 定位与机构</h4>
          <p>
            {project.org} · {project.positioning}
          </p>
        </article>
        <article className="detail-block">
          <h4>2. 核心 RSI 机制 / 评测防作弊机制</h4>
          <p>{project.mechanism}</p>
        </article>
        <article className="detail-block">
          <h4>3. 生态与硬件覆盖</h4>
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
        </article>
        <article className="detail-block">
          <h4>4. 实测成绩与上游 PR 链接</h4>
          <p>{project.results}</p>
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
        </article>
        <article className="detail-block span-2">
          <h4>5. 开源仓库直达链接与实时 Star / 活跃度</h4>
          <p>
            <a href={project.repoUrl} target="_blank" rel="noreferrer">
              {project.repoLabel}
            </a>
            {" · "}
            Star {formatStars(project)}
            {" · "}
            {activityLabel(project)}
            {" · 最近推送 "}
            {formatPushed(project.metrics.pushedAt)}
            {project.metrics.license && project.metrics.license !== "NOASSERTION"
              ? ` · ${project.metrics.license}`
              : ""}
            {" · "}
            {project.statusNote}
          </p>
        </article>
      </div>
    </section>
  );
}
