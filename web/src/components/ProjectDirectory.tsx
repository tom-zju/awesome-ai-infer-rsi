import type { Project } from "../types";
import { formatStars, prTone } from "../lib/format";

interface Props {
  projects: Project[];
  onSelect: (id: string) => void;
  onOpenDossier: (id: string) => void;
}

export function ProjectDirectory({ projects, onSelect, onOpenDossier }: Props) {
  if (!projects.length) {
    return (
      <section className="directory">
        <p className="detail-empty">没有符合当前筛选条件的项目。</p>
      </section>
    );
  }

  return (
    <section className="directory">
      <div className="project-grid">
        {projects.map((project) => (
          <article key={project.id} className="project-card">
            <div className="card-top">
              <h3>{project.name}</h3>
              <span className="pill">{project.layerLabel}</span>
            </div>
            <div className="meta-row">
              <span className="pill">{project.tag}</span>
              <span className="pill">{project.org}</span>
              <span className="pill">★ {formatStars(project)}</span>
            </div>
            <p>{project.positioning}</p>
            <div className="card-foot" style={{ marginTop: 10 }}>
              <div className="meta-row">
                {project.hardware.map((item) => (
                  <span className="pill" key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="meta-row">
                {(project.upstreamPrs || []).map((pr) => (
                  <a
                    key={pr.url}
                    className={`pill ${prTone(pr.status)}`}
                    href={pr.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pr.label} · {pr.status}
                  </a>
                ))}
              </div>
            </div>
            <div className="card-actions">
              <button
                className="btn primary"
                type="button"
                onClick={() => {
                  onSelect(project.id);
                  onOpenDossier(project.id);
                }}
              >
                技术档案
              </button>
              <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
                打开仓库
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
