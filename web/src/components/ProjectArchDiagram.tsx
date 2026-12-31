import type { ArchRole, ProjectArchitecture } from "../types";

export type DiagramTheme = "light" | "dark";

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

const PALETTES: Record<DiagramTheme, Palette> = {
  light: {
    bg: "#f7f1e6",
    node: "#fffdf8",
    ink: "#1c1915",
    muted: "#5f584e",
    line: "#d8cfc0",
    accent: "#0f5f59",
    input: "#0f766e",
    optimizer: "#1d4ed8",
    verifier: "#be185d",
    output: "#c2410c",
  },
  dark: {
    bg: "#141b26",
    node: "#1c2533",
    ink: "#f3efe6",
    muted: "#b3aa9c",
    line: "#334155",
    accent: "#5eead4",
    input: "#2dd4bf",
    optimizer: "#60a5fa",
    verifier: "#f472b6",
    output: "#fb923c",
  },
};

const ROLE_KEY: Record<ArchRole, keyof Palette> = {
  input: "input",
  optimizer: "optimizer",
  verifier: "verifier",
  output: "output",
};

const FONT = "IBM Plex Sans, Noto Sans SC, sans-serif";
const VIEW_W = 760;
const PAD_X = 18;
const BOX_W = 148;
const BOX_H = 72;
const GAP = 32;

interface Props {
  architecture: ProjectArchitecture;
  theme: DiagramTheme;
}

function roleColor(palette: Palette, role: ArchRole): string {
  return palette[ROLE_KEY[role]];
}

export function ProjectArchDiagram({ architecture, theme }: Props) {
  const palette = PALETTES[theme];
  const nodes = architecture.nodes.slice(0, 4);
  const hasOuter = Boolean(architecture.outerLoop);
  const boxY = hasOuter ? 54 : 18;
  const boxBottom = boxY + BOX_H;
  const feedbackY = boxBottom + 36;
  const height = feedbackY + 36;
  const markerId = `arch-arrow-${theme}`;
  const dashId = `arch-dash-${theme}`;
  const outerId = `arch-outer-${theme}`;

  const boxes = nodes.map((node, index) => {
    const x = PAD_X + index * (BOX_W + GAP);
    return { node, x, y: boxY, cx: x + BOX_W / 2, cy: boxY + BOX_H / 2 };
  });

  const byId = Object.fromEntries(boxes.map((box) => [box.node.id, box]));
  const feedback = architecture.feedbackLoop;
  const outer = architecture.outerLoop;
  const fromFb = byId[feedback.from];
  const toFb = byId[feedback.to];
  const fromOuter = outer ? byId[outer.from] : null;
  const toOuter = outer ? byId[outer.to] : null;

  return (
    <div className="arch-mini-wrap">
      <p className="arch-mini-hint">左右滑动查看完整闭环</p>
      <svg
        className="arch-mini"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        role="img"
        aria-label="项目闭环架构图"
      >
        <rect x="0" y="0" width={VIEW_W} height={height} rx="16" fill={palette.bg} />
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
              d={`M ${fromOuter.cx} ${boxY} V 28 H ${toOuter.cx} V ${boxY}`}
              fill="none"
              stroke={palette.output}
              strokeWidth="1.6"
              markerEnd={`url(#${outerId})`}
            />
            <text
              x={VIEW_W / 2}
              y="18"
              textAnchor="middle"
              fill={palette.output}
              fontFamily={FONT}
              fontSize="12"
              fontWeight="600"
            >
              {outer.label}
            </text>
          </g>
        ) : null}

        {boxes.map((box, index) => {
          const next = boxes[index + 1];
          const color = roleColor(palette, box.node.role);
          return (
            <g key={box.node.id}>
              {next ? (
                <line
                  x1={box.x + BOX_W}
                  y1={box.cy}
                  x2={next.x - 2}
                  y2={next.cy}
                  stroke={palette.accent}
                  strokeWidth="1.8"
                  markerEnd={`url(#${markerId})`}
                />
              ) : null}
              <rect
                x={box.x}
                y={box.y}
                width={BOX_W}
                height={BOX_H}
                rx="12"
                fill={palette.node}
                stroke={color}
                strokeWidth="1.8"
              />
              <rect x={box.x} y={box.y} width="6" height={BOX_H} rx="3" fill={color} />
              <text
                x={box.cx + 2}
                y={box.y + 30}
                textAnchor="middle"
                fill={palette.ink}
                fontFamily={FONT}
                fontSize="14"
                fontWeight="700"
              >
                {box.node.label}
              </text>
              <text
                x={box.cx + 2}
                y={box.y + 50}
                textAnchor="middle"
                fill={palette.muted}
                fontFamily={FONT}
                fontSize="12"
              >
                {box.node.sublabel}
              </text>
            </g>
          );
        })}

        {fromFb && toFb ? (
          <g>
            <path
              d={`M ${fromFb.cx} ${boxBottom} V ${feedbackY} H ${toFb.cx} V ${boxBottom}`}
              fill="none"
              stroke={palette.muted}
              strokeWidth="1.6"
              strokeDasharray="5 4"
              markerEnd={`url(#${dashId})`}
            />
            <text
              x={(fromFb.cx + toFb.cx) / 2}
              y={feedbackY + 20}
              textAnchor="middle"
              fill={palette.muted}
              fontFamily={FONT}
              fontSize="12"
            >
              {feedback.label}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
