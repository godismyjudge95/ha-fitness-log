# Fitness Log

Home Assistant integration for daily fitness records: sleep, water, quiet time, steps, weight, and food totals. Phone widgets log a tap without a Grok Bot run. Fitness Bot reads and writes the same store over the Home Assistant REST API.

Install through Marketplace (HACS) as a custom repository, then add **Fitness Log** in Settings → Devices & services. The integration uses a config flow. There is no `fitness_log:` block in `configuration.yaml`.

## What it stores

One record per local calendar date in `.storage/fitness_log`. The food catalog is `.storage/fitness_log_foods`. Item rows are `.storage/fitness_log_items`. The fitness day starts at 03:00. Sleep uses a toggle:

- 03:00–13:59 → wake (first tap wins)
- 14:00–23:59 → bedtime for the next date (latest tap wins)
- 00:00–02:59 → bedtime for that date

Water and quiet time use the 03:00 day boundary. The first water tap of the day wins. Quiet time without minutes uses the quiet target (default 30).

Home Assistant helpers cannot back-date a day. This store can. Corrections use `fitness_log.set_day`. Charts use external statistics (`fitness_log:calories`, `fitness_log:weight`, and the rest), which overwrite the same local-midnight hour.

## Services

| Service | Use |
| --- | --- |
| `fitness_log.tap` | Phone buttons: `sleep`, `water`, `quiet` |
| `fitness_log.set_day` | Partial upsert. `steps_merge: max` keeps the higher step count. Also distance, active minutes, heart rate, and activity type |
| `fitness_log.import_days` | Migration |
| `fitness_log.get_days` | Fitness Bot read path (max 400 days) |
| `fitness_log.set_ideas` | Weekly food ideas from Fitness Bot: `meals` (cards with tagged items), `markdown`, or both |
| `fitness_log.set_workouts` | Optional workout list |
| `fitness_log.lookup_food` | Search the food catalog |
| `fitness_log.log_item` | Log one food item and recompute that day's totals |
| `fitness_log.get_food_day` | Items and totals for one date |
| `fitness_log.delete_item` | Remove one item |
| `fitness_log.import_catalog` | Load approved foods |
| `fitness_log.import_items` | Bulk-load item rows from the old food log |
| `fitness_log.review_foods` | Foods that need review |
| `fitness_log.approve_food` | Mark a food approved |
| `fitness_log.get_coaching` | Coaching rules, workout plan, and targets for agents |
| `fitness_log.set_coaching` | Partial upsert of that memory |

Each tap also fires a `fitness_log_tap` event. Each food item also fires a `fitness_log_item_logged` event.

When a date has food items, those items set calories, protein, and fiber. Do not send those fields with `set_day` for that date.

## Privacy

Goal weight and goal date belong in the integration **options**, not in a visible entity and not in this repository. Put them on the live box after install. Show them only on a dashboard that is limited to one user. Do not put them on shared dashboards, entity names, or phone toasts.

`get_coaching` also returns those targets plus coaching notes and the workout plan. Agents must honor `private_goals_visible_to` (default `daniel`). Do not put tokens in the coaching store.

## Card

The integration serves `custom:fitness-progress-card` as a full-page panel that matches the Grok progress page: weight ring, today's calories and protein, a Today row (sleep, water, and quiet taps, and a weight field), weight projection with loss vs prediction, net calories, a meal grid (week columns, Sunday on top), the last 7 days, log tables, and Food Ideas. Put it on a panel view as the only card. Green and amber only. No red "failed" calorie color.

The card subscribes to `fitness_log/subscribe` over the websocket, so a phone tap or a Fitness Bot write shows at once. Its buttons call `fitness_log.tap` and `fitness_log.set_day` directly. It does not need helpers or scripts.

## Migration

CSV files stay on your computer. Dry-run is the default:

```bash
python3 scripts/migrate_fitness.py /path/to/fitness-csvs
HA_FITNESS_URL=http://10.0.4.147 HA_FITNESS_TOKEN=… python3 scripts/migrate_fitness.py /path/to/fitness-csvs --apply
```

Do not put the token in git or in chat.

## Development

```bash
python3.14 -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/ruff check . && .venv/bin/ruff format --check . && .venv/bin/pytest
cd frontend && bun install && bun run typecheck && bun test && bun run build
```

See [docs/HOW_TO.md](docs/HOW_TO.md) for Companion widgets, the `fitness-bot` user, and the Fitness Bot cutover.
