import { forwardRef, useMemo } from "react";
import type { LayerId, Project } from "../types";

export type DiagramTheme = "light" | "dark";

interface Palette {
  bg: string;
  panel: string;
  node: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  l4: string;
  l3a: string;
  l3b: string;
  l2: string;
  l1: string;
  rsi: string;
}

const PALETTES: Record<DiagramTheme, Palette> = {
  light: {
    bg: "#f7f1e6",
    panel: "#fffaf2",
    node: "#fffdf8",
    ink: "#1c1915",
    muted: "#5f584e",
    line: "#d8cfc0",
    accent: "#0f5f59",
    l4: "#0f766e",
    l3a: "#1d4ed8",
    l3b: "#6d28d9",
    l2: "#c2410c",
    l1: "#be185d",
    rsi: "#1e293b",
  },
  dark: {
    bg: "#141b26",
    panel: "#1c2533",
    node: "#222c3c",
    ink: "#f3efe6",
    muted: "#b3aa9c",
    line: "#334155",
    accent: "#5eead4",
    l4: "#2dd4bf",
    l3a: "#60a5fa",
    l3b: "#c4b5fd",
    l2: "#fb923c",
    l1: "#f472b6",
    rsi: "#e2e8f0",
  },
};

const LAYER_KEY: Record<LayerId, keyof Palette> = {
  L4: "l4",
  L3A: "l3a",
  L3B: "l3b",
  L2: "l2",
  L1: "l1",
};

const FONT = "IBM Plex Sans, Noto Sans SC, sans-serif";

interface NodeBox {
  project: Project;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ArchitectureDiagramProps {
  projects: Project[];
  selectedId: string | null;
  theme: DiagramTheme;
  onSelect: (id: string) => void;
}

function placeRow(projects: Project[], x: number, y: number, w: number, h: number, gap: number): NodeBox[] {
  if (!projects.length) return [];
  const nodeW = (w - gap * (projects.length - 1)) / projects.length;
  return projects.map((project, i) => ({
    project,
    x: x + i * (nodeW + gap),
    y,
    w: nodeW,
    h,
  }));
}

function placeGrid(
  projects: Project[],
  x: number,
  y: number,
  w: number,
  cols: number,
  nodeH: number,
  gapX: number,
  gapY: number,
): NodeBox[] {
  const nodeW = (w - gapX * (cols - 1)) / cols;
  return projects.map((project, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      project,
      x: x + col * (nodeW + gapX),
      y: y + row * (nodeH + gapY),
      w: nodeW,
      h: nodeH,
    };
  });
}

function maxCharsForWidth(width: number, fontSize: number) {
  return Math.max(6, Math.floor((width - 14) / (fontSize * 0.58)));
}

function wrapLabel(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const separators = [" / ", " ", "-"];
  let best: string[] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const sep of separators) {
    let from = 0;
    while (from < text.length) {
      const idx = text.indexOf(sep, from);
      if (idx <= 0) break;
      const left = (sep === "-" ? text.slice(0, idx + 1) : text.slice(0, idx)).trim();
      const right = text.slice(idx + sep.length).trim();
      if (left && right && left.length <= maxChars + 2 && right.length <= maxChars + 2) {
        const score = Math.abs(left.length - right.length);
        if (score < bestScore) {
          best = [left, right];
          bestScore = score;
        }
      }
      from = idx + sep.length;
    }
    if (best) return best;
  }
  return [text.slice(0, maxChars), text.slice(maxChars)];
}

function tint(hex: string, alpha: number) {
  const raw = hex.replace("#", "");
  const n = Number.parseInt(raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const ArchitectureDiagram = forwardRef<SVGSVGElement, ArchitectureDiagramProps>(
  function ArchitectureDiagram({ projects, selectedId, theme, onSelect }, ref) {
    const c = PALETTES[theme];
    const byLayer = useMemo(() => {
      const groups: Record<LayerId, Project[]> = { L4: [], L3A: [], L3B: [], L2: [], L1: [] };
      for (const project of projects) groups[project.layer].push(project);
      return groups;
    }, [projects]);

    const nodes = useMemo(() => {
      const l3aCore = byLayer.L3A.filter((project) => project.id !== "cannbot");
      return [
        ...placeRow(byLayer.L4, 122, 70, 854, 46, 8),
        ...placeGrid(l3aCore, 126, 168, 404, 2, 40, 8, 6),
        ...placeGrid(byLayer.L3B, 562, 168, 404, 2, 40, 8, 6),
        ...placeRow(byLayer.L2, 122, 438, 854, 46, 8),
        ...placeRow(byLayer.L1, 122, 536, 854, 52, 8),
      ];
    }, [byLayer]);

    const highlightDomestic = selectedId === "cannbot" || selectedId === "cake2";

    return (
      <svg
        ref={ref}
        viewBox="0 0 1280 720"
        role="img"
        aria-label="AI Infer RSI 四层架构与自进化闭环"
        style={{ background: c.bg }}
      >
        <rect x="0" y="0" width="1280" height="720" fill={c.bg} />
        <text x="20" y="26" fill={c.ink} fontSize="16" fontWeight="700" fontFamily={FONT}>
          AI Infer RSI · 四层闭环架构
        </text>
        <text x="20" y="42" fill={c.muted} fontSize="11" fontFamily={FONT}>
          点击节点查看五要素详情 · 右侧 RSI 引擎自底向上回流
        </text>

        {[
          { id: "L4", y: 52, h: 74, title: "L4", sub: "服务系统层", color: c.l4 },
          { id: "L3", y: 136, h: 268, title: "L3", sub: "推理引擎层", color: c.l3a },
          { id: "L2", y: 414, h: 82, title: "L2", sub: "算子层", color: c.l2 },
          { id: "L1", y: 514, h: 90, title: "L1", sub: "评测验证层", color: c.l1 },
        ].map((rail) => (
          <g key={rail.id}>
            <rect x="14" y={rail.y} width="92" height={rail.h} rx="12" fill={c.panel} stroke={rail.color} />
            <text
              x="60"
              y={rail.y + rail.h / 2 - 4}
              textAnchor="middle"
              fill={c.ink}
              fontSize="16"
              fontWeight="700"
              fontFamily={FONT}
            >
              {rail.title}
            </text>
            <text x="60" y={rail.y + rail.h / 2 + 14} textAnchor="middle" fill={c.muted} fontSize="11" fontFamily={FONT}>
              {rail.sub}
            </text>
          </g>
        ))}

        <rect x="114" y="52" width="870" height="74" rx="14" fill={tint(c.l4, 0.1)} stroke={c.l4} />
        <text x="124" y="66" fill={c.l4} fontSize="11" fontWeight="700" fontFamily={FONT}>
          L4 服务系统层
        </text>

        <rect x="114" y="136" width="870" height="268" rx="14" fill={c.panel} stroke={c.line} />
        <rect x="120" y="146" width="424" height="248" rx="12" fill={tint(c.l3a, 0.1)} stroke={c.l3a} />
        <rect x="554" y="146" width="424" height="248" rx="12" fill={tint(c.l3b, 0.1)} stroke={c.l3b} />
        <text x="130" y="162" fill={c.l3a} fontSize="12" fontWeight="700" fontFamily={FONT}>
          路线 A · 推理引擎优化（存量演进）
        </text>
        <text x="564" y="162" fill={c.l3b} fontSize="12" fontWeight="700" fontFamily={FONT}>
          路线 B · 推理引擎生成（专用合成）
        </text>

        <g onClick={() => onSelect(selectedId === "cannbot" ? "cake2" : "cannbot")} style={{ cursor: "pointer" }}>
          <rect
            x="126"
            y="364"
            width="412"
            height="22"
            rx="8"
            fill={highlightDomestic ? tint(c.l3a, 0.22) : c.panel}
            stroke={highlightDomestic ? c.l3a : c.line}
          />
          <text x="332" y="379" textAnchor="middle" fill={c.ink} fontSize="11" fontFamily={FONT}>
            国产生态专题：CANNBot · CAKE2（华为昇腾）
          </text>
        </g>

        <rect x="114" y="414" width="870" height="82" rx="14" fill={tint(c.l2, 0.1)} stroke={c.l2} />
        <text x="124" y="430" fill={c.l2} fontSize="11" fontWeight="700" fontFamily={FONT}>
          L2 算子层
        </text>
        <rect x="114" y="514" width="870" height="90" rx="14" fill={tint(c.l1, 0.1)} stroke={c.l1} />
        <text x="124" y="530" fill={c.l1} fontSize="11" fontWeight="700" fontFamily={FONT}>
          L1 评测验证层
        </text>

        {nodes.map((node) => {
          const selected = node.project.id === selectedId;
          const color = c[LAYER_KEY[node.project.layer]];
          const nameSize = node.project.layer === "L1" ? 10 : 11;
          const nameLines = wrapLabel(node.project.name, maxCharsForWidth(node.w, nameSize));
          const twoLine = nameLines.length > 1;
          const nameY = twoLine ? node.y + 14 : node.y + 17;
          const tagY = twoLine ? node.y + 42 : node.y + 32;
          return (
            <g
              key={node.project.id}
              data-node-id={node.project.id}
              data-selected={selected ? "true" : "false"}
              onClick={() => onSelect(node.project.id)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx="9"
                fill={selected ? tint(color, 0.22) : c.node}
                stroke={selected ? color : c.line}
                strokeWidth={selected ? 2.2 : 1}
              />
              {nameLines.map((line, index) => (
                <text
                  key={`${node.project.id}-name-${index}`}
                  x={node.x + 8}
                  y={nameY + index * 12}
                  fill={c.ink}
                  fontSize={nameSize}
                  fontWeight="700"
                  fontFamily={FONT}
                >
                  {line}
                </text>
              ))}
              <text x={node.x + 8} y={tagY} fill={c.muted} fontSize="10" fontFamily={FONT}>
                {node.project.tag}
              </text>
            </g>
          );
        })}

        <rect x="996" y="52" width="268" height="552" rx="16" fill={c.panel} stroke={c.rsi} />
        <text x="1130" y="76" textAnchor="middle" fill={c.ink} fontSize="15" fontWeight="700" fontFamily={FONT}>
          RSI 自进化引擎
        </text>
        <text x="1130" y="94" textAnchor="middle" fill={c.muted} fontSize="11" fontFamily={FONT}>
          闭环回流 L2 / L3 / L4
        </text>

        {[
          { y: 486, stage: "STAGE 01", title: "Profiling 与反馈诊断" },
          { y: 386, stage: "STAGE 02", title: "Memory 与知识沉淀" },
          { y: 286, stage: "STAGE 03", title: "搜索与进化策略" },
          { y: 186, stage: "STAGE 04", title: "Harness 自我进化" },
        ].map((item, idx, arr) => (
          <g key={item.stage}>
            <rect x="1014" y={item.y} width="232" height="78" rx="12" fill={c.node} stroke={c.line} />
            <text x="1030" y={item.y + 30} fill={c.accent} fontSize="11" fontWeight="700" fontFamily={FONT}>
              {item.stage}
            </text>
            <text x="1030" y={item.y + 52} fill={c.ink} fontSize="13" fontWeight="600" fontFamily={FONT}>
              {item.title}
            </text>
            {idx < arr.length - 1 ? (
              <g>
                <line x1="1130" y1={item.y} x2="1130" y2={item.y - 18} stroke={c.accent} strokeWidth="2" />
                <polygon
                  points={`1130,${item.y - 22} 1125,${item.y - 14} 1135,${item.y - 14}`}
                  fill={c.accent}
                />
              </g>
            ) : null}
          </g>
        ))}

        <path d="M984 563 C 996 563, 1000 538, 1014 525" fill="none" stroke={c.l1} strokeWidth="2" />
        <text x="1004" y="620" fill={c.muted} fontSize="10" fontFamily={FONT}>
          L1 评测反馈
        </text>
        <path
          d="M1130 186 L1130 172 L1248 172 L1248 16 L990 16 L990 48"
          fill="none"
          stroke={c.accent}
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <polygon points="990,54 985,46 995,46" fill={c.accent} />
        <text x="1118" y="12" textAnchor="middle" fill={c.muted} fontSize="10" fontFamily={FONT}>
          回流优化
        </text>

        <text data-watermark="true" x="1258" y="708" textAnchor="end" fill={c.muted} opacity="0.7" fontSize="11" fontFamily={FONT}>
          github.com/tom-zju/awesome-ai-infer-rsi
        </text>
      </svg>
    );
  },
);
