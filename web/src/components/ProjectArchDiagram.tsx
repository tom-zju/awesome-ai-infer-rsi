import { useEffect, useId, useRef, useState } from "react";
import type { ArchRole, ProjectArchitecture, ThemeMode } from "../types";

interface Palette {
  bg: string;
  node: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  input: string;
  optimizer: string;
  verifier: string;
  output: string;
}

const PALETTES: Record<ThemeMode, Palette> = {
  light: {
    bg: "#faf9f5",
    node: "#ffffff",
    ink: "#1a1917",
    muted: "#5c5a54",
    line: "#e5e2d9",
    accent: "#3f5c4d",
    input: "#2f6f8f",
    optimizer: "#b56a2b",
    verifier: "#6b5b4b",
    output: "#2f7d6d",
  },
  dark: {
    bg: "#16181d",
    node: "#22252c",
    ink: "#f3f1ea",
    muted: "#b0ada4",
    line: "#343841",
    accent: "#9dccb4",
    input: "#7eb6d4",
    optimizer: "#e0a36a",
    verifier: "#cbbba8",
    output: "#7dccba",
  },
};

const ROLE_KEY: Record<ArchRole, keyof Palette> = {
  input: "input",
  optimizer: "optimizer",
  verifier: "verifier",
  output: "output",
};

const FONT = "Inter, Noto Sans SC, PingFang SC, sans-serif";

interface Props {
  architecture: ProjectArchitecture;
  theme: ThemeMode;
}

function wrapText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const lines: string[] = [];
  let rest = text;
  while (rest.length > maxChars) {
    lines.push(rest.slice(0, maxChars));
    rest = rest.slice(maxChars);
  }
  if (rest) lines.push(rest);
  return lines.slice(0, 2);
}

export function ProjectArchDiagram({ architecture, theme }: Props) {
  const palette = PALETTES[theme];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(960);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth || 960);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const nodes = architecture.nodes.slice(0, 4);
  const hasOuter = Boolean(architecture.outerLoop);
  const stacked = width < 680;
  const viewW = stacked ? 640 : 1040;
  const boxW = stacked ? 250 : 196;
  const boxH = stacked ? 78 : 86;
  const gapX = stacked ? 28 : 48;
  const gapY = 36;
  const padX = stacked ? 42 : 48;
  const boxY = hasOuter ? (stacked ? 78 : 72) : stacked ? 28 : 28;
  const cols = stacked ? 2 : 4;

  const boxes = nodes.map((node, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = padX + col * (boxW + gapX);
    const y = boxY + row * (boxH + gapY);
    return { node, x, y, cx: x + boxW / 2, cy: y + boxH / 2 };
  });

  const lastRowBottom = boxes.reduce((max, box) => Math.max(max, box.y + boxH), boxY + boxH);
  const feedbackY = lastRowBottom + 42;
  const height = feedbackY + 44;
  const byId = Object.fromEntries(boxes.map((box) => [box.node.id, box]));
  const feedback = architecture.feedbackLoop;
  const outer = architecture.outerLoop;
  const fromFb = byId[feedback.from];
  const toFb = byId[feedback.to];
  const fromOuter = outer ? byId[outer.from] : null;
  const toOuter = outer ? byId[outer.to] : null;
  const markerId = `arch-arrow-${uid}`;
  const dashId = `arch-dash-${uid}`;
  const outerId = `arch-outer-${uid}`;
  const maxChars = stacked ? 12 : 11;

  return (
    <div className="project-arch" ref={wrapRef}>
      <svg viewBox={`0 0 ${viewW} ${height}`} role="img" aria-label="项目 RSI 闭环架构图">
        <rect x="0" y="0" width={viewW} height={height} rx="18" fill={palette.bg} />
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
              d={`M ${fromOuter.cx} ${fromOuter.y} C ${fromOuter.cx} ${28}, ${toOuter.cx} ${28}, ${toOuter.cx} ${toOuter.y}`}
              fill="none"
              stroke={palette.output}
              strokeWidth="1.8"
              markerEnd={`url(#${outerId})`}
            />
            <text
              x={viewW / 2}
              y="22"
              textAnchor="middle"
              fill={palette.output}
              fontFamily={FONT}
              fontSize="13"
              fontWeight="600"
            >
              {outer.label}
            </text>
          </g>
        ) : null}

        {boxes.map((box, index) => {
          const next = boxes[index + 1];
          const color = palette[ROLE_KEY[box.node.role]];
          const labelLines = wrapText(box.node.label, maxChars);
          const subLines = wrapText(box.node.sublabel, maxChars + 1);
          return (
            <g key={box.node.id}>
              {next && next.y === box.y ? (
                <line
                  x1={box.x + boxW}
                  y1={box.cy}
                  x2={next.x - 4}
                  y2={next.cy}
                  stroke={palette.accent}
                  strokeWidth="1.8"
                  markerEnd={`url(#${markerId})`}
                />
              ) : null}
              {next && next.y !== box.y ? (
                <path
                  d={`M ${box.cx} ${box.y + boxH} V ${box.y + boxH + 14} H ${next.cx} V ${next.y - 4}`}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="1.8"
                  markerEnd={`url(#${markerId})`}
                />
              ) : null}
              <rect
                x={box.x}
                y={box.y}
                width={boxW}
                height={boxH}
                rx="14"
                fill={palette.node}
                stroke={color}
                strokeWidth="1.8"
              />
              <rect x={box.x} y={box.y} width="7" height={boxH} rx="3.5" fill={color} />
              {labelLines.map((line, lineIndex) => (
                <text
                  key={`${box.node.id}-label-${lineIndex}`}
                  x={box.cx + 4}
                  y={box.y + 32 + lineIndex * 16}
                  textAnchor="middle"
                  fill={palette.ink}
                  fontFamily={FONT}
                  fontSize="15"
                  fontWeight="700"
                >
                  {line}
                </text>
              ))}
              {subLines.map((line, lineIndex) => (
                <text
                  key={`${box.node.id}-sub-${lineIndex}`}
                  x={box.cx + 4}
                  y={box.y + 54 + (labelLines.length - 1) * 16 + lineIndex * 14}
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
              d={`M ${fromFb.cx} ${fromFb.y + boxH} V ${feedbackY} H ${toFb.cx} V ${toFb.y + boxH}`}
              fill="none"
              stroke={palette.muted}
              strokeWidth="1.6"
              strokeDasharray="5 4"
              markerEnd={`url(#${dashId})`}
            />
            <text
              x={(fromFb.cx + toFb.cx) / 2}
              y={feedbackY + 22}
              textAnchor="middle"
              fill={palette.muted}
              fontFamily={FONT}
              fontSize="13"
            >
              {feedback.label}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
