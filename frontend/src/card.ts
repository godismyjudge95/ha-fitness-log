import { LitElement, type TemplateResult, css, html, nothing } from "lit";
import {
  AMBER,
  BLUE,
  FORMULA,
  calorieBars,
  formulaAhead,
  longDate,
  plotSeries,
  ringPct,
  seriesRange,
  shortDate,
  signed,
  weightPct,
} from "./chart";
import type {
  ActivityRow,
  FoodRow,
  HomeAssistant,
  ProgressPayload,
  Projection,
  SleepRow,
  WeeklyRow,
  WeighInRow,
  WorkoutRow,
} from "./ha-types";
import { tokens } from "./styles";

declare const __CARD_VERSION__: string;

type Tab =
  | "progress"
  | "ideas"
  | "food"
  | "weekly"
  | "weigh-ins"
  | "activity"
  | "sleep"
  | "workouts";

const LOG_TABS: { id: Tab; label: string }[] = [
  { id: "food", label: "Food" },
  { id: "weekly", label: "Weekly" },
  { id: "weigh-ins", label: "Weigh-ins" },
  { id: "activity", label: "Activity" },
  { id: "sleep", label: "Sleep" },
  { id: "workouts", label: "Workouts" },
];

interface CardConfig {
  type: string;
}

class FitnessProgressCard extends LitElement {
  static version = __CARD_VERSION__;
  hass?: HomeAssistant;
  private _config: CardConfig = { type: "custom:fitness-progress-card" };
  private _data: ProgressPayload | null = null;
  private _error: string | null = null;
  private _tab: Tab = "progress";
  private _weight = "";
  private _busy: string | null = null;

  static override get properties() {
    return {
      hass: { attribute: false },
      _data: { state: true },
      _error: { state: true },
      _tab: { state: true },
      _weight: { state: true },
      _busy: { state: true },
    };
  }

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  getConfig(): CardConfig {
    return this._config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._syncTheme();
    this._load();
  }

  protected override updated(changed: Map<string, unknown>): void {
    if (changed.has("hass")) {
      this._syncTheme();
      if (this.hass && !this._data) this._load();
    }
  }

  getCardSize(): number {
    return 16;
  }

  static getStubConfig(): CardConfig {
    return { type: "custom:fitness-progress-card" };
  }

  private _syncTheme(): void {
    this.toggleAttribute("light", this.hass?.themes?.darkMode === false);
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      this._data = await this.hass.callWS<ProgressPayload>({ type: "fitness_log/progress" });
      this._error = null;
      if (!this._weight) {
        const helper = this.hass.states["input_number.fitness_weight"];
        const fromHelper = helper ? Number(helper.state) : NaN;
        const current = this._data.projection?.current;
        const value = Number.isFinite(fromHelper) ? fromHelper : current;
        if (value !== undefined) this._weight = value.toFixed(1);
      }
    } catch (err) {
      this._error = err instanceof Error ? err.message : "Could not load fitness progress";
    }
  }

  protected override render(): TemplateResult {
    if (this._error) return html`<div class="page"><div class="msg">${this._error}</div></div>`;
    if (!this._data) return html`<div class="page"><div class="msg">Loading…</div></div>`;
    return html`
      <div class="page">
        <header>
          <h1>Fitness</h1>
          <a class="chat" href="https://grok.bot" target="_blank" rel="noreferrer">Chat with Fitness Bot</a>
        </header>
        <nav class="tabs" role="tablist">
          <button class=${this._tab === "progress" ? "on" : ""} @click=${() => (this._tab = "progress")}>
            Progress
          </button>
          <button class=${this._tab === "ideas" ? "on" : ""} @click=${() => (this._tab = "ideas")}>
            Food Ideas
          </button>
        </nav>
        ${this._tab === "progress"
          ? this._progress(this._data)
          : this._tab === "ideas"
            ? this._ideas(this._data)
            : this._logs(this._data)}
      </div>
    `;
  }

  private _progress(data: ProgressPayload): TemplateResult {
    return html`
      ${this._hero(data.projection)}
      <h2>Latest · ${longDate(data.date)}</h2>
      <div class="metrics">
        ${this._metric(
          "Calories",
          data.calories,
          data.calorie_budget,
          "",
          data.calories === null
            ? ""
            : data.calories > data.calorie_budget
              ? `${(data.calories - data.calorie_budget).toLocaleString()} over`
              : `${(data.calorie_budget - data.calories).toLocaleString()} under`,
          data.calories !== null && data.calories > data.calorie_budget ? AMBER : BLUE,
        )}
        ${this._metric(
          "Protein",
          data.protein_g,
          data.protein_goal,
          " g",
          data.protein_g === null
            ? data.fiber_g !== null
              ? `${data.fiber_g} g fiber`
              : ""
            : `${Math.max(data.protein_goal - data.protein_g, 0)} g to go${
                data.fiber_g !== null ? ` · ${data.fiber_g} g fiber` : ""
              }`,
          BLUE,
        )}
      </div>
      <div class="charts">
        ${this._weightChart(data.projection)}
        ${this._calorieChart(data)}
      </div>
      ${this._heatmap(data)}
      ${this._quickLog(data)}
      <nav class="logs" aria-label="Logs">
        ${LOG_TABS.map(
          (tab) => html`<button @click=${() => (this._tab = tab.id)}>${tab.label}</button>`,
        )}
      </nav>
    `;
  }

  private _hero(p: Projection | null): TemplateResult {
    if (!p) {
      return html`<section class="card hero">
        <div class="hero-copy">
          <div class="kicker">Current weight</div>
          <div class="weight">— <span>lbs</span></div>
          <div class="sub">No weigh-ins yet. Save a weight below.</div>
        </div>
      </section>`;
    }
    const pct = weightPct(p);
    const remaining =
      p.remaining === null ? "" : ` · ${p.remaining.toFixed(1)} to go`;
    const goal = p.goal_weight === null ? "" : ` · goal ${p.goal_weight}`;
    const ahead = formulaAhead(p);
    return html`
      <section class="card hero">
        ${this._ring(pct, BLUE)}
        <div class="hero-copy">
          <div class="kicker">Current weight · ${shortDate(p.current_date)}</div>
          <div class="weight-row">
            <div class="weight">${p.current.toFixed(1)} <span>lbs</span></div>
            <span class="pill ${p.change <= 0 ? "good" : ""}">${signed(p.change)} lbs</span>
          </div>
          <div class="sub">From ${p.start.toFixed(1)}${goal}${remaining}</div>
          ${ahead === null
            ? nothing
            : html`<div class="sub ${ahead ? "good-text" : "amber-text"}">
                ${ahead ? "Ahead of" : "Behind"} the formula
                ${p.formula_now !== null ? ` (${p.formula_now.toFixed(1)} lb)` : ""}
              </div>`}
        </div>
      </section>
    `;
  }

  private _metric(
    label: string,
    value: number | null,
    goal: number,
    unit: string,
    hint: string,
    color: string,
  ): TemplateResult {
    const pct = ringPct(value, goal);
    const shown = value === null ? "—" : Math.round(value).toLocaleString();
    const percent = value === null ? "" : `${Math.round(pct * 100)}%`;
    return html`
      <section class="card metric">
        ${this._ring(pct, color, percent)}
        <div>
          <div class="kicker">${label}</div>
          <div class="num">${shown} <span>/ ${goal.toLocaleString()}${unit}</span></div>
          ${hint ? html`<div class="sub">${hint}</div>` : nothing}
        </div>
      </section>
    `;
  }

  private _ring(pct: number, color: string, label = ""): TemplateResult {
    const r = 15.5;
    const c = 2 * Math.PI * r;
    const filled = Math.max(0, Math.min(1, pct));
    return html`
      <svg class="ring" viewBox="0 0 36 36" aria-hidden="true">
        <circle class="track" cx="18" cy="18" r=${r}></circle>
        ${filled > 0
          ? html`<circle
              class="value"
              cx="18"
              cy="18"
              r=${r}
              stroke=${color}
              stroke-dasharray=${`${(filled * c).toFixed(2)} ${c.toFixed(2)}`}
              transform="rotate(-90 18 18)"
            ></circle>`
          : nothing}
        ${label
          ? html`<text x="18" y="20.2" text-anchor="middle">${label}</text>`
          : nothing}
      </svg>
    `;
  }

  private _weightChart(p: Projection | null): TemplateResult {
    const width = 520;
    const height = 220;
    if (!p || p.actual.length === 0) {
      return html`<section class="card chart-card">
        <div class="chart-title">Weight projection</div>
        <div class="empty">Save a weigh-in to draw the line.</div>
      </section>`;
    }
    const range = seriesRange([p.actual, p.formula, p.burn]);
    const actual = plotSeries(p.actual, width, height, range.x0, range.x1, range.yMin, range.yMax);
    const formula = plotSeries(p.formula, width, height, range.x0, range.x1, range.yMin, range.yMax);
    const burn = plotSeries(p.burn, width, height, range.x0, range.x1, range.yMin, range.yMax);
    const yTop = Math.round(range.yMax);
    const yBot = Math.round(range.yMin);
    const end = p.goal_date ? shortDate(p.goal_date) : "";
    return html`
      <section class="card chart-card">
        <div class="chart-title">Weight projection</div>
        <div class="legend">
          <span><i class="swatch" style="background:${BLUE}"></i> Weight</span>
          <span><i class="swatch" style="background:${AMBER}"></i> Your actual burn</span>
          <span><i class="swatch dash" style="background:${FORMULA}"></i> Formula burn</span>
        </div>
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Weight projection">
          <text class="axis" x="8" y="18">${yTop} lbs</text>
          <text class="axis" x="8" y="${height - 28}">${yBot} lbs</text>
          ${end ? html`<text class="axis end" x="${width - 8}" y="${height - 8}">${end}</text>` : nothing}
          ${formula
            ? html`<path d=${formula} fill="none" stroke=${FORMULA} stroke-dasharray="4 4" stroke-width="2"></path>`
            : nothing}
          ${burn
            ? html`<path d=${burn} fill="none" stroke=${AMBER} stroke-width="2"></path>`
            : nothing}
          <path d=${actual} fill="none" stroke=${BLUE} stroke-width="2.4"></path>
        </svg>
      </section>
    `;
  }

  private _calorieChart(data: ProgressPayload): TemplateResult {
    const width = 520;
    const height = 220;
    const series = data.calories_series;
    if (series.every((d) => d.calories === null)) {
      return html`<section class="card chart-card">
        <div class="chart-title">Net calories</div>
        <div class="empty">No food totals yet.</div>
      </section>`;
    }
    const { bars, budgetY, max } = calorieBars(series, width, height);
    const budget = data.calorie_budget;
    return html`
      <section class="card chart-card">
        <div class="chart-title">Net calories</div>
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Net calories">
          <text class="axis" x="8" y="18">${Math.round(max).toLocaleString()} cal</text>
          <text class="axis" x="8" y="${budgetY + 4}">${budget.toLocaleString()}</text>
          <line
            x1="40"
            x2="${width - 52}"
            y1=${budgetY}
            y2=${budgetY}
            stroke=${FORMULA}
            stroke-dasharray="3 4"
          ></line>
          ${bars.map(
            (bar) =>
              html`<rect
                x=${bar.x.toFixed(1)}
                y=${bar.y.toFixed(1)}
                width=${bar.w.toFixed(1)}
                height=${Math.max(bar.h, 0).toFixed(1)}
                fill=${bar.color}
                rx="1"
              ></rect>`,
          )}
        </svg>
      </section>
    `;
  }

  private _heatmap(data: ProgressPayload): TemplateResult {
    const meals = data.meals;
    const summary =
      meals.total === 0
        ? "No meal days yet"
        : `${meals.tracked} of ${meals.total} days · ${meals.streak}-day streak · best ${meals.best}`;
    return html`
      <section class="card heat-card">
        <div class="chart-title">Meal tracking</div>
        <div class="sub">${summary}</div>
        <div class="heat-grid">
          ${data.heatmap.map(
            (cell) =>
              html`<div class="cell ${cell.status}" title=${`${cell.date} ${cell.calories ?? ""}`}></div>`,
          )}
        </div>
      </section>
    `;
  }

  private _quickLog(data: ProgressPayload): TemplateResult {
    return html`
      <section class="card quick">
        <div class="chart-title">Quick log</div>
        <div class="actions">
          <button ?disabled=${this._busy !== null} @click=${() => this._run("script.fitness_tap_sleep")}>
            Sleep
          </button>
          <button ?disabled=${this._busy !== null} @click=${() => this._run("script.fitness_tap_water")}>
            Water${data.water ? " · done" : ""}
          </button>
          <button ?disabled=${this._busy !== null} @click=${() => this._run("script.fitness_tap_quiet")}>
            Quiet${data.quiet_min ? ` · ${data.quiet_min} min` : ""}
          </button>
        </div>
        <div class="weight-log">
          <label>
            Weight
            <input
              type="number"
              step="0.1"
              .value=${this._weight}
              @input=${(event: Event) => {
                this._weight = (event.target as HTMLInputElement).value;
              }}
            />
          </label>
          <button class="save" ?disabled=${this._busy !== null} @click=${this._saveWeight}>
            Save weight
          </button>
        </div>
        ${this._busy === "ok" ? html`<div class="sub good-text">Saved</div>` : nothing}
        ${this._busy && this._busy !== "ok" && this._busy !== "busy"
          ? html`<div class="sub amber-text">${this._busy}</div>`
          : nothing}
      </section>
    `;
  }

  private _ideas(data: ProgressPayload): TemplateResult {
    const text = data.ideas.markdown.trim();
    return html`
      <section class="card ideas">
        <div class="chart-title">Food ideas</div>
        ${data.ideas.updated ? html`<div class="sub">${data.ideas.updated}</div>` : nothing}
        ${text ? this._markdown(text) : html`<div class="empty">Fitness Bot has not sent ideas yet.</div>`}
      </section>
    `;
  }

  private _logs(data: ProgressPayload): TemplateResult {
    const back = html`<button class="back" @click=${() => (this._tab = "progress")}>Progress</button>`;
    if (this._tab === "food") return html`${back}${this._foodTable(data.food)}`;
    if (this._tab === "weekly") return html`${back}${this._weeklyTable(data.weekly)}`;
    if (this._tab === "weigh-ins") return html`${back}${this._weighTable(data.weigh_ins)}`;
    if (this._tab === "activity") return html`${back}${this._activityTable(data.activity)}`;
    if (this._tab === "sleep") return html`${back}${this._sleepTable(data.sleep)}`;
    return html`${back}${this._workoutTable(data.workouts)}`;
  }

  private _foodTable(rows: FoodRow[]): TemplateResult {
    return this._table(
      "Food",
      ["Date", "Calories", "Protein", "Fiber"],
      rows,
      (row) => [
        longDate(row.date),
        row.calories === null ? "—" : String(row.calories),
        row.protein_g === null ? "—" : `${row.protein_g} g`,
        row.fiber_g === null ? "—" : `${row.fiber_g} g`,
      ],
      (row) => (row.under === false ? "over" : ""),
    );
  }

  private _weeklyTable(rows: WeeklyRow[]): TemplateResult {
    return this._table(
      "Weekly",
      ["Week", "Days", "Calories", "Protein", "Under"],
      rows,
      (row) => [
        `${shortDate(row.start)} – ${shortDate(row.end)}`,
        String(row.days),
        String(row.calories),
        `${row.protein_g} g`,
        `${row.days_under}/${row.days}`,
      ],
    );
  }

  private _weighTable(rows: WeighInRow[]): TemplateResult {
    return this._table(
      "Weigh-ins",
      ["Date", "Weight", "Notes"],
      rows,
      (row) => [longDate(row.date), `${row.weight_lbs} lb`, row.notes || ""],
    );
  }

  private _activityTable(rows: ActivityRow[]): TemplateResult {
    return this._table(
      "Activity",
      ["Date", "Steps"],
      rows,
      (row) => [longDate(row.date), row.steps.toLocaleString()],
    );
  }

  private _sleepTable(rows: SleepRow[]): TemplateResult {
    return this._table(
      "Sleep",
      ["Date", "Hours", "Band"],
      rows,
      (row) => [longDate(row.date), row.hours === null ? "—" : String(row.hours), row.band || ""],
    );
  }

  private _workoutTable(rows: WorkoutRow[]): TemplateResult {
    return this._table(
      "Workouts",
      ["Date", "Done", "Note"],
      rows,
      (row) => [row.date ? longDate(row.date) : "—", row.done ? "yes" : "no", row.note || ""],
    );
  }

  private _table<T>(
    title: string,
    headers: string[],
    rows: T[],
    cells: (row: T) => string[],
    rowClass: (row: T) => string = () => "",
  ): TemplateResult {
    return html`
      <section class="card table-card">
        <div class="chart-title">${title}</div>
        ${rows.length === 0
          ? html`<div class="empty">Nothing here yet.</div>`
          : html`<table>
              <thead>
                <tr>
                  ${headers.map((h) => html`<th>${h}</th>`)}
                </tr>
              </thead>
              <tbody>
                ${rows.map(
                  (row) => html`<tr class=${rowClass(row)}>
                    ${cells(row).map((cell) => html`<td>${cell}</td>`)}
                  </tr>`,
                )}
              </tbody>
            </table>`}
      </section>
    `;
  }

  private _markdown(text: string): TemplateResult {
    return html`<div class="md">
      ${text.split("\n").map((line) => {
        if (line.startsWith("## ")) return html`<h3>${line.slice(3)}</h3>`;
        if (line.startsWith("# ")) return html`<h3>${line.slice(2)}</h3>`;
        if (line.startsWith("- ")) return html`<li>${line.slice(2)}</li>`;
        if (!line.trim()) return html`<div class="md-gap"></div>`;
        return html`<p>${line}</p>`;
      })}
    </div>`;
  }

  private async _run(entityId: string): Promise<void> {
    if (!this.hass) return;
    this._busy = "busy";
    try {
      const [, service] = entityId.split(".");
      await this.hass.callService("script", service);
      await this._load();
      this._busy = "ok";
    } catch (err) {
      this._busy = err instanceof Error ? err.message : "Tap failed";
    }
  }

  private async _saveWeight(): Promise<void> {
    if (!this.hass) return;
    const value = Number(this._weight);
    if (!Number.isFinite(value) || value <= 0) {
      this._busy = "Enter a weight";
      return;
    }
    this._busy = "busy";
    try {
      await this.hass.callService("input_number", "set_value", {
        entity_id: "input_number.fitness_weight",
        value,
      });
      await this.hass.callService("script", "fitness_log_weight");
      await this._load();
      this._busy = "ok";
    } catch (err) {
      this._busy = err instanceof Error ? err.message : "Save failed";
    }
  }

  static override styles = [
    tokens,
    css`
      .page {
        box-sizing: border-box;
        min-height: 100%;
        max-width: 1080px;
        margin: 0 auto;
        padding: 20px 20px 48px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }
      h1 {
        margin: 0;
        font-size: 32px;
        font-weight: 700;
        letter-spacing: -0.04em;
      }
      h2 {
        margin: 28px 0 12px;
        font-size: 22px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      .chat,
      .logs button,
      .back,
      .actions button,
      .save,
      .tabs button {
        font: inherit;
        cursor: pointer;
      }
      .chat {
        display: inline-flex;
        align-items: center;
        height: 32px;
        padding: 0 14px;
        border-radius: 999px;
        background: var(--fl-fg);
        color: var(--fl-bg);
        text-decoration: none;
        font-size: 13px;
        font-weight: 500;
      }
      .tabs {
        display: flex;
        gap: 16px;
        border-bottom: 1px solid var(--fl-stroke);
        margin-bottom: 16px;
      }
      .tabs button {
        margin: 0;
        padding: 8px 0 10px;
        border: 0;
        background: none;
        color: var(--fl-muted);
        font-size: 14px;
      }
      .tabs button.on {
        color: var(--fl-fg);
        box-shadow: inset 0 -2px 0 var(--fl-fg);
      }
      .card {
        box-sizing: border-box;
        border: 1px solid var(--fl-stroke);
        border-radius: var(--fl-radius);
        background: var(--fl-card);
        padding: 16px 18px;
      }
      .hero,
      .metric {
        display: flex;
        align-items: center;
        gap: 18px;
      }
      .hero {
        padding: 20px 22px;
      }
      .metrics,
      .charts {
        display: grid;
        gap: 12px;
      }
      .metrics {
        grid-template-columns: 1fr 1fr;
      }
      .charts {
        grid-template-columns: 1fr 1fr;
        margin-top: 12px;
      }
      .kicker {
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--fl-muted);
        margin-bottom: 4px;
      }
      .weight-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .weight {
        font-size: 40px;
        font-weight: 700;
        letter-spacing: -0.04em;
        line-height: 1;
      }
      .weight span,
      .num span {
        font-size: 15px;
        font-weight: 500;
        color: var(--fl-muted);
      }
      .num {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      .sub {
        margin-top: 6px;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding: 0 8px;
        border-radius: 999px;
        background: var(--fl-hover);
        font-size: 12px;
        font-weight: 600;
      }
      .pill.good {
        background: var(--fl-pill);
        color: var(--fl-green);
      }
      .good-text {
        color: var(--fl-green);
      }
      .amber-text {
        color: var(--fl-orange);
      }
      .ring {
        width: 72px;
        height: 72px;
        flex: 0 0 auto;
      }
      .hero .ring {
        width: 88px;
        height: 88px;
      }
      .ring .track {
        fill: none;
        stroke: var(--fl-track);
        stroke-width: 3;
      }
      .ring .value {
        fill: none;
        stroke-width: 3;
        stroke-linecap: round;
      }
      .ring text {
        fill: var(--fl-fg);
        font-size: 7px;
        font-weight: 700;
      }
      .chart-title {
        font-size: 15px;
        font-weight: 650;
        margin-bottom: 8px;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 12px;
        color: var(--fl-muted);
        margin-bottom: 8px;
      }
      .swatch {
        display: inline-block;
        width: 14px;
        height: 3px;
        margin-right: 6px;
        vertical-align: middle;
        border-radius: 2px;
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
      }
      .axis {
        fill: var(--fl-faint);
        font-size: 11px;
      }
      .axis.end {
        text-anchor: end;
      }
      .heat-card,
      .quick,
      .ideas,
      .table-card {
        margin-top: 12px;
      }
      .heat-grid {
        display: grid;
        grid-template-columns: repeat(14, minmax(0, 1fr));
        grid-auto-rows: 16px;
        gap: 4px;
        margin-top: 10px;
      }
      .cell {
        width: 100%;
        height: 16px;
        border-radius: 3px;
        background: var(--fl-empty);
      }
      .cell.under {
        background: var(--fl-green);
      }
      .cell.over {
        background: var(--fl-orange);
      }
      .cell.in_progress {
        background: var(--fl-blue);
      }
      .actions,
      .logs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .logs {
        margin-top: 16px;
      }
      .actions button,
      .logs button,
      .back,
      .save {
        height: 36px;
        padding: 0 14px;
        border: 1px solid var(--fl-stroke);
        border-radius: 12px;
        background: var(--fl-card);
        color: var(--fl-fg);
      }
      .actions button:hover,
      .logs button:hover,
      .back:hover {
        background: var(--fl-hover);
      }
      .save {
        background: var(--fl-fg);
        color: var(--fl-bg);
        border: 0;
      }
      .weight-log {
        display: flex;
        gap: 8px;
        align-items: end;
        margin-top: 12px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        color: var(--fl-muted);
        flex: 1;
      }
      input {
        height: 36px;
        padding: 0 10px;
        border: 1px solid var(--fl-stroke);
        border-radius: 12px;
        background: transparent;
        color: var(--fl-fg);
        font: inherit;
      }
      .empty,
      .msg {
        color: var(--fl-muted);
        padding: 12px 0;
      }
      .back {
        margin-bottom: 12px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }
      th,
      td {
        text-align: left;
        padding: 8px 6px;
        border-bottom: 1px solid var(--fl-stroke);
      }
      th {
        color: var(--fl-muted);
        font-weight: 500;
      }
      tr.over td:nth-child(2) {
        color: var(--fl-orange);
      }
      .md h3 {
        margin: 16px 0 8px;
        font-size: 18px;
      }
      .md p,
      .md li {
        margin: 0 0 6px;
        line-height: 1.45;
      }
      .md li {
        margin-left: 18px;
      }
      .md-gap {
        height: 8px;
      }
      @media (max-width: 760px) {
        .metrics,
        .charts {
          grid-template-columns: 1fr;
        }
        h1 {
          font-size: 26px;
        }
        .weight {
          font-size: 32px;
        }
      }
    `,
  ];
}

customElements.define("fitness-progress-card", FitnessProgressCard);

const windowWithCards = window as Window & {
  customCards?: { type: string; name: string; description: string }[];
};
windowWithCards.customCards = windowWithCards.customCards ?? [];
windowWithCards.customCards.push({
  type: "fitness-progress-card",
  name: "Fitness Progress",
  description: "Daniel's fitness progress page inside Home Assistant.",
});
