import { useEffect, useId, useState } from "react";
import type { ArchitectureDiagram, ArchitectureLoopTone } from "../types";

interface Props {
  diagram: ArchitectureDiagram;
}

const TONE_LABEL: Record<ArchitectureLoopTone, string> = {
  blue: "蓝",
  orange: "橙",
  purple: "紫",
  green: "绿",
};

function diagramSrc(image: string): string {
  return `${import.meta.env.BASE_URL}${image.replace(/^\//, "")}`;
}

export function ProjectArchShowcase({ diagram }: Props) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const src = diagramSrc(diagram.image);
  const kindLabel = diagram.kind === "official" ? "官方架构原图" : "基于原仓库/论文定制重绘";
  const walkthrough = diagram.walkthrough;
  const firstPrinciples = walkthrough.firstPrinciples;
  const endToEndRun = walkthrough.endToEndRun;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="arch-showcase">
      <figure className="arch-figure-card">
        <div className="arch-figure-toolbar">
          <span className={`arch-kind-pill ${diagram.kind}`}>{kindLabel}</span>
          <button className="arch-zoom-btn" type="button" onClick={() => setOpen(true)}>
            点击放大查看大图
          </button>
        </div>
        <button
          className="arch-figure-hit"
          type="button"
          onClick={() => setOpen(true)}
          aria-label="点击放大查看架构大图"
        >
          <img src={src} alt={diagram.caption} />
        </button>
        <figcaption className="arch-figure-caption">
          <p>{diagram.caption}</p>
          <a href={diagram.sourceUrl} target="_blank" rel="noreferrer">
            来源：{diagram.sourceLabel} ↗
          </a>
        </figcaption>
      </figure>

      <section className="arch-walkthrough" aria-labelledby={titleId}>
        <h3 id={titleId}>架构图深度解读</h3>

        <article className="arch-overview-callout">
          <h4>怎么看这张图</h4>
          <p>{walkthrough.overview}</p>
        </article>

        {firstPrinciples ? (
          <div className="arch-walkthrough-block">
            <h4>从第一性原理看：为什么必须长成这个架构</h4>
            <p className="arch-fp-lead">{firstPrinciples.lead}</p>
            <div className="arch-constraint-list">
              {firstPrinciples.constraints.map((constraint, index) => (
                <article key={constraint.title} className="arch-constraint-card">
                  <div className="arch-constraint-head">
                    <span className="arch-zone-index">{index + 1}</span>
                    <h5>{constraint.title}</h5>
                  </div>
                  <div className="arch-constraint-pair">
                    <div className="arch-constraint-side">
                      <p className="arch-constraint-kicker">底层约束</p>
                      <p>{constraint.detail}</p>
                    </div>
                    <div className="arch-constraint-side response">
                      <p className="arch-constraint-kicker">架构回应</p>
                      <p>{constraint.designResponse}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <aside className="arch-takeaway-callout">
              <p className="arch-constraint-kicker">因此架构自然长成这样</p>
              <p>{firstPrinciples.takeaway}</p>
            </aside>
          </div>
        ) : null}

        <div className="arch-walkthrough-block">
          <h4>核心闭环逐环深讲</h4>
          <div className="arch-loop-grid">
            {walkthrough.loops.map((loop) => (
              <article key={loop.name} className={`arch-loop-card tone-${loop.tone}`}>
                <div className="arch-loop-head">
                  <span className={`arch-tone-badge tone-${loop.tone}`}>{loop.order}</span>
                  <h5>{loop.name}</h5>
                </div>
                <p className="arch-loop-path">{loop.path}</p>
                <p className="arch-loop-detail">{loop.detail}</p>
                {loop.whyNeeded ? (
                  <p className="arch-why-needed">
                    <span>去掉这一环会怎样</span>
                    {loop.whyNeeded}
                  </p>
                ) : null}
                <span className="sr-only">色调 {TONE_LABEL[loop.tone]}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="arch-walkthrough-block">
          <h4>子系统 / 泳道逐模块讲透</h4>
          <div className="arch-zone-grid">
            {walkthrough.zones.map((zone, index) => (
              <article key={zone.title} className="arch-zone-card">
                <div className="arch-zone-head">
                  <span className="arch-zone-index">{index + 1}</span>
                  <h5>{zone.title}</h5>
                  <span className="pill">{zone.badge}</span>
                </div>
                <p>{zone.detail}</p>
              </article>
            ))}
          </div>
        </div>

        {endToEndRun ? (
          <div className="arch-walkthrough-block">
            <h4>跟着箭头走完一轮：端到端迭代走查</h4>
            <p className="arch-e2e-scenario">{endToEndRun.scenario}</p>
            <ol className="arch-e2e-timeline">
              {endToEndRun.steps.map((item) => (
                <li key={`${item.step}-${item.actor}`} className="arch-e2e-step">
                  <span className="arch-e2e-index">{item.step}</span>
                  <div>
                    <h5>{item.actor}</h5>
                    <p>{item.action}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </section>

      {open ? (
        <div
          className="arch-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="架构图全屏查看"
          onClick={() => setOpen(false)}
        >
          <button className="arch-lightbox-close" type="button" aria-label="关闭大图" onClick={() => setOpen(false)}>
            ×
          </button>
          <div className="arch-lightbox-stage" onClick={(event) => event.stopPropagation()}>
            <img src={src} alt={diagram.caption} />
            <div className="arch-lightbox-meta">
              <p>{diagram.caption}</p>
              <a href={diagram.sourceUrl} target="_blank" rel="noreferrer">
                来源：{diagram.sourceLabel} ↗
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
