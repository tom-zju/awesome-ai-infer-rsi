const WATERMARK = "github.com/tom-zju/awesome-ai-infer-rsi";

const STYLE_PROPS = [
  "fill",
  "stroke",
  "stroke-width",
  "stroke-dasharray",
  "opacity",
  "font-size",
  "font-weight",
  "font-family",
  "text-anchor",
  "letter-spacing",
] as const;

function inlineComputedStyles(source: SVGSVGElement, clone: SVGSVGElement) {
  const srcNodes = [source, ...Array.from(source.querySelectorAll("*"))];
  const cloneNodes = [clone, ...Array.from(clone.querySelectorAll("*"))];
  srcNodes.forEach((src, index) => {
    const dst = cloneNodes[index];
    if (!(src instanceof Element) || !(dst instanceof Element)) return;
    const computed = getComputedStyle(src);
    for (const prop of STYLE_PROPS) {
      const value = computed.getPropertyValue(prop);
      if (value) dst.setAttribute(prop, value);
    }
  });
}

function serializeSvg(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  inlineComputedStyles(svg, clone);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clone.setAttribute("viewBox", "0 0 1280 720");
  clone.setAttribute("width", "1280");
  clone.setAttribute("height", "720");

  if (!clone.querySelector("[data-watermark='true']")) {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("data-watermark", "true");
    text.setAttribute("x", "1256");
    text.setAttribute("y", "706");
    text.setAttribute("text-anchor", "end");
    text.setAttribute("fill", "#78716c");
    text.setAttribute("opacity", "0.55");
    text.setAttribute("font-size", "11");
    text.textContent = WATERMARK;
    clone.appendChild(text);
  }

  const xml = new XMLSerializer().serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportDiagramSvg(svg: SVGSVGElement) {
  const source = serializeSvg(svg);
  downloadBlob(new Blob([source], { type: "image/svg+xml;charset=utf-8" }), "ai-infer-rsi-architecture.svg");
}

export async function exportDiagramPng(svg: SVGSVGElement, scale = 3) {
  const source = serializeSvg(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const image = await loadImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = 1280 * scale;
    canvas.height = 720 * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法创建 Canvas 上下文");
    const bg = getComputedStyle(svg).getPropertyValue("--diagram-bg").trim() || "#f6f1e7";
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG 导出失败");
    downloadBlob(png, "ai-infer-rsi-architecture.png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("SVG 栅格化失败"));
    img.src = url;
  });
}
