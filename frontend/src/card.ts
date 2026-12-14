import { LitElement, type TemplateResult, css, html, nothing } from "lit";
import { barColor, formulaAhead, heatColor, mergeRange, plotWeights, signed } from "./chart";
import type { HomeAssistant, ProgressPayload } from "./ha-types";

declare const __CARD_VERSION__: string;

interface CardConfig {
  type: string;
}

class FitnessProgressCard extends LitElement {
  static version = __CARD_VERSION__;
  hass?: HomeAssistant;
  private _config: CardConfig = { type: "custom:fitness-progress-card" };
  private _data: ProgressPayload | null = null;
  private _error: string | null = null;

  static override get properties() {
    return { hass: { attribute: false }, _data: { state: true }, _error: { state: true } };
  }

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  getConfig(): CardConfig {
    return this._config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._load();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
  }

  protected override updated(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && !this._data) this._load();
  }

  getCardSize(): number {
    return 8;
  }

  static getStubConfig(): CardConfig {
    return { type: "custom:fitness-progress-card" };
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      this._data = await this.hass.callWS<ProgressPayload>({ type: "fitness_log/progress" });
      this._error = null;
    } catch (err) {
      this._error = err instanceof Error ? err.message : "Could not load fitness progress";
    }
  }

  protected override render(): TemplateResult {
    if (this._error) return html`<div class="msg">${this._error}</div>`;
    if (!this._data) return html`<div class="msg">Loading…</div>`;
    const data = this._data;
    const p = data.projection;
    return html`
      <ha-card>
        ${this._weightHero(p)}
        ${this._todayRow(data)}
        ${this._weightChart(p)}
        ${this._last7(data)}
        ${this._heatmap(data)}
      </ha-card>
    `;
  }

  private _weightHero(p: ProgressPayload["projection"]): TemplateResult {
    if (!p) return html`<div class="hero muted">No weigh-ins yet</div>`;
    const remaining =
      p.remaining === null ? nothing : html`<span> · ${p.remaining.toFixed(1)} lb to go</span>`;
    const ahead = formulaAhead(p);
    const vs =
      ahead === null
        ? nothing
        : html`<div class="sub ${ahead ? "good" : "amber"}">
            ${ahead ? "Ahead of" : "Behind"} the formula
            ${p.formula_now !== null ? ` (${p.formula_now.toFixed(1)} lb)` : ""}
          </div>`;
    return html`
      <div class="hero">
        <div class="weight">${p.current.toFixed(1)} <span>lb</span></div>
        <div class="sub">
          ${signed(p.change)} lb from ${p.start.toFixed(1)}${remaining}
        </div>
        ${vs}
      </div>
    `;
  }

  private _todayRow(data: ProgressPayload): TemplateResult {
    const budget = data.calorie_budget;
    const cal = data.calories;
    const calClass = cal === null ? "" : cal <= budget ? "good" : "amber";
    return html`
      <div class="today">
        <div>
          <div class="label">Calories</div>
          <div class="num ${calClass}">${cal ?? "—"} <span>/ ${budget}</span></div>
        </div>
        <div>
          <div class="label">Protein</div>
          <div class="num">${data.protein_g ?? "—"} <span>/ ${data.protein_goal} g</span></div>
        </div>
        <div>
          <div class="label">Fiber</div>
          <div class="num">${data.fiber_g ?? "—"} <span>g</span></div>
        </div>
      </div>
    `;
  }

  private _weightChart(p: ProgressPayload["projection"]): TemplateResult {
    if (!p || p.actual.length === 0) return html`${nothing}`;
    const width = 320;
    const height = 120;
    const range = mergeRange(p.actual, p.formula);
    const actual = plotWeights(p.actual, width, height, range).path;
    const formula = plotWeights(p.formula, width, height, range).path;
    return html`
      <div class="chart">
        <div class="label">Weight</div>
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Weight history">
          ${formula
            ? html`<path d=${formula} fill="none" stroke=${barColor(false)} stroke-dasharray="4 3" stroke-width="2"></path>`
            : nothing}
          <path d=${actual} fill="none" stroke=${heatColor("under")} stroke-width="2.5"></path>
        </svg>
      </div>
    `;
  }

  private _last7(data: ProgressPayload): TemplateResult {
    const max = Math.max(data.calorie_budget, ...data.last7.map((d) => d.calories ?? 0), 1);
    return html`
      <div class="bars">
        <div class="label">Last 7 days</div>
        <div class="bar-row">
          ${data.last7.map((day) => {
            const h = day.calories === null ? 4 : Math.max(8, (day.calories / max) * 72);
            return html`<div class="bar" title=${day.date}>
              <div class="fill" style="height:${h}px;background:${barColor(day.over)}"></div>
              <div class="dow">${dow(day.date)}</div>
            </div>`;
          })}
        </div>
      </div>
    `;
  }

  private _heatmap(data: ProgressPayload): TemplateResult {
    return html`
      <div class="heat">
        <div class="label">Meal tracking</div>
        <div class="heat-grid">
          ${data.heatmap.map(
            (cell) =>
              html`<div
                class="cell"
                style="background:${heatColor(cell.status)}"
                title=${`${cell.date} ${cell.calories ?? ""}`}
              ></div>`,
          )}
        </div>
      </div>
    `;
  }

  static override styles = css`
    ha-card {
      padding: 16px;
      background: var(--card-background-color, #fff);
    }
    .msg {
      padding: 16px;
      color: var(--secondary-text-color);
    }
    .hero {
      margin-bottom: 12px;
    }
    .weight {
      font-size: 2rem;
      font-weight: 600;
      line-height: 1.1;
    }
    .weight span,
    .num span {
      font-size: 0.9rem;
      font-weight: 400;
      color: var(--secondary-text-color);
    }
    .sub {
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
    .good {
      color: #2e7d32;
    }
    .amber {
      color: #f9a825;
    }
    .today {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 12px 0;
    }
    .label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      margin-bottom: 4px;
    }
    .num {
      font-size: 1.15rem;
      font-weight: 600;
    }
    .chart svg {
      width: 100%;
      height: 120px;
    }
    .bar-row {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      height: 88px;
    }
    .bar {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
    }
    .fill {
      width: 100%;
      border-radius: 4px 4px 0 0;
      min-height: 4px;
    }
    .dow {
      font-size: 0.7rem;
      margin-top: 4px;
      color: var(--secondary-text-color);
    }
    .heat {
      margin-top: 12px;
    }
    .heat-grid {
      display: grid;
      grid-template-columns: repeat(14, 1fr);
      gap: 3px;
    }
    .cell {
      aspect-ratio: 1;
      border-radius: 2px;
    }
  `;
}

function dow(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return ["S", "M", "T", "W", "T", "F", "S"][date.getDay()] ?? "";
}

customElements.define("fitness-progress-card", FitnessProgressCard);

const windowWithCards = window as Window & {
  customCards?: { type: string; name: string; description: string }[];
};
windowWithCards.customCards = windowWithCards.customCards ?? [];
windowWithCards.customCards.push({
  type: "fitness-progress-card",
  name: "Fitness Progress",
  description: "Weight, calories, heatmap, and last 7 days for Fitness Log.",
});
