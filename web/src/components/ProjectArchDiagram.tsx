import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ArchNode, ArchRole, ProjectArchitecture, ThemeMode } from "../types";
import { ROLE_LABELS } from "../types";

interface Palette {
  bg: string;
  node: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  support: string;
  input: string;
  planner: string;
  optimizer: string;
  memory: string;
  verifier: string;
  output: string;
}

const PALETTES: Record<ThemeMode, Palette> = {
  light: {
    bg: "#f5f4ef",
    node: "#ffffff",
    ink: "#1a1917",
    muted: "#5c5a54",
    line: "#e5e2d9",
    accent: "#3f5c4d",
    support: "#faf9f5",
    input: "#2f6f8f",
    planner: "#4c5d8a",
    optimizer: "#b56a2b",
    memory: "#6b5b4b",
    verifier: "#7a4e6d",
    output: "#2f7d6d",
  },
  dark: {
    bg: "#16181d",
    node: "#22252c",
    ink: "#f3f1ea",
    muted: "#b0ada4",
    line: "#343841",
    accent: "#9dccb4",
    support: "#1c1f26",
    input: "#7eb6d4",
    planner: "#9aadd8",
    optimizer: "#e0a36a",
    memory: "#cbbba8",
    verifier: "#d4a8c8",
    output: "#7dccba",
  },
};

const FONT = "Inter, Noto Sans SC, PingFang SC, sans-serif";
const ROLE_ORDER: ArchRole[] = ["input", "planner", "optimizer", "memory", "verifier", "output"];

interface Props {
  architecture: ProjectArchitecture;
  theme: ThemeMode;
}

interface Box {
  node: ArchNode;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

function wrapText(text: string, maxChars: number, maxLines = 2): string[] {
  if (Array.from(text).length <= maxChars) return [text];
  const tokens = text.split(/(\s+|\/|·)/).filter((part) => part.length > 0);
  const lines: string[] = [];
  let current = "";
  for (const token of tokens) {
    const next = current + token;
    if (Array.from(next).length <= maxChars || !current) {
      current = next;
      continue;
    }
    lines.push(current.trim());
    current = token.trim();
    if (lines.length === maxLines - 1) break;
  }
  const consumed = lines.join("").length;
  const remain = text.slice(consumed).trim();
  if (remain) lines.push(remain);
  else if (current.trim()) lines.push(current.trim());
  return lines.slice(0, maxLines);
}

function roleColor(palette: Palette, role: ArchRole): string {
  return palette[role];
}

function pillWidth(label: string, min = 72, max = 280): number {
  return Math.min(max, Math.max(min, Array.from(label).length * 13 + 20));
}

export function ProjectArchDiagram({ architecture, theme }: Props) {
  const palette = PALETTES[theme];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(960);
  const uid = useId().replace(/:/g, "");
  const nodes = architecture.nodes;
  const [selectedId, setSelectedId] = useState(nodes[0]?.id ?? "");

  useEffect(() => {
    setSelectedId(nodes[0]?.id ?? "");
  }, [architecture, nodes]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth || 960);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stacked = width < 720;
  const mainNodes = nodes.filter((node) => node.stage === "main");
  const supportNodes = nodes.filter((node) => node.stage === "support");
  const hasOuter = Boolean(architecture.outerLoop);
  const selected = nodes.find((node) => node.id === selectedId) ?? nodes[0];

  const layout = useMemo(() => {
    const viewW = stacked ? 700 : 1120;
    const padX = stacked ? 22 : 28;
    const cols = stacked ? 2 : Math.max(mainNodes.length, 1);
    const gapX = stacked ? 28 : 58;
    const gapY = stacked ? 48 : 0;
    const boxW = stacked ? Math.floor((viewW - padX * 2 - gapX) / 2) : Math.floor((viewW - padX * 2 - gapX * (cols - 1)) / cols);
    const boxH = stacked ? 108 : 112;
    const topPad = hasOuter ? 86 : 42;
    const boxes: Box[] = [];

    mainNodes.forEach((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const itemsInRow = Math.min(cols, mainNodes.length - row * cols);
      const rowWidth = itemsInRow * boxW + (itemsInRow - 1) * gapX;
      const rowPad = padX + Math.max(0, (viewW - padX * 2 - rowWidth) / 2);
      const x = rowPad + col * (boxW + gapX);
      const y = topPad + row * (boxH + gapY);
      boxes.push({ node, x, y, w: boxW, h: boxH, cx: x + boxW / 2, cy: y + boxH / 2 });
    });

    const mainBottom = boxes.reduce((max, box) => Math.max(max, box.y + box.h), topPad + boxH);
    const gutter = stacked ? 96 : 92;
    const supportTop = mainBottom + gutter;
    const supportH = 100;
    const supportGap = 18;
    const supportCount = Math.max(supportNodes.length, 1);
    const supportW = stacked
      ? viewW - padX * 2
      : Math.floor((viewW - padX * 2 - supportGap * (supportCount - 1)) / supportCount);

    supportNodes.forEach((node, index) => {
      const x = stacked ? padX : padX + index * (supportW + supportGap);
      const y = stacked ? supportTop + index * (supportH + 52) : supportTop;
      const w = stacked ? viewW - padX * 2 : supportW;
      boxes.push({ node, x, y, w, h: supportH, cx: x + w / 2, cy: y + supportH / 2 });
    });

    const supportBottom = supportNodes.length
      ? boxes.filter((box) => box.node.stage === "support").reduce((max, box) => Math.max(max, box.y + box.h), supportTop)
      : mainBottom;
    const feedbackY = supportBottom + 52;
    const height = feedbackY + 48;
    return { viewW, boxes, height, feedbackY, mainBottom, supportTop, gutter };
  }, [hasOuter, mainNodes, stacked, supportNodes]);

  const byId = Object.fromEntries(layout.boxes.map((box) => [box.node.id, box]));
  const markerId = `arch-arrow-${uid}`;
  const dashId = `arch-dash-${uid}`;
  const outerId = `arch-outer-${uid}`;
  const feedback = architecture.feedbackLoop;
  const outer = architecture.outerLoop;
  const fromFb = byId[feedback.from];
  const toFb = byId[feedback.to];
  const fromOuter = outer ? byId[outer.from] : null;
  const toOuter = outer ? byId[outer.to] : null;
  const maxChars = stacked ? 14 : 16;

  function isAdjacentMain(from: Box, to: Box): boolean {
    return from.node.stage === "main" && to.node.stage === "main" && Math.abs(from.cy - to.cy) < 8 && to.x > from.x;
  }

  function edgePath(from: Box, to: Box): string {
    if (isAdjacentMain(from, to)) {
      return `M ${from.x + from.w} ${from.cy} L ${to.x - 6} ${to.cy}`;
    }
    if (from.node.stage === "main" && to.node.stage === "main") {
      const midY = Math.max(from.y + from.h, to.y + to.h) + 18;
      return `M ${from.cx} ${from.y + from.h} V ${midY} H ${to.cx} V ${to.y - 4}`;
    }
    if (from.node.stage === "main" && to.node.stage === "support") {
      const midY = layout.mainBottom + layout.gutter / 2;
      return `M ${from.cx} ${from.y + from.h} V ${midY} H ${to.cx} V ${to.y - 4}`;
    }
    if (from.node.stage === "support" && to.node.stage === "main") {
      const midY = layout.mainBottom + layout.gutter / 2;
      return `M ${from.cx} ${from.y} V ${midY} H ${to.cx} V ${to.y + to.h + 4}`;
    }
    const midY = (from.cy + to.cy) / 2;
    return `M ${from.cx} ${from.y + from.h} V ${midY} H ${to.cx} V ${to.y - 4}`;
  }

  function edgeLabelPoint(from: Box, to: Box, index: number): { x: number; y: number } {
    if (isAdjacentMain(from, to)) {
      return { x: (from.x + from.w + to.x) / 2, y: from.y - 12 };
    }
    if (from.node.stage === "main" && to.node.stage === "main") {
      return { x: (from.cx + to.cx) / 2, y: Math.max(from.y + from.h, to.y + to.h) + 16 };
    }
    const gutterY = layout.mainBottom + 18 + (index % 3) * 16;
    return { x: (from.cx + to.cx) / 2, y: gutterY };
  }

  return (
    <div className="project-arch" ref={wrapRef}>
      <svg viewBox={`0 0 ${layout.viewW} ${layout.height}`} role="img" aria-label="项目多模块闭环架构图">
        <rect x="0" y="0" width={layout.viewW} height={layout.height} rx="18" fill={palette.bg} />
        <defs>
          <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill={palette.accent} />
          </marker>
          <marker id={dashId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill={palette.muted} />
          </marker>
          <marker id={outerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill={palette.output} />
          </marker>
        </defs>

        {hasOuter && fromOuter && toOuter && outer ? (
          <g>
            <path
              d={`M ${fromOuter.cx} ${fromOuter.y} C ${fromOuter.cx} 34, ${toOuter.cx} 34, ${toOuter.cx} ${toOuter.y}`}
              fill="none"
              stroke={palette.output}
              strokeWidth="1.8"
              markerEnd={`url(#${outerId})`}
            />
            <rect
              x={layout.viewW / 2 - pillWidth(outer.label) / 2}
              y="10"
              width={pillWidth(outer.label)}
              height="22"
              rx="11"
              fill={palette.node}
              stroke={palette.output}
            />
            <text x={layout.viewW / 2} y="25" textAnchor="middle" fill={palette.output} fontFamily={FONT} fontSize="12" fontWeight="700">
              {outer.label}
            </text>
          </g>
        ) : null}

        {architecture.edges.map((edge, index) => {
          const from = byId[edge.from];
          const to = byId[edge.to];
          if (!from || !to) return null;
          const dashed = from.node.stage === "support" || to.node.stage === "support";
          const point = edgeLabelPoint(from, to, index);
          return (
            <g key={`${edge.from}-${edge.to}-${edge.label}`}>
              <path
                d={edgePath(from, to)}
                fill="none"
                stroke={dashed ? palette.muted : palette.accent}
                strokeWidth={dashed ? 1.4 : 1.8}
                strokeDasharray={dashed ? "5 4" : undefined}
                markerEnd={`url(#${dashed ? dashId : markerId})`}
              />
              <text x={point.x} y={point.y} textAnchor="middle" fill={palette.muted} fontFamily={FONT} fontSize="11">
                {edge.label}
              </text>
            </g>
          );
        })}

        {layout.boxes.map((box) => {
          const color = roleColor(palette, box.node.role);
          const active = box.node.id === selected?.id;
          const labelLines = wrapText(box.node.label, maxChars, 2);
          const subLines = wrapText(box.node.sublabel, maxChars + 2, 2);
          return (
            <g
              key={box.node.id}
              className="arch-node"
              role="button"
              tabIndex={0}
              aria-pressed={active}
              onClick={() => setSelectedId(box.node.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedId(box.node.id);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx="14"
                fill={box.node.stage === "support" ? palette.support : palette.node}
                stroke={color}
                strokeWidth={active ? 2.6 : 1.7}
              />
              <rect x={box.x} y={box.y} width="7" height={box.h} rx="3.5" fill={color} />
              {labelLines.map((line, lineIndex) => (
                <text
                  key={`${box.node.id}-label-${lineIndex}`}
                  x={box.cx + 4}
                  y={box.y + 32 + lineIndex * 16}
                  textAnchor="middle"
                  fill={palette.ink}
                  fontFamily={FONT}
                  fontSize="14"
                  fontWeight="700"
                >
                  {line}
                </text>
              ))}
              {subLines.map((line, lineIndex) => (
                <text
                  key={`${box.node.id}-sub-${lineIndex}`}
                  x={box.cx + 4}
                  y={box.y + 62 + (labelLines.length - 1) * 16 + lineIndex * 16}
                  textAnchor="middle"
                  fill={palette.muted}
                  fontFamily={FONT}
                  fontSize="12"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        {fromFb && toFb ? (
          <g>
            <path
              d={`M ${fromFb.cx} ${fromFb.y + fromFb.h} V ${layout.feedbackY} H ${toFb.cx} V ${toFb.y + toFb.h}`}
              fill="none"
              stroke={palette.muted}
              strokeWidth="1.6"
              strokeDasharray="5 4"
              markerEnd={`url(#${dashId})`}
            />
            <rect
              x={(fromFb.cx + toFb.cx) / 2 - pillWidth(feedback.label) / 2}
              y={layout.feedbackY + 10}
              width={pillWidth(feedback.label)}
              height="22"
              rx="11"
              fill={palette.node}
              stroke={palette.line}
            />
            <text
              x={(fromFb.cx + toFb.cx) / 2}
              y={layout.feedbackY + 25}
              textAnchor="middle"
              fill={palette.muted}
              fontFamily={FONT}
              fontSize="12"
              fontWeight="600"
            >
              {feedback.label}
            </text>
          </g>
        ) : null}
      </svg>

      <div className="arch-legend" aria-label="角色图例">
        {ROLE_ORDER.map((role) => (
          <span key={role} className="arch-legend-item">
            <i style={{ background: roleColor(palette, role) }} />
            {ROLE_LABELS[role]}
          </span>
        ))}
      </div>

      <div className="arch-pills" role="tablist" aria-label="模块切换">
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            className={`chip ${node.id === selected?.id ? "active" : ""}`}
            onClick={() => setSelectedId(node.id)}
          >
            {node.label}
          </button>
        ))}
      </div>

      {selected ? (
        <article className="arch-inspector">
          <div className="arch-inspector-head">
            <h3>{selected.label}</h3>
            <span className="pill">{ROLE_LABELS[selected.role]}</span>
            <span className="pill">{selected.stage === "main" ? "主链路" : "支撑层"}</span>
          </div>
          <p className="arch-sublabel">{selected.sublabel}</p>
          <p>{selected.detail}</p>
        </article>
      ) : null}

      <div className="arch-loop-notes">
        <p>
          <strong>一阶闭环：</strong>
          {feedback.detail || feedback.label}
        </p>
        {outer ? (
          <p>
            <strong>二阶外环：</strong>
            {outer.detail || outer.label}
          </p>
        ) : null}
      </div>
    </div>
  );
}
