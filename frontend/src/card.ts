import { LitElement, type TemplateResult, css, html, nothing, svg } from "lit";
import {
  AMBER,
  BLUE,
  FORMULA,
  type Tone,
  axisDate,
  barColor,
  calorieBars,
  calorieMax,
  clock,
  dateTicks,
  duration,
  heatWeeks,
  longDate,
  lossAhead,
  niceTicks,
  ringPct,
  shortDate,
  signed,
  weeklyCalories,
  weeklyProtein,
  weightPct,
  weightScale,
} from "./chart";
import type {
  HomeAssistant,
  IdeaItem,
  IdeaTag,
  Ideas,
  ProgressPayload,
  Projection,
  WeightPoint,
} from "./ha-types";
import { tokens } from "./styles";

declare const __CARD_VERSION__: string;

type Page = "progress" | "ideas";
type Log = "food" | "weekly" | "weigh-ins" | "activity" | "sleep" | "workouts";
type TapEvent = "sleep" | "water" | "quiet";

const LOGS: { id: Log; label: string }[] = [
  { id: "food", label: "Food" },
  { id: "weekly", label: "Weekly" },
  { id: "weigh-ins", label: "Weigh-ins" },
  { id: "activity", label: "Activity" },
  { id: "sleep", label: "Sleep" },
  { id: "workouts", label: "Workouts" },
];

const TAGS: Record<IdeaTag, { label: string; hint: string }> = {
  favorite: { label: "Favorite", hint: "2+ days in log" },
  had_once: { label: "Had once", hint: "1 day in log" },
  new: { label: "New", hint: "never logged" },
};

const CHART_W = 560;
const CHART_H = 240;

interface CardConfig {
  type: string;
}

interface Column {
  label: string;
  num?: boolean;
}

interface Cell {
  text: string;
  tone?: Tone;
}

class FitnessProgressCard extends LitElement {
  static version = __CARD_VERSION__;
  private _hass?: HomeAssistant;
  private _config: CardConfig = { type: "custom:fitness-progress-card" };
  private _unsubscribe?: Promise<() => Promise<void>>;
  private _data: ProgressPayload | null = null;
  private _error: string | null = null;
  private _page: Page = "progress";
  private _log: Log = "food";
  private _weight = "";
  private _busy = false;
  private _note: { text: string; tone: Tone } | null = null;

  static override get properties() {
    return {
      _data: { state: true },
      _error: { state: true },
      _page: { state: true },
      _log: { state: true },
      _weight: { state: true },
      _busy: { state: true },
      _note: { state: true },
    };
  }

  // `hass` changes on every state change in Home Assistant. The card does not
  // render from it, so it is a plain setter: the data comes from the subscription.
  set hass(hass: HomeAssistant) {
    this._hass = hass;
    this.toggleAttribute("light", hass.themes?.darkMode === false);
    this._subscribe();
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  getConfig(): CardConfig {
    return this._config;
  }

  getCardSize(): number {
    return 16;
  }

  static getStubConfig(): CardConfig {
    return { type: "custom:fitness-progress-card" };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe?.then((unsubscribe) => unsubscribe()).catch(() => undefined);
    this._unsubscribe = undefined;
  }

  private _subscribe(): void {
    if (!this._hass || !this.isConnected || this._unsubscribe) return;
    this._unsubscribe = this._hass.connection.subscribeMessage<ProgressPayload | null>(
      (payload) => {
        if (payload === null) {
          this._error = "Fitness Log is not set up. Add it in Settings → Devices & services.";
          return;
        }
        this._data = payload;
        this._error = null;
        if (!this._weight && payload.projection) this._weight = payload.projection.current.toFixed(1);
      },
      { type: "fitness_log/subscribe" },
    );
    this._unsubscribe.catch((err: unknown) => {
      this._error = errorText(err, "Could not load Fitness Log. Restart Home Assistant after an update.");
    });
  }

  protected override render(): TemplateResult {
    if (this._error) return html`<div class="page"><div class="msg">${this._error}</div></div>`;
    const data = this._data;
    if (!data) return html`<div class="page"><div class="msg">Loading…</div></div>`;
    return html`
      <div class="page">
        <header>
          <h1>Fitness</h1>
          <a class="chat" href="https://grok.bot" target="_blank" rel="noreferrer">Chat with Fitness Bot</a>
        </header>
        <nav class="tabs" role="tablist">
          ${(["progress", "ideas"] as Page[]).map(
            (page) => html`<button
              role="tab"
              aria-selected=${this._page === page}
              class=${this._page === page ? "on" : ""}
              @click=${() => (this._page = page)}
            >
              ${page === "progress" ? "Progress" : "Food Ideas"}
            </button>`,
          )}
        </nav>
        ${this._page === "progress" ? this._progress(data) : this._ideas(data.ideas, data)}
      </div>
    `;
  }

  private _progress(data: ProgressPayload): TemplateResult {
    const over = data.calories !== null && data.calories > data.calorie_budget;
    return html`
      ${this._hero(data.projection)}
      <h2>Latest · ${longDate(data.date)}</h2>
      <div class="grid">
        ${this._metric(
          "Calories",
          data.calories,
          data.calorie_budget,
          "",
          data.calories === null
            ? "Nothing logged yet"
            : over
              ? `${(data.calories - data.calorie_budget).toLocaleString()} over`
              : `${(data.calorie_budget - data.calories).toLocaleString()} left`,
          over ? AMBER : BLUE,
        )}
        ${this._metric(
          "Protein",
          data.protein_g,
          data.protein_goal,
          " g",
          [
            data.protein_g === null ? "" : `${Math.max(Math.round(data.protein_goal - data.protein_g), 0)} g to go`,
            data.fiber_g === null ? "" : `${data.fiber_g} g fiber`,
          ]
            .filter(Boolean)
            .join(" · "),
          BLUE,
        )}
      </div>
      ${this._today(data)}
      <div class="grid charts">
        ${this._weightChart(data.projection)} ${this._calorieChart(data)} ${this._heatmap(data)}
        ${this._last7(data)}
      </div>
      <h2>Logs</h2>
      <nav class="pills" aria-label="Logs">
        ${LOGS.map(
          (log) =>
            html`<button class=${this._log === log.id ? "on" : ""} @click=${() => (this._log = log.id)}>
              ${log.label}
            </button>`,
        )}
      </nav>
      ${this._logTable(data)}
    `;
  }

  private _hero(p: Projection | null): TemplateResult {
    if (!p) {
      return html`<section class="card hero">
        ${this._ring(0, BLUE, "", true)}
        <div>
          <div class="kicker">Current weight</div>
          <div class="weight">— <span>lbs</span></div>
          <div class="sub">No weigh-ins yet. Save a weight under Today.</div>
        </div>
      </section>`;
    }
    const parts = [`From ${p.start.toFixed(1)}`];
    if (p.goal_weight !== null) parts.push(`goal ${p.goal_weight}`);
    if (p.remaining !== null) parts.push(`${p.remaining.toFixed(1)} to go`);
    const pct = weightPct(p);
    return html`
      <section class="card hero">
        ${this._ring(pct, BLUE, "", true)}
        <div>
          <div class="kicker">Current weight · ${shortDate(p.current_date)}</div>
          <div class="weight-row">
            <div class="weight">${p.current.toFixed(1)} <span>lbs</span></div>
            <span class="pill ${p.change <= 0 ? "good" : ""}"><i></i>${signed(p.change)} lbs</span>
          </div>
          <div class="sub">${parts.join(" · ")}</div>
          ${p.goal_weight !== null ? this._goalBar(pct) : nothing}
        </div>
      </section>
    `;
  }

  private _goalBar(pct: number): TemplateResult {
    const percent = Math.round(Math.max(0, Math.min(1, pct)) * 100);
    return html`<div class="goal">
      <div
        class="goal-track"
        role="progressbar"
        aria-label="Progress to goal weight"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${percent}
      >
        <div class="goal-fill" style="width:${percent}%"></div>
      </div>
      <span class="goal-pct">${percent}%</span>
    </div>`;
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
    return html`
      <section class="card metric">
        ${this._ring(pct, color, value === null ? "" : `${Math.round(pct * 100)}%`)}
        <div>
          <div class="kicker">${label}</div>
          <div class="num">
            ${value === null ? "—" : Math.round(value).toLocaleString()}
            <span>/ ${goal.toLocaleString()}${unit}</span>
          </div>
          ${hint ? html`<div class="sub">${hint}</div>` : nothing}
        </div>
      </section>
    `;
  }

  private _ring(pct: number, color: string, label: string, large = false): TemplateResult {
    const r = 15.5;
    const c = 2 * Math.PI * r;
    const filled = Math.max(0, Math.min(1, pct));
    return html`
      <svg class="ring ${large ? "large" : ""}" viewBox="0 0 36 36" aria-hidden="true">
        <circle class="track" cx="18" cy="18" r=${r}></circle>
        ${filled > 0
          ? svg`<circle class="value" cx="18" cy="18" r=${r} stroke=${color}
              stroke-dasharray=${`${(filled * c).toFixed(2)} ${c.toFixed(2)}`}
              transform="rotate(-90 18 18)"></circle>`
          : nothing}
        ${label ? svg`<text x="18" y="20.4" text-anchor="middle">${label}</text>` : nothing}
      </svg>
    `;
  }

  private _today(data: ProgressPayload): TemplateResult {
    const tap = (event: TapEvent, label: string, done: string) => html`
      <button class=${done ? "done" : ""} ?disabled=${this._busy} @click=${() => this._tap(event)}>
        ${label}${done ? html`<span>${done}</span>` : nothing}
      </button>
    `;
    return html`
      <section class="card today">
        <div class="title">Today</div>
        <div class="today-row">
          <div class="actions">
            ${tap("sleep", "Sleep", data.wake ? `up ${clock(data.wake)}` : "")}
            ${tap("water", "Water", data.water ? "done" : "")}
            ${tap("quiet", "Quiet time", data.quiet_min ? `${data.quiet_min} min` : "")}
          </div>
          <form class="weigh" @submit=${this._saveWeight}>
            <input
              type="number"
              inputmode="decimal"
              step="0.1"
              min="80"
              max="500"
              aria-label="Weight in pounds"
              .value=${this._weight}
              @input=${(event: Event) => (this._weight = (event.target as HTMLInputElement).value)}
            />
            <span class="unit">lbs</span>
            <button class="primary" type="submit" ?disabled=${this._busy}>Save weight</button>
          </form>
        </div>
        ${this._note ? html`<div class="sub ${this._note.tone}">${this._note.text}</div>` : nothing}
      </section>
    `;
  }

  private _weightChart(p: Projection | null): TemplateResult {
    if (!p || p.actual.length === 0) {
      return html`<section class="card">
        <div class="title">Weight projection</div>
        <div class="empty">Save a weigh-in to draw the line.</div>
      </section>`;
    }
    const scale = weightScale(p, CHART_W, CHART_H);
    const ends = [p.formula.at(-1), p.burn.at(-1), p.actual.at(-1)].filter((pt) => pt !== undefined);
    const end = ends.reduce((a, b) => (a.date >= b.date ? a : b));
    const xTicks = dateTicks(p.actual[0].date, end.date, 4);
    const goalDots = [
      { pt: p.formula.at(-1), color: FORMULA },
      { pt: p.burn.at(-1), color: AMBER },
    ].filter((dot): dot is { pt: WeightPoint; color: string } => dot.pt !== undefined);
    const ahead = lossAhead(p);
    const predicted = p.predicted_loss;
    const actual = p.actual_loss;
    const barMax = Math.max(predicted ?? 0, actual, 0.1);
    const goals = [
      p.goal_date_burn ? `${axisDate(p.goal_date_burn, 0)} (your burn)` : "",
      p.goal_date_formula ? `${axisDate(p.goal_date_formula, 0)} (formula)` : "",
    ].filter(Boolean);
    return html`
      <section class="card">
        <div class="title">Weight projection</div>
        <div class="legend">
          <span><i style="background:${BLUE}"></i>Weight</span>
          ${p.burn.length ? html`<span><i style="background:${AMBER}"></i>Your actual burn</span>` : nothing}
          ${p.formula.length ? html`<span><i class="dash"></i>Formula burn</span>` : nothing}
        </div>
        <svg viewBox="0 0 ${CHART_W} ${CHART_H}" role="img" aria-label="Weight projection">
          ${niceTicks(scale.yMin, scale.yMax, 3).map(
            (v) => svg`
              <line class="grid-line" x1=${scale.box.l} x2=${CHART_W - scale.box.r} y1=${scale.y(v)} y2=${scale.y(v)}></line>
              <text class="axis" x=${scale.box.l - 8} y=${scale.y(v) + 4} text-anchor="end">${Math.round(v)} lbs</text>`,
          )}
          ${xTicks.map(
            (d, i) => svg`<text class="axis" x=${scale.x(d)} y=${CHART_H - 6}
              text-anchor=${i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}>${shortDate(d)}</text>`,
          )}
          ${p.formula.length
            ? svg`<path d=${scale.path(p.formula)} fill="none" stroke=${FORMULA} stroke-dasharray="4 4" stroke-width="1.6"></path>`
            : nothing}
          ${p.burn.length
            ? svg`<path d=${scale.path(p.burn)} fill="none" stroke=${AMBER} stroke-width="2"></path>`
            : nothing}
          <path d=${scale.path(p.actual)} fill="none" stroke=${BLUE} stroke-width="2.2" stroke-linejoin="round"></path>
          ${goalDots.map(
            ({ pt, color }) => svg`<circle cx=${scale.x(pt.date)} cy=${scale.y(pt.weight)} r="3.5" fill=${color}></circle>`,
          )}
        </svg>
        ${goals.length ? html`<div class="sub">Goal ${goals.join(" · ")}</div>` : nothing}
        ${predicted === null
          ? nothing
          : html`<div class="versus">
              <div class="versus-head">
                <span class="kicker">Loss vs prediction</span>
                <span class="pill ${ahead ? "good" : "warn"}"><i></i>${ahead ? "Ahead" : "Behind"}</span>
              </div>
              ${this._lossBar("Predicted", predicted, barMax, "predicted")}
              ${this._lossBar("Actual", actual, barMax, "actual")}
            </div>`}
      </section>
    `;
  }

  private _lossBar(label: string, value: number, max: number, kind: string): TemplateResult {
    const width = `${Math.max(0, Math.min(1, value / max)) * 100}%`;
    return html`<div class="loss">
      <span>${label}</span>
      <div class="loss-track"><div class="loss-fill ${kind}" style="width:${width}"></div></div>
      <span class="loss-value">${value.toFixed(1)} lbs</span>
    </div>`;
  }

  private _calorieChart(data: ProgressPayload): TemplateResult {
    const series = data.calories_series;
    if (series.every((d) => d.calories === null)) {
      return html`<section class="card">
        <div class="title">Net calories</div>
        <div class="empty">No food totals yet.</div>
      </section>`;
    }
    const budget = data.calorie_budget;
    const max = calorieMax(series, budget);
    const box = { l: 64, r: 52, t: 12, b: 28 };
    const innerH = CHART_H - box.t - box.b;
    const y = (v: number) => box.t + innerH - (v / max) * innerH;
    const bars = calorieBars(series, CHART_W, CHART_H, max, box);
    const slot = (CHART_W - box.l - box.r) / series.length;
    const labelEvery = Math.max(1, Math.ceil(series.length / 6));
    return html`
      <section class="card">
        <div class="title">Net calories</div>
        <svg viewBox="0 0 ${CHART_W} ${CHART_H}" role="img" aria-label="Net calories">
          ${niceTicks(0, max, 3).map(
            (v) => svg`
              <line class="grid-line" x1=${box.l} x2=${CHART_W - box.r} y1=${y(v)} y2=${y(v)}></line>
              <text class="axis" x=${box.l - 8} y=${y(v) + 4} text-anchor="end">${v.toLocaleString()} cal</text>`,
          )}
          ${bars.map(
            (bar) => svg`<rect x=${bar.x.toFixed(1)} y=${bar.y.toFixed(1)} width=${bar.w.toFixed(1)}
              height=${bar.h.toFixed(1)} fill=${BLUE} rx="1.5"></rect>`,
          )}
          <line x1=${box.l} x2=${CHART_W - box.r} y1=${y(budget)} y2=${y(budget)} stroke=${FORMULA} stroke-dasharray="3 4"></line>
          <text class="axis" x=${CHART_W - box.r + 8} y=${y(budget) + 4}>${budget.toLocaleString()}</text>
          ${series.map((d, i) =>
            i % labelEvery === 0 || i === series.length - 1
              ? svg`<text class="axis" x=${box.l + slot * (i + 0.5)} y=${CHART_H - 6} text-anchor="middle">${shortDate(d.date)}</text>`
              : nothing,
          )}
        </svg>
      </section>
    `;
  }

  private _heatmap(data: ProgressPayload): TemplateResult {
    const meals = data.meals;
    const weeks = heatWeeks(data.heatmap);
    const weekday = ["Sun", "", "Tue", "", "Thu", "", "Sat"];
    return html`
      <section class="card">
        <div class="title">Meal tracking</div>
        <div class="heat" style="--weeks:${weeks.length}">
          <span></span>
          ${weeks.map((w) => html`<span class="month">${w.month}</span>`)}
          ${weekday.map(
            (label, row) => html`
              <span class="weekday">${label}</span>
              ${weeks.map((w) => {
                const cell = w.days[row];
                return cell
                  ? html`<span
                      class="cell s-${cell.status}"
                      title=${`${longDate(cell.date)}${cell.calories === null ? "" : ` · ${cell.calories.toLocaleString()} cal`}`}
                    ></span>`
                  : html`<span></span>`;
              })}
            `,
          )}
        </div>
        <div class="heat-legend">
          <span><i class="cell s-empty"></i>Not tracked</span>
          <span><i class="cell s-in_progress"></i>In progress</span>
          <span><i class="cell s-tracked"></i>Tracked</span>
          <span><i class="cell s-under"></i>At or under ${data.calorie_budget.toLocaleString()}</span>
        </div>
        <div class="sub">
          ${meals.total === 0
            ? "No meal days yet"
            : `${meals.tracked} of ${meals.total} days · ${meals.streak}-day streak · best ${meals.best}`}
        </div>
      </section>
    `;
  }

  private _last7(data: ProgressPayload): TemplateResult {
    const days = data.last7;
    const logged = days.filter((d) => d.calories !== null);
    const budget = data.calorie_budget;
    const max = Math.max(budget * 1.25, ...logged.map((d) => d.calories ?? 0));
    const w = 340;
    const h = 150;
    const base = h - 22;
    const slot = w / 7;
    const y = (v: number) => base - (v / max) * (base - 6);
    const avg = (values: number[]) =>
      values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;
    const avgCal = avg(logged.map((d) => d.calories ?? 0));
    const proteins = days.map((d) => d.protein_g).filter((v): v is number => typeof v === "number");
    const avgProtein = avg(proteins);
    const under = logged.filter((d) => d.over === false).length;
    return html`
      <section class="card">
        <div class="title">Last 7 days</div>
        <div class="last7">
          <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Calories, last 7 days">
            ${days.map((d, i) => {
              const top = d.calories === null ? base : y(d.calories);
              return svg`
                ${d.calories === null
                  ? nothing
                  : svg`<rect x=${i * slot + 4} y=${top} width=${slot - 8} height=${base - top} rx="4" fill=${barColor(d.over)}></rect>`}
                <text class="axis" x=${i * slot + slot / 2} y=${h - 4} text-anchor="middle">${new Date(`${d.date}T12:00:00`)
                  .toLocaleDateString("en-US", { weekday: "short" })
                  .slice(0, 2)}</text>`;
            })}
            <line x1="0" x2=${w} y1=${y(budget)} y2=${y(budget)} stroke=${FORMULA} stroke-dasharray="3 4" stroke-width="1"></line>
          </svg>
          <div class="stats">
            <div><b>${avgCal === null ? "—" : avgCal.toLocaleString()}</b><span>Avg cal</span></div>
            <div><b>${avgProtein === null ? "—" : `${avgProtein} g`}</b><span>Avg protein</span></div>
            <div><b>${under}/${logged.length}</b><span>Under budget</span></div>
          </div>
        </div>
        <div class="sub">
          ${shortDate(days[0].date)} – ${shortDate(days[6].date)} · dashed = ${budget.toLocaleString()} budget
        </div>
      </section>
    `;
  }

  private _logTable(data: ProgressPayload): TemplateResult {
    switch (this._log) {
      case "food":
        return this._table(
          [{ label: "Day" }, { label: "Cal", num: true }, { label: "Protein", num: true }, { label: "Fiber", num: true }, { label: "Status" }],
          data.food.map((row) => {
            const diff = row.calories === null ? null : row.calories - row.calorie_budget;
            return [
              { text: longDate(row.date) },
              { text: num(row.calories) },
              { text: num(row.protein_g) },
              { text: num(row.fiber_g) },
              diff === null
                ? { text: "—" }
                : diff > 0
                  ? { text: `+${diff.toLocaleString()}`, tone: "amber" }
                  : { text: "On target", tone: "good" },
            ];
          }),
        );
      case "weekly":
        return this._table(
          [
            { label: "Week" },
            { label: "Cal", num: true },
            { label: "Protein", num: true },
            { label: "Fiber", num: true },
            { label: "vs cal" },
            { label: "vs protein" },
          ],
          data.weekly.map((row) => [
            { text: `${shortDate(row.start)} – ${shortDate(row.end)}${row.current ? " · now" : ""}` },
            { text: row.calories.toLocaleString() },
            { text: `${row.protein_g} g` },
            { text: `${row.fiber_g} g` },
            weeklyCalories(row),
            weeklyProtein(row),
          ]),
        );
      case "weigh-ins":
        return this._table(
          [{ label: "Day" }, { label: "Weight", num: true }, { label: "Notes" }],
          data.weigh_ins.map((row) => [{ text: longDate(row.date) }, { text: row.weight_lbs.toFixed(1) }, { text: row.notes }]),
        );
      case "activity":
        return this._table(
          [{ label: "Day" }, { label: "Steps", num: true }],
          data.activity.map((row) => [{ text: longDate(row.date) }, { text: row.steps.toLocaleString() }]),
        );
      case "sleep":
        return this._table(
          [{ label: "Night" }, { label: "Bed", num: true }, { label: "Up", num: true }, { label: "Sleep" }],
          data.sleep.map((row) => [
            { text: longDate(row.date) },
            { text: clock(row.bedtime) },
            { text: clock(row.wake) },
            { text: duration(row.hours), tone: row.band === "green" ? "good" : row.band === "amber" ? "amber" : "" },
          ]),
        );
      case "workouts":
        if (data.workouts.length === 0) return html`<section class="card table"><div class="empty">Nothing here yet.</div></section>`;
        return html`<section class="card table">
          <ul class="workouts">
            ${data.workouts.map(
              (row) => html`<li class=${row.done ? "done" : ""}>
                <span class="check" aria-label=${row.done ? "Done" : "Not done"}>${row.done ? "✓" : ""}</span>
                <span>${row.date ? longDate(row.date) : "—"}</span>
                <span class="note">${row.note ?? ""}</span>
              </li>`,
            )}
          </ul>
        </section>`;
    }
  }

  private _table(columns: Column[], rows: Cell[][]): TemplateResult {
    if (rows.length === 0) return html`<section class="card table"><div class="empty">Nothing here yet.</div></section>`;
    return html`
      <section class="card table">
        <table>
          <thead>
            <tr>
              ${columns.map((c) => html`<th class=${c.num ? "n" : ""}>${c.label}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              (row) => html`<tr>
                ${row.map(
                  (cell, i) => html`<td class="${columns[i].num ? "n" : ""} ${cell.tone ?? ""}">${cell.text}</td>`,
                )}
              </tr>`,
            )}
          </tbody>
        </table>
      </section>
    `;
  }

  private _ideas(ideas: Ideas | null, data: ProgressPayload): TemplateResult {
    if (!ideas) {
      return html`<section class="card"><div class="empty">Fitness Bot has not sent ideas yet.</div></section>`;
    }
    const meals = ideas.meals ?? [];
    const tagged = meals.some((meal) => meal.items.some((item) => item.tag));
    return html`
      <h2>Ideas${ideas.title ? ` · ${ideas.title}` : ""}</h2>
      ${tagged
        ? html`<div class="tag-legend">
            ${(Object.keys(TAGS) as IdeaTag[]).map(
              (tag) => html`<span><b class="chip ${tag}">${TAGS[tag].label}</b>${TAGS[tag].hint}</span>`,
            )}
          </div>`
        : nothing}
      <div class="sub">
        ${ideas.note ?? `Budget ${data.calorie_budget.toLocaleString()} cal · ${data.protein_goal} g protein`}
      </div>
      ${meals.length
        ? html`<div class="grid meals">
            ${meals.map(
              (meal) => html`<section class="card meal">
                <div class="meal-head"><span>${meal.name}</span><span>${meal.items.length}</span></div>
                ${meal.items.map((item) => this._idea(item))}
              </section>`,
            )}
          </div>`
        : nothing}
      ${ideas.markdown?.trim() ? html`<section class="card">${markdown(ideas.markdown)}</section>` : nothing}
    `;
  }

  private _idea(item: IdeaItem): TemplateResult {
    return html`<div class="idea">
      <div>${item.text}</div>
      <div class="chips">
        ${item.tag ? html`<b class="chip ${item.tag}">${TAGS[item.tag].label}</b>` : nothing}
        ${item.calories !== undefined ? html`<b class="chip">${item.calories.toLocaleString()} cal</b>` : nothing}
        ${item.protein_g !== undefined ? html`<b class="chip protein">${item.protein_g} g protein</b>` : nothing}
      </div>
    </div>`;
  }

  private async _tap(event: TapEvent): Promise<void> {
    if (!this._hass) return;
    this._busy = true;
    try {
      const result = await this._hass.callWS<{ response: { message: string; accepted: boolean } }>({
        type: "call_service",
        domain: "fitness_log",
        service: "tap",
        service_data: { event },
        return_response: true,
      });
      this._note = { text: result.response.message, tone: result.response.accepted ? "good" : "" };
    } catch (err) {
      this._note = { text: errorText(err, "The tap did not save"), tone: "amber" };
    } finally {
      this._busy = false;
    }
  }

  private async _saveWeight(event: Event): Promise<void> {
    event.preventDefault();
    if (!this._hass || !this._data) return;
    const value = Number(this._weight);
    if (!Number.isFinite(value) || value < 80 || value > 500) {
      this._note = { text: "Enter a weight from 80 to 500 lbs", tone: "amber" };
      return;
    }
    this._busy = true;
    try {
      await this._hass.callService("fitness_log", "set_day", { date: this._data.date, weight_lbs: value });
      this._note = { text: `Saved ${value.toFixed(1)} lbs for ${longDate(this._data.date)}`, tone: "good" };
    } catch (err) {
      this._note = { text: errorText(err, "The weight did not save"), tone: "amber" };
    } finally {
      this._busy = false;
    }
  }

  static override styles = [
    tokens,
    css`
      .page {
        box-sizing: border-box;
        min-height: 100%;
        max-width: 1160px;
        margin: 0 auto;
        padding: 24px 24px 56px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }
      h1 {
        margin: 0;
        font-size: 30px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      h2 {
        margin: 32px 0 12px;
        font-size: 22px;
        font-weight: 650;
        letter-spacing: -0.02em;
      }
      button,
      input,
      .chat {
        font: inherit;
      }
      button {
        cursor: pointer;
      }
      button:disabled {
        cursor: default;
        opacity: 0.6;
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
        gap: 18px;
        margin-bottom: 24px;
      }
      .tabs button {
        padding: 6px 0;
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
        min-width: 0;
        border: 1px solid var(--fl-stroke);
        border-radius: var(--fl-radius);
        background: var(--fl-card);
        padding: 20px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .charts {
        margin-top: 12px;
      }
      .title {
        font-size: 16px;
        font-weight: 650;
        margin-bottom: 12px;
      }
      .kicker {
        font-size: 12px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--fl-muted);
      }
      .sub {
        margin-top: 6px;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .good {
        color: var(--fl-green);
      }
      .amber {
        color: var(--fl-orange);
      }
      .empty,
      .msg {
        color: var(--fl-muted);
        padding: 8px 0;
        font-size: 14px;
      }
      .hero,
      .metric {
        display: flex;
        align-items: center;
        gap: 20px;
      }
      .hero {
        padding: 20px 24px;
      }
      .hero > div:last-child {
        flex: 1;
        min-width: 0;
      }
      .goal {
        display: grid;
        grid-template-columns: 1fr auto;
        align-items: center;
        gap: 12px;
        margin-top: 10px;
      }
      .goal-track {
        height: 8px;
        border-radius: 4px;
        background: var(--fl-track);
        overflow: hidden;
      }
      .goal-fill {
        height: 100%;
        border-radius: 4px;
        background: var(--fl-blue);
      }
      .goal-pct {
        font-size: 13px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .weight-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin: 4px 0;
      }
      .weight {
        font-size: 40px;
        font-weight: 700;
        letter-spacing: -0.04em;
        line-height: 1.05;
      }
      .weight span,
      .num span {
        font-size: 15px;
        font-weight: 400;
        color: var(--fl-muted);
        letter-spacing: 0;
      }
      .num {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.03em;
        margin-top: 2px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        background: var(--fl-hover);
        color: var(--fl-muted);
        font-size: 12px;
        font-weight: 600;
      }
      .pill i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }
      .pill.good {
        background: var(--fl-pill);
        color: var(--fl-green);
      }
      .pill.warn {
        color: var(--fl-orange);
      }
      .ring {
        width: 72px;
        height: 72px;
        flex: 0 0 auto;
      }
      .ring.large {
        width: 104px;
        height: 104px;
      }
      .ring .track,
      .ring .value {
        fill: none;
        stroke-width: 3.2;
      }
      .ring .track {
        stroke: var(--fl-track);
      }
      .ring .value {
        stroke-linecap: round;
      }
      .ring text {
        fill: var(--fl-fg);
        font-size: 7.5px;
        font-weight: 700;
      }
      .today {
        margin-top: 12px;
      }
      .today .title {
        margin-bottom: 10px;
      }
      .today-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 12px;
      }
      .actions,
      .weigh,
      .pills {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .actions button,
      .pills button,
      .primary {
        height: 38px;
        padding: 0 16px;
        border: 0;
        border-radius: 999px;
        background: var(--fl-raised);
        color: var(--fl-fg);
        font-size: 14px;
      }
      .actions button span {
        margin-left: 6px;
        color: var(--fl-green);
        font-size: 13px;
      }
      .actions button:hover:not(:disabled),
      .pills button:hover {
        background: var(--fl-hover);
      }
      .pills button {
        color: var(--fl-muted);
      }
      .pills button.on,
      .primary {
        background: var(--fl-fg);
        color: var(--fl-bg);
      }
      .weigh input {
        width: 88px;
        height: 38px;
        box-sizing: border-box;
        padding: 0 12px;
        border: 1px solid var(--fl-stroke);
        border-radius: 999px;
        background: transparent;
        color: var(--fl-fg);
        text-align: right;
      }
      .unit {
        color: var(--fl-muted);
        font-size: 13px;
      }
      .legend,
      .heat-legend,
      .tag-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 16px;
        font-size: 12px;
        color: var(--fl-muted);
      }
      .legend {
        margin-bottom: 8px;
      }
      .legend i {
        display: inline-block;
        width: 12px;
        height: 2px;
        margin-right: 6px;
        vertical-align: middle;
      }
      .legend i.dash {
        background: repeating-linear-gradient(90deg, var(--fl-formula) 0 3px, transparent 3px 5px);
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
      }
      .axis {
        fill: var(--fl-faint);
        font-size: 12px;
      }
      .grid-line {
        stroke: var(--fl-stroke);
        stroke-width: 1;
      }
      .versus {
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--fl-stroke);
      }
      .versus-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .loss {
        display: grid;
        grid-template-columns: 72px 1fr auto;
        align-items: center;
        gap: 12px;
        font-size: 13px;
        margin-top: 6px;
      }
      .loss-track {
        height: 6px;
        border-radius: 3px;
        background: var(--fl-track);
        overflow: hidden;
      }
      .loss-fill {
        height: 100%;
        border-radius: 3px;
      }
      .loss-fill.predicted {
        background: var(--fl-formula);
      }
      .loss-fill.actual {
        background: var(--fl-blue);
      }
      .loss-value {
        font-variant-numeric: tabular-nums;
      }
      .heat {
        display: grid;
        grid-template-columns: 30px repeat(var(--weeks), minmax(6px, 16px));
        gap: 4px;
        align-items: center;
        margin-bottom: 12px;
      }
      .month,
      .weekday {
        font-size: 11px;
        color: var(--fl-faint);
        white-space: nowrap;
        overflow: visible;
      }
      .cell {
        display: inline-block;
        aspect-ratio: 1;
        width: 100%;
        border-radius: 4px;
        background: var(--fl-empty);
      }
      .cell.s-in_progress {
        background: var(--fl-heat-progress);
      }
      .cell.s-tracked {
        background: var(--fl-heat-tracked);
      }
      .cell.s-under {
        background: var(--fl-heat-under);
      }
      .heat-legend i.cell {
        width: 11px;
        margin-right: 6px;
        vertical-align: -1px;
        border-radius: 3px;
      }
      .last7 {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 20px;
        align-items: start;
      }
      .stats {
        display: grid;
        grid-template-columns: auto auto;
        gap: 14px 20px;
      }
      .stats b {
        display: block;
        font-size: 20px;
        letter-spacing: -0.02em;
      }
      .stats span {
        font-size: 12px;
        color: var(--fl-muted);
      }
      .table {
        margin-top: 16px;
        padding: 0;
        max-height: 460px;
        overflow: auto;
      }
      .table .empty {
        padding: 16px 20px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      }
      th,
      td {
        padding: 10px 12px;
        text-align: left;
        border-bottom: 1px solid var(--fl-stroke);
      }
      th {
        position: sticky;
        top: 0;
        background: var(--fl-raised);
        font-weight: 500;
        font-size: 13px;
      }
      td {
        background: var(--fl-card);
      }
      tr:last-child td {
        border-bottom: 0;
      }
      th.n,
      td.n {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .workouts {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .workouts li {
        display: grid;
        grid-template-columns: 22px auto 1fr;
        gap: 10px;
        align-items: center;
        padding: 10px 16px;
        border-bottom: 1px solid var(--fl-stroke);
        font-size: 14px;
      }
      .workouts li:last-child {
        border-bottom: 0;
      }
      .workouts .check {
        width: 16px;
        height: 16px;
        border: 1px solid var(--fl-stroke);
        border-radius: 4px;
        font-size: 12px;
        line-height: 16px;
        text-align: center;
      }
      .workouts li.done .check {
        background: var(--fl-fg);
        color: var(--fl-bg);
      }
      .workouts .note {
        text-align: right;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .tag-legend {
        margin-bottom: 8px;
        align-items: center;
      }
      .tag-legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .meals {
        margin-top: 20px;
      }
      .meal {
        padding: 0;
        overflow: hidden;
      }
      .meal-head {
        display: flex;
        justify-content: space-between;
        padding: 12px 16px;
        background: var(--fl-raised);
        font-size: 13px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .meal-head span:last-child {
        color: var(--fl-faint);
        font-weight: 400;
      }
      .idea {
        padding: 12px 16px;
        border-top: 1px solid var(--fl-stroke);
        font-size: 14px;
        line-height: 1.4;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid transparent;
        background: var(--fl-hover);
        color: var(--fl-muted);
        font-size: 12px;
        font-weight: 500;
      }
      .chip.favorite {
        border-color: var(--fl-green);
        color: var(--fl-green);
        background: var(--fl-pill);
      }
      .chip.new {
        border-color: var(--fl-blue);
        color: var(--fl-blue);
        background: var(--fl-blue-soft);
      }
      .chip.protein {
        color: var(--fl-blue);
        background: var(--fl-blue-soft);
      }
      .md h3 {
        margin: 12px 0 8px;
        font-size: 17px;
      }
      .md p,
      .md li {
        margin: 0 0 6px;
        line-height: 1.45;
        font-size: 14px;
      }
      .md li {
        margin-left: 18px;
      }
      @media (max-width: 820px) {
        .page {
          padding: 16px 12px 40px;
        }
        .grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .weight {
          font-size: 34px;
        }
        .ring.large {
          width: 84px;
          height: 84px;
        }
        .charts .axis {
          font-size: 18px;
        }
        .last7 {
          grid-template-columns: minmax(0, 1fr);
        }
        .stats {
          grid-template-columns: repeat(3, auto);
          justify-content: start;
        }
      }
    `,
  ];
}

function num(value: number | null): string {
  return value === null ? "—" : value.toLocaleString();
}

function errorText(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "message" in err) {
    const message = (err as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

function markdown(text: string): TemplateResult {
  return html`<div class="md">
    ${text.split("\n").map((line) => {
      if (line.startsWith("## ")) return html`<h3>${line.slice(3)}</h3>`;
      if (line.startsWith("# ")) return html`<h3>${line.slice(2)}</h3>`;
      if (line.startsWith("- ")) return html`<li>${line.slice(2)}</li>`;
      if (!line.trim()) return nothing;
      return html`<p>${line}</p>`;
    })}
  </div>`;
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
