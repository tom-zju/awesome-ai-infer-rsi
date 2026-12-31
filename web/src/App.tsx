import { useEffect, useState } from "react";
import catalogJson from "./data/projects.generated.json";
import { DirectoryView } from "./components/DirectoryView";
import { OverviewView } from "./components/OverviewView";
import { ProjectDossier } from "./components/ProjectDossier";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { ensureDefaultHash, navigateTo, parseHash, type AppRoute } from "./lib/route";
import type { Catalog, Filters, LayerId, ThemeMode } from "./types";

const catalog = catalogJson as Catalog;

const LAYER_TO_FILTER: Record<LayerId, Filters["layer"]> = {
  L4: "L3 服务系统",
  L3A: "L2-A 现有引擎",
  L3B: "L2-B 专用生成",
  L2: "L1 算子层",
  L1: "跨层独立评测",
};

function initialTheme(): ThemeMode {
  const stored = localStorage.getItem("ai-infer-rsi-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    typeof window === "undefined" ? "light" : initialTheme(),
  );
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === "undefined" ? { view: "overview" } : parseHash(window.location.hash),
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    layer: "全部",
    hardware: null,
    engine: null,
    mergedOnly: false,
    query: "",
    sort: "layer",
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ai-infer-rsi-theme", theme);
  }, [theme]);

  useEffect(() => {
    ensureDefaultHash();
    const sync = () => setRoute(parseHash(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
    const main = document.querySelector(".workspace-main");
    if (main instanceof HTMLElement) main.scrollTop = 0;
  }, [route]);

  function go(next: AppRoute) {
    navigateTo(next);
    setRoute(next);
    setSidebarOpen(false);
  }

  const project = route.view === "project" ? (catalog.projects.find((item) => item.id === route.id) ?? null) : null;

  return (
    <div className="atlas-shell">
      <Sidebar
        catalog={catalog}
        route={route}
        open={sidebarOpen}
        onNavigate={go}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="workspace">
        <Topbar
          catalog={catalog}
          route={route}
          theme={theme}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
          onJump={(id) => go({ view: "project", id })}
        />
        <main className="workspace-main">
          {route.view === "overview" ? (
            <OverviewView
              catalog={catalog}
              theme={theme}
              onNavigate={go}
              onBrowseLayer={(layer) => {
                setFilters((current) => ({ ...current, layer: LAYER_TO_FILTER[layer] }));
                go({ view: "directory" });
              }}
            />
          ) : null}
          {route.view === "directory" ? (
            <DirectoryView
              projects={catalog.projects}
              filters={filters}
              onChange={setFilters}
              onOpen={(id) => go({ view: "project", id })}
            />
          ) : null}
          {route.view === "project" ? (
            <ProjectDossier
              project={project}
              projects={catalog.projects}
              theme={theme}
              missingId={route.id}
              onOpen={(id) => go({ view: "project", id })}
              onBack={() => go({ view: "overview" })}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
