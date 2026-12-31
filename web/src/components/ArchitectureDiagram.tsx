import { forwardRef, useMemo } from "react";
import type { LayerId, Project, ThemeMode } from "../types";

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
  loop1: string;
  loop2: string;
}

const PALETTES: Record<ThemeMode, Palette> = {
  light: {
    bg: "#f3f1ea",
    panel: "#ffffff",
    node: "#faf9f5",
    ink: "#1a1917",
    muted: "#5c5a54",
    line: "#e5e2d9",
    accent: "#3f5c4d",
    l4: "#2f6f8f",
    l3a: "#b56a2b",
    l3b: "#2f7d6d",
    l2: "#4c5d8a",
    l1: "#6b5b4b",
    rsi: "#3d3a34",
    loop1: "#3f6f8c",
    loop2: "#7a4ea3",
  },
  dark: {
    bg: "#16181d",
    panel: "#1a1c21",
    node: "#22252c",
    ink: "#f3f1ea",
    muted: "#b0ada4",
    line: "#343841",
    accent: "#9dccb4",
    l4: "#7eb6d4",
    l3a: "#e0a36a",
    l3b: "#7dccba",
    l2: "#9aadd8",
    l1: "#cbbba8",
    rsi: "#d8d4cb",
    loop1: "#8eb8d4",
    loop2: "#c4a6e0",
  },
};

const LAYER_KEY: Record<LayerId, keyof Palette> = {
  L4: "l4",
  L3A: "l3a",
  L3B: "l3b",
  L2: "l2",
  L1: "l1",
};

const FONT = "Inter, Noto Sans SC, PingFang SC, sans-serif";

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
  theme: ThemeMode;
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
  return Math.max(6, Math.floor((width - 14) / (fontSize * 0.56)));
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
  if (text.length <= maxChars * 2) {
    return [text.slice(0, maxChars), text.slice(maxChars)];
  }
  return [text.slice(0, maxChars), `${text.slice(maxChars, maxChars * 2 - 1)}…`];
}

function tint(hex: string, alpha: number) {
  const raw = hex.replace("#", "");
  const n = Number.parseInt(raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const LOOP1 = [
  { n: "1", title: "Profiling 与瓶颈诊断", sub: "定位瓶颈，估算优化收益" },
  { n: "2", title: "Agent 规划与任务编排", sub: "拆解任务，协调多个智能体" },
  { n: "3", title: "搜索算法与进化策略", sub: "生成候选方案，择优迭代" },
  { n: "4", title: "内部评测与验收", sub: "验证正确性与性能，按需回退" },
];

const LOOP2 = [
  { n: "5", title: "Memory 与知识积累", sub: "积累专家知识，跨任务复用经验" },
  { n: "6", title: "Harness 自我进化", sub: "改进工具、技能与工作流" },
  { n: "7", title: "递归自我改进", sub: "让新一代优化器继续改进自身" },
];

export const ArchitectureDiagram = forwardRef<SVGSVGElement, ArchitectureDiagramProps>(
  function ArchitectureDiagram({ projects, selectedId, theme, onSelect }, ref) {
    const c = PALETTES[theme];
    const byLayer = useMemo(() => {
      const groups: Record<LayerId, Project[]> = { L4: [], L3A: [], L3B: [], L2: [], L1: [] };
      for (const project of projects) groups[project.layer].push(project);
      return groups;
    }, [projects]);

    const nodes = useMemo(() => {
      return [
        ...placeRow(byLayer.L4, 122, 78, 838, 50, 8),
        ...placeGrid(byLayer.L3A, 128, 196, 400, 3, 44, 8, 8),
        ...placeGrid(byLayer.L3B, 556, 196, 400, 3, 44, 8, 8),
        ...placeRow(byLayer.L2, 122, 430, 838, 50, 8),
        ...placeGrid(byLayer.L1, 122, 548, 838, 3, 46, 8, 8),
      ];
    }, [byLayer]);

    return (
      <svg
        ref={ref}
        viewBox="0 0 1280 720"
        role="img"
        aria-label="AI Infer RSI 技术全景图：三层优化栈、跨层评测与双闭环"
        style={{ background: c.bg }}
      >
        <rect x="0" y="0" width="1280" height="720" fill={c.bg} />
        <text x="20" y="26" fill={c.ink} fontSize="16" fontWeight="700" fontFamily={FONT}>
          AI Infer RSI 技术全景图
        </text>
        <text x="20" y="42" fill={c.muted} fontSize="11" fontFamily={FONT}>
          点击项目节点进入完整技术档案 · 右侧为 1 阶与 2 阶 RSI 闭环
        </text>

        {[
          { id: "L3", y: 54, h: 86, title: "L3", sub: "服务系统层", color: c.l4 },
          { id: "L2", y: 150, h: 248, title: "L2", sub: "推理引擎层", color: c.l3a },
          { id: "L1", y: 408, h: 86, title: "L1", sub: "算子层", color: c.l2 },
          { id: "XL", y: 504, h: 188, title: "跨层", sub: "独立评测", color: c.l1 },
        ].map((rail) => (
          <g key={rail.id}>
            <rect x="14" y={rail.y} width="92" height={rail.h} rx="12" fill={c.panel} stroke={rail.color} />
            <text
              x="60"
              y={rail.y + rail.h / 2 - 6}
              textAnchor="middle"
              fill={c.ink}
              fontSize="15"
              fontWeight="700"
              fontFamily={FONT}
            >
              {rail.title}
            </text>
            <text x="60" y={rail.y + rail.h / 2 + 12} textAnchor="middle" fill={c.muted} fontSize="11" fontFamily={FONT}>
              {rail.sub}
            </text>
          </g>
        ))}

        <rect x="114" y="54" width="854" height="86" rx="14" fill={tint(c.l4, 0.1)} stroke={c.l4} />
        <text x="124" y="70" fill={c.l4} fontSize="11" fontWeight="700" fontFamily={FONT}>
          L3 服务系统层 · 推理服务与系统自主优化
        </text>

        <rect x="114" y="150" width="854" height="248" rx="14" fill={c.panel} stroke={c.line} />
        <rect x="120" y="158" width="416" height="232" rx="12" fill={tint(c.l3a, 0.1)} stroke={c.l3a} />
        <rect x="546" y="158" width="416" height="232" rx="12" fill={tint(c.l3b, 0.1)} stroke={c.l3b} />
        <text x="130" y="176" fill={c.l3a} fontSize="12" fontWeight="700" fontFamily={FONT}>
          路线 A · 现有推理引擎自主优化
        </text>
        <text x="556" y="176" fill={c.l3b} fontSize="12" fontWeight="700" fontFamily={FONT}>
          路线 B · 专用推理引擎自主生成
        </text>

        <rect x="114" y="408" width="854" height="86" rx="14" fill={tint(c.l2, 0.1)} stroke={c.l2} />
        <text x="124" y="424" fill={c.l2} fontSize="11" fontWeight="700" fontFamily={FONT}>
          L1 算子层 · Kernel 自主优化
        </text>
        <rect x="114" y="504" width="854" height="188" rx="14" fill={tint(c.l1, 0.1)} stroke={c.l1} />
        <text x="124" y="522" fill={c.l1} fontSize="11" fontWeight="700" fontFamily={FONT}>
          跨层独立评测与比较
        </text>

        {nodes.map((node) => {
          const selected = node.project.id === selectedId;
          const color = c[LAYER_KEY[node.project.layer]];
          const nameSize = node.w < 150 ? 10 : 11;
          const nameLines = wrapLabel(node.project.name, maxCharsForWidth(node.w, nameSize));
          const twoLine = nameLines.length > 1;
          const nameY = twoLine ? node.y + 14 : node.y + 18;
          const tagY = twoLine ? node.y + 40 : node.y + 34;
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

        <rect x="980" y="54" width="286" height="638" rx="16" fill={c.panel} stroke={c.rsi} />
        <text x="1123" y="78" textAnchor="middle" fill={c.ink} fontSize="14" fontWeight="700" fontFamily={FONT}>
          RSI 共性技术体系
        </text>
        <text x="1123" y="96" textAnchor="middle" fill={c.muted} fontSize="11" fontFamily={FONT}>
          1 阶改进系统 · 2 阶改进优化器
        </text>

        <text x="996" y="122" fill={c.loop1} fontSize="11" fontWeight="700" fontFamily={FONT}>
          闭环一 · 推理系统优化（1 阶）
        </text>
        {LOOP1.map((item, idx) => {
          const y = 132 + idx * 62;
          return (
            <g key={item.n}>
              <rect x="996" y={y} width="254" height="54" rx="10" fill={c.node} stroke={c.line} />
              <circle cx="1016" cy={y + 27} r="11" fill={tint(c.loop1, 0.18)} stroke={c.loop1} />
              <text x="1016" y={y + 31} textAnchor="middle" fill={c.loop1} fontSize="11" fontWeight="700" fontFamily={FONT}>
                {item.n}
              </text>
              <text x="1034" y={y + 22} fill={c.ink} fontSize="12" fontWeight="600" fontFamily={FONT}>
                {item.title}
              </text>
              <text x="1034" y={y + 40} fill={c.muted} fontSize="10" fontFamily={FONT}>
                {item.sub}
              </text>
            </g>
          );
        })}

        <text x="996" y="396" fill={c.loop2} fontSize="11" fontWeight="700" fontFamily={FONT}>
          闭环二 · 优化器自我改进（2 阶）
        </text>
        {LOOP2.map((item, idx) => {
          const y = 406 + idx * 62;
          return (
            <g key={item.n}>
              <rect x="996" y={y} width="254" height="54" rx="10" fill={c.node} stroke={c.line} />
              <circle cx="1016" cy={y + 27} r="11" fill={tint(c.loop2, 0.18)} stroke={c.loop2} />
              <text x="1016" y={y + 31} textAnchor="middle" fill={c.loop2} fontSize="11" fontWeight="700" fontFamily={FONT}>
                {item.n}
              </text>
              <text x="1034" y={y + 22} fill={c.ink} fontSize="12" fontWeight="600" fontFamily={FONT}>
                {item.title}
              </text>
              <text x="1034" y={y + 40} fill={c.muted} fontSize="10" fontFamily={FONT}>
                {item.sub}
              </text>
            </g>
          );
        })}

        <text x="1123" y="612" textAnchor="middle" fill={c.muted} fontSize="10" fontFamily={FONT}>
          用相同预算在新任务上验证改进
        </text>
        <path d="M968 560 C 976 560, 980 548, 996 536" fill="none" stroke={c.l1} strokeWidth="2" />
        <text x="996" y="668" fill={c.muted} fontSize="10" fontFamily={FONT}>
          跨层评测反馈回流全栈
        </text>

        <text data-watermark="true" x="1258" y="708" textAnchor="end" fill={c.muted} opacity="0.7" fontSize="11" fontFamily={FONT}>
          github.com/tom-zju/awesome-ai-infer-rsi
        </text>
      </svg>
    );
  },
);
