import { useState } from "react";
import type { Catalog, Project } from "../types";
import type { AppRoute } from "../lib/route";
import { formatSyncTime } from "../lib/format";
import { LAYER_DISPLAY, LAYER_ORDER } from "../lib/layers";

interface Props {
  catalog: Catalog;
  route: AppRoute;
  open: boolean;
  onNavigate: (route: AppRoute) => void;
  onClose: () => void;
}

export function Sidebar({ catalog, route, open, onNavigate, onClose }: Props) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const activeId = route.view === "project" ? route.id : null;
  const repo = catalog.meta.repo ?? "https://github.com/tom-zju/awesome-ai-infer-rsi";

  function go(next: AppRoute) {
    onNavigate(next);
    onClose();
  }

  return (
    <>
      <button
        className={`sidebar-backdrop ${open ? "open" : ""}`}
        type="button"
        aria-label="关闭目录"
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <button className="brand-block" type="button" onClick={() => go({ view: "overview" })}>
          <strong>AI Infer RSI</strong>
          <span>INFER RSI ATLAS · 技术全景图谱</span>
        </button>

        <nav className="sidebar-views" aria-label="工作台视图">
          <button
            type="button"
            className={`nav-item ${route.view === "overview" ? "active" : ""}`}
            onClick={() => go({ view: "overview" })}
          >
            技术全景总览
          </button>
          <button
            type="button"
            className={`nav-item ${route.view === "directory" ? "active" : ""}`}
            onClick={() => go({ view: "directory" })}
          >
            项目筛选与对比
          </button>
        </nav>

        <div className="sidebar-groups">
          {LAYER_ORDER.map((layerId) => {
            const meta = LAYER_DISPLAY[layerId];
            const projects = catalog.projects.filter((project) => project.layer === layerId);
            const isCollapsed = Boolean(collapsed[layerId]);
            return (
              <section key={layerId} className="layer-group">
                <button
                  type="button"
                  className="layer-toggle"
                  aria-expanded={!isCollapsed}
                  onClick={() => setCollapsed((prev) => ({ ...prev, [layerId]: !prev[layerId] }))}
                >
                  <span>{meta.sidebar}</span>
                  <em>{projects.length}</em>
                </button>
                {isCollapsed ? null : (
                  <ul>
                    {projects.map((project: Project) => (
                      <li key={project.id}>
                        <button
                          type="button"
                          className={`project-link ${activeId === project.id ? "active" : ""}`}
                          onClick={() => go({ view: "project", id: project.id })}
                        >
                          <span className="project-link-name">{project.name}</span>
                          <span className="project-link-org">{project.tag}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <footer className="sidebar-foot">
          <span className="version-badge">v1.3 · {catalog.projects.length} 个项目</span>
          <span className="sync-time">同步 {formatSyncTime(catalog.metricsGeneratedAt)}</span>
          <div className="sidebar-links">
            <a href={repo} target="_blank" rel="noreferrer">
              GitHub 仓库
            </a>
            <a href={`${repo}/blob/main/data/projects.yaml`} target="_blank" rel="noreferrer">
              data/projects.yaml
            </a>
          </div>
        </footer>
      </aside>
    </>
  );
}
