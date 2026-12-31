export type AppRoute =
  | { view: "overview" }
  | { view: "directory" }
  | { view: "project"; id: string };

export function parseHash(hash: string): AppRoute {
  const raw = hash.replace(/^#/, "").trim();
  if (!raw || raw === "overview") return { view: "overview" };
  if (raw === "directory") return { view: "directory" };
  const match = raw.match(/^project=([^&]+)/);
  if (match) {
    try {
      return { view: "project", id: decodeURIComponent(match[1]) };
    } catch {
      return { view: "project", id: match[1] };
    }
  }
  return { view: "overview" };
}

export function routeHash(route: AppRoute): string {
  if (route.view === "overview") return "#overview";
  if (route.view === "directory") return "#directory";
  return `#project=${encodeURIComponent(route.id)}`;
}

export function navigateTo(route: AppRoute) {
  const next = routeHash(route);
  if (window.location.hash === next) return;
  window.location.hash = next;
}

export function ensureDefaultHash() {
  if (!window.location.hash) {
    const url = new URL(window.location.href);
    url.hash = "overview";
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
}

export function projectShareUrl(id: string): string {
  const url = new URL(window.location.href);
  url.hash = `project=${encodeURIComponent(id)}`;
  return url.toString();
}
