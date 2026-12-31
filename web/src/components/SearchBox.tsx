import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../types";
import { searchScore } from "../lib/format";
import { layerDisplay } from "../lib/layers";

interface Props {
  projects: Project[];
  onJump: (id: string) => void;
}

export function SearchBox({ projects, onJump }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return projects
      .map((project) => ({ project, score: searchScore(project, q) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.project.name.localeCompare(b.project.name, "zh-CN"))
      .slice(0, 8)
      .map((item) => item.project);
  }, [projects, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  function jump(id: string) {
    onJump(id);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  }

  return (
    <div className={`search-box ${open ? "open" : ""}`} ref={rootRef}>
      <label className="sr-only" htmlFor="atlas-search">
        全局搜索
      </label>
      <input
        id="atlas-search"
        ref={inputRef}
        value={query}
        placeholder="搜索项目、机构、硬件或档案关键词"
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (!open) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => Math.min(results.length - 1, index + 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => Math.max(0, index - 1));
          } else if (event.key === "Enter" && results[active]) {
            event.preventDefault();
            jump(results[active].id);
          }
        }}
      />
      <kbd>⌘ K</kbd>
      {open && query.trim() ? (
        <div className="search-dropdown" role="listbox" aria-label="搜索结果">
          {results.length ? (
            results.map((project, index) => (
              <button
                key={project.id}
                type="button"
                role="option"
                aria-selected={index === active}
                className={`search-hit ${index === active ? "active" : ""}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => jump(project.id)}
              >
                <strong>{project.name}</strong>
                <span>
                  {layerDisplay(project.layer).breadcrumb} · {project.org}
                </span>
                <em>{project.positioning}</em>
              </button>
            ))
          ) : (
            <p className="search-empty">没有匹配的项目</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
