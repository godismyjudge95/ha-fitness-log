# Fitness Log how-to

This file is for the live Home Assistant box at `10.0.4.147` (Home Assistant OS) and for Fitness Bot on the tailnet `tailff2038.ts.net`.

Public repository: https://github.com/godismyjudge95/ha-fitness-log

## 1. Backup, then install

1. Take a full Home Assistant backup before the first install. This box already had automatic backup `8417b104` from 2026-12-14 04:55.
2. Add the public GitHub repository `godismyjudge95/ha-fitness-log` in Settings → Devices & services → Marketplace (custom repository, category Integration).
3. Download it, restart Home Assistant if Marketplace asks, then add **Fitness Log**.
4. Open the integration options. Set wake 06:00, grace 15 min, quiet 30, calorie 1750, protein 120, fiber 30, day start 03:00. Set start weight, weight target, and target date only here. For "Loss vs prediction" and the burn lines, also set height, birth date, and sex (activity factor defaults to 1.375). These must not go in git.

Live box: Marketplace custom repo is added, Fitness Log is set up, scripts and the `fitness-log` dashboard are in place.

## 2. Phone taps (Companion widgets)

There is no webhook and no HTTP Shortcuts.

Scripts (created on the live box):

- `script.fitness_tap_sleep`
- `script.fitness_tap_water`
- `script.fitness_tap_quiet`
- `script.fitness_log_weight`

Each tap script calls `fitness_log.tap`, then `notify.dpixel7` with the response message. The toast has no weight-target text.

On DPixel7, Home Assistant Companion → widgets → three script widgets, one for each tap script. Companion already uses Nabu Casa, so taps work away from home without Tailscale on the phone.

## 3. Fitness Bot user and token

1. Settings → People → Users → Add: name `Fitness Bot`, username `fitness-bot`, Administrator off.
2. Sign in once as that user. Profile → Security → Long-lived access tokens → create `grok-bot-fitness`. Copy once.
3. Save the token only in Grok Bot secrets as `HA_FITNESS_TOKEN`. Save `HA_FITNESS_URL=http://10.0.4.147` (plain HTTP on the LAN/tailnet). Never put them in chat or git.

This user cannot save Lovelace dashboards. That is by design. Home Assistant has no per-entity ACL, so the token can still call other services. Do not add a path-allowlist proxy.

## 4. Tailnet

Join the Fitness Bot machine to `tailff2038.ts.net`. WStore already advertises `10.0.0.0/21`, so the bot can reach Home Assistant at `http://10.0.4.147`. Do not use Tailscale Funnel or Caddy for this.

## 5. Fitness Bot after cutover

Fitness Bot talks to Home Assistant only. Home Assistant stores the food catalog, each food item, daily totals, and coaching memory (`get_coaching` / `set_coaching`). The workout plan markdown lives in `set_coaching` `workout_plan`. Done sessions stay on `set_workouts`. Call `lookup_food` before you estimate. Call `log_item` to write an item. Home Assistant then sets that day's calories, protein, and fiber. Do not keep `food-log.csv` as the log after cutover. Do not send calorie totals with `set_day` once a date has items.

Calls (header `Authorization: Bearer $HA_FITNESS_TOKEN`, `Content-Type: application/json`):

```bash
# read
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/get_days?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"start_date":"2026-12-08","end_date":"2026-12-15"}'

# lookup a food you have eaten before
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/lookup_food?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"query":"yogurt"}'

# log a catalog hit (0.75 cup of a 1 cup portion). Always use return_response.
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/log_item?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"date":"2026-12-16","food":"white rice","unit":"cup","quantity":0.75,"client_id":"2026-12-16-rice-1","logged_by":"fitness-bot"}'

# log a new food (creates a needs_review catalog entry)
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/log_item?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"date":"2026-12-16","item":"Cottage cheese","unit":"cup","quantity":1,"calories":220,"protein_g":26,"fiber_g":0,"client_id":"2026-12-16-cottage-1"}'

# one-time load of the old CSV rows (keep each row's calories; do not merge names)
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/import_items?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"items":[{"date":"2026-12-14","time":"12:30","item":"3 eggs","servings":"3","calories":275,"protein_g":18,"fiber_g":0,"client_id":"csv:1"}]}'

# that day's items and totals
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/get_food_day?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"date":"2026-12-16"}'

# weight, steps, activity detail, exercise credit, and food_partial still use set_day
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/set_day" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"date":"2026-12-16","weight_lbs":200.8,"steps":8000,"distance_mi":3.2,"active_min":48,"avg_hr":118,"activity_type":"walk","exercise_cal":75}'

# weekly food ideas (the Food Ideas tab). tag is favorite, had_once, or new.
# markdown is optional free text under the meal cards.
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/set_ideas" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Sat Dec 12 – Fri Dec 18","note":"Budget 1,750 cal · 120 g protein",
       "meals":[{"name":"Breakfast","items":[
         {"text":"Egg McMuffin + Greek yogurt","tag":"favorite","calories":495,"protein_g":36}]}]}'

# optional workouts (sessions done, not the plan)
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/set_workouts" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"workouts":[{"date":"2026-12-14","done":true,"note":"walk"}]}'

# coaching memory for every fitness agent (padding, defaults, notes, workout plan)
curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/get_coaching?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{}'

curl -sS -X POST "$HA_FITNESS_URL/api/services/fitness_log/set_coaching?return_response" \
  -H "Authorization: Bearer $HA_FITNESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"padding_percent":10,"padding_min_cal":25,"exercise_credit":0.75,
       "daily_defaults":["Mango peach V8 Energy","Coffee with oat milk and 2 tsp sugar"],
       "private_goals_visible_to":"daniel",
       "notes":"Show private weight goals only to Daniel. Do not put them on toasts or shared dashboards.",
       "workout_plan":"# Plan\\n\\n2 rounds: 8-12 push-ups, 10-12 squats."}'
```

`set_day` also takes `exercise_cal` (the exercise credit in kcal, already scaled, for example 75% of the workout burn) and `food_partial` (true when the food log for that day is not complete). The predicted loss on the card uses both, the same way as the Fitness Bot progress page.

`steps_merge` defaults to `max`. Weight uses `set_day` with `weight_lbs` (the Home Assistant app or Fitness Bot).

Fitness Bot must not edit Lovelace. Change what the dashboard shows with `set_day` / `set_ideas`, not with dashboard YAML.

After the Home Assistant dashboard matches, stop using the public Grok progress page, or keep it only as a backup.

## 6. Dashboard

Dashboard path: `/fitness-log` (http://10.0.4.147/fitness-log). One panel view holds `custom:fitness-progress-card`. That card is the page: Progress, Food Ideas, logs, and quick-log buttons. It is limited to Daniel Weaver (`person.daniel_weaver`, user id `cb04dbb74a5443cdbe4507152670d21c`) and is in the sidebar for admin users only (`require_admin: true`), so Miriam does not see it. A shortcut on `/mobile-home` is visible only to Daniel and opens `/fitness-log`.

Chat with Fitness Bot is a URL shortcut to https://grok.bot. Do not embed grok.bot in an iframe (frame-blocking headers).

The Today row on the card calls `fitness_log.tap` and `fitness_log.set_day` directly (weight goes on the current fitness date). It does not use `input_number.fitness_weight` or `script.fitness_log_weight`. The tap scripts are still for the phone widgets.

## 7. Migration

Copy these files into one local folder (this Mac did not have them):

- `sleep-log.csv`
- `weight-log.csv`
- `activity-log.csv`
- `food-log.csv`

Then:

```bash
python3 scripts/migrate_fitness.py /path/to/fitness-csvs
HA_FITNESS_URL=http://10.0.4.147 HA_FITNESS_TOKEN=… python3 scripts/migrate_fitness.py /path/to/fitness-csvs --apply
```

Dry-run first. Confirm the first weigh-in is 2026-10-17 at 210.7 lb. Do not put the token in git or in chat.

## 8. What you still do

- Create HA user `fitness-bot` (not admin) and a long-lived token. Save it only in Grok Bot secrets.
- Join the Fitness Bot machine to `tailff2038.ts.net`.
- Add three Companion widgets on DPixel7 for the tap scripts.
- Copy the CSV logs locally, then run the migration commands above.
- After the Home Assistant dashboard matches, stop using the public Grok progress page, or keep it only as a backup.
