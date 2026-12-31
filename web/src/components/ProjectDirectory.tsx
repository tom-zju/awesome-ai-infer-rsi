import type { Project } from "../types";
import { formatStars, prTone } from "../lib/format";

interface Props {
  projects: Project[];
  onSelect: (id: string) => void;
}

export function ProjectDirectory({ projects, onSelect }: Props) {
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
          <a
            key={project.id}
            className="project-card"
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => onSelect(project.id)}
          >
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
                  <span
                    key={pr.url}
                    className={`pill ${prTone(pr.status)}`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      window.open(pr.url, "_blank", "noopener,noreferrer");
                    }}
                  >
                    {pr.label} · {pr.status}
                  </span>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
