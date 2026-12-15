import { css } from "lit";

export const tokens = css`
  :host {
    --fl-bg: #070707;
    --fl-card: #111111;
    --fl-fg: #fcfcfc;
    --fl-muted: rgba(252, 252, 252, 0.55);
    --fl-faint: rgba(252, 252, 252, 0.36);
    --fl-stroke: rgba(252, 252, 252, 0.12);
    --fl-track: rgba(252, 252, 252, 0.1);
    --fl-hover: rgba(252, 252, 252, 0.08);
    --fl-blue: #3b82f6;
    --fl-orange: #f59e0b;
    --fl-green: #00c972;
    --fl-empty: #2a2a2a;
    --fl-pill: #123d2c;
    --fl-raised: #1a1a1a;
    --fl-formula: #94a3b8;
    --fl-heat-progress: #2e5c45;
    --fl-heat-tracked: #4f9a72;
    --fl-heat-under: #6fdc9f;
    --fl-blue-soft: rgba(59, 130, 246, 0.18);
    --fl-radius: 16px;
    --fl-font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    display: block;
    height: 100%;
    color: var(--fl-fg);
    font-family: var(--fl-font);
    background: var(--fl-bg);
    -webkit-font-smoothing: antialiased;
  }
  :host([light]) {
    --fl-bg: #fcfcfc;
    --fl-card: #fcfcfc;
    --fl-fg: #141414;
    --fl-muted: rgba(20, 20, 20, 0.6);
    --fl-faint: rgba(20, 20, 20, 0.36);
    --fl-stroke: rgba(20, 20, 20, 0.12);
    --fl-track: rgba(20, 20, 20, 0.1);
    --fl-hover: rgba(20, 20, 20, 0.06);
    --fl-empty: #ececec;
    --fl-pill: #d8f5e6;
    --fl-green: #009957;
    --fl-raised: #f2f2f2;
    --fl-heat-progress: #b9e4cb;
    --fl-heat-tracked: #6cc596;
    --fl-heat-under: #1f9d5c;
    --fl-blue-soft: rgba(59, 130, 246, 0.12);
  }
`;
