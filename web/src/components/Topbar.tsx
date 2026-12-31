import type { Catalog, Project, ThemeMode } from "../types";
import type { AppRoute } from "../lib/route";
import { layerDisplay } from "../lib/layers";
import { SearchBox } from "./SearchBox";

interface Props {
  catalog: Catalog;
  route: AppRoute;
  theme: ThemeMode;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onJump: (id: string) => void;
}

function crumbs(route: AppRoute, project: Project | null): string[] {
  if (route.view === "overview") return ["探索", "技术全景总览"];
  if (route.view === "directory") return ["探索", "项目筛选与对比"];
  if (project) return ["探索", layerDisplay(project.layer).breadcrumb, project.name];
  return ["探索", "未找到项目"];
}

export function Topbar({ catalog, route, theme, onToggleSidebar, onToggleTheme, onJump }: Props) {
  const project =
    route.view === "project" ? (catalog.projects.find((item) => item.id === route.id) ?? null) : null;
  const items = crumbs(route, project);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn menu-btn" type="button" aria-label="打开目录" onClick={onToggleSidebar}>
          ☰
        </button>
        <nav className="breadcrumb" aria-label="面包屑">
          {items.map((item, index) => (
            <span key={`${item}-${index}`}>
              {index > 0 ? <i>/</i> : null}
              {item}
            </span>
          ))}
        </nav>
      </div>
      <div className="topbar-right">
        <SearchBox projects={catalog.projects} onJump={onJump} />
        <button className="icon-btn" type="button" onClick={onToggleTheme} aria-label="切换浅色或深色主题">
          {theme === "light" ? "深色" : "浅色"}
        </button>
      </div>
    </header>
  );
}
