# Activity Tracker

[![CI](https://github.com/skeptre/activity-tracker-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/skeptre/activity-tracker-frontend/actions/workflows/ci.yml)

A cross-platform step tracker for iOS, Android and the web. Count your steps, close three activity rings, plan workouts and see where you rank against friends.

Built with **React Native, Expo and TypeScript**. It began as a Year 2 team project at Manchester Metropolitan University, and the frontend was redesigned in 2026.

<p>
  <img src="docs/screenshots/today.jpg" width="200" alt="Today screen with activity rings" />
  <img src="docs/screenshots/workouts.jpg" width="200" alt="Workouts screen with a live timer" />
  <img src="docs/screenshots/leaderboard.jpg" width="200" alt="Leaderboard podium" />
  <img src="docs/screenshots/profile.jpg" width="200" alt="Profile screen" />
</p>

## Try it in 10 seconds

Open the **[web demo](https://activity-tracker.aliskepss.workers.dev)** and tap **Explore the demo**. The web version is demo-only: it signs you in as a local demo user, with no backend or account needed, and fills the week with realistic sample data so every screen has something to show. Sign-up, sign-in and real step counting are part of the phone build, which talks to the team's API.

## Features

- **Live step counting:** reads the phone's pedometer through `expo-sensors` on iOS and Android, stores each day locally, and derives distance, active minutes and calories.
- **Three activity rings:** steps, active minutes and distance, drawn in SVG with gradient strokes, a glow and an intro animation.
- **Weekly chart:** seven-day bars against a dashed 10k goal line. Goal days light up lime and today glows cyan.
- **Workouts:** plan a workout (type and intensity), start it, follow a live timer, and finish it into your history.
- **Leaderboard:** a podium for the top three and progress bars for everyone else, with you highlighted.
- **Accounts:** sign-up and sign-in against the team's Express API, with form validation via `react-hook-form`.
- **Demo mode:** a one-tap demo account. On devices without a step sensor, such as the web, it falls back to realistic demo data.

## What changed in the 2026 redesign

| Before | After |
| --- | --- |
| Light theme, green buttons, system fonts | Dark "night track" design system: neon cyan, lime and violet; Unbounded display type and Instrument Sans body |
| Single stack with a decorative nav bar | Floating pill tab bar (Today, Workouts, Ranks, Profile) and a modal for creating workouts |
| One progress circle | Three animated activity rings, a weekly chart and bento stat tiles |
| Leaderboard showed only the current user | Podium and full list, with simulated friends until the social API exists |
| Pedometer errors on the web | Sensor check plus graceful fallback to demo data |
| Generic task-style "activities" | Fitness workouts with type, intensity, live timer and history |

Every token (colours, type, radius, shadows) lives in `app/constants/theme.ts`. The reusable UI kit is in `app/components/ui/`.

## Run it locally

```bash
yarn install
yarn start          # Expo dev server: scan the QR code with Expo Go (the project is on Expo SDK 58)
yarn web            # run in the browser
npx expo export --platform web   # static web build in dist/
```

There are no `android/` or `ios/` folders in the repo. Expo generates them from `app.json` when you make a native build (`npx expo prebuild`, `npx expo run:android` or an EAS build), so they always match the Expo version.

The web build is deployed to Cloudflare Workers (static assets, see `wrangler.jsonc`) by Workers Builds on every push to `master`.

To use the real backend, run [activity-tracker-backend](https://github.com/LG-04/activity-tracker-backend) (Express and SQLite), copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`.

## Tests and checks

```bash
yarn typecheck   # TypeScript, strict mode
yarn lint        # ESLint with Expo's config
yarn test        # Jest unit tests
```

GitHub Actions runs all three, plus the web build, on every pull request and every push to `master`.

The tests cover the logic that has no screen: the step maths, the leaderboard ranking and the step counter service, with the phone's pedometer and storage replaced by fakes. They run in a time zone ahead of UTC on purpose (see `jest.global-setup.js`).

### What writing the tests found

| Bug | Cause | Fix |
| --- | --- | --- |
| Opening the app reset today's steps to almost zero | The pedometer's live count means "steps since the app started listening", and the app saved it as the day's total | The live count is now added to what the day already had (`LiveCount` in `app/services/stepMath.ts`) |
| Steps just after midnight were filed under yesterday | Days were keyed with `toISOString()`, which is the date in UTC, so east of Greenwich the day changed late | Days are keyed by the device's local date |
| A day's total never caught up with the sensor | Once a total was saved, the app stopped asking the sensor | On iOS the sensor's total for the day is used when it is ahead of the saved one |

### Known limits

- On Android the pedometer cannot report a date range and delivers no updates in the background, so steps taken while the app is closed are not counted. Reading from Health Connect would fix that.
- The step counter fixes are covered by unit tests against the pedometer's documented behaviour. They have not been checked on a physical phone yet.

## Architecture

```
app/
  components/ui/        Design-system primitives: Screen, Card, ActivityRings, WeekBars, TabBar
  constants/theme.ts    Design tokens
  features/
    auth/               Views, view model (MobX), services, form validation
    home/               Today, Workouts, Leaderboard, Profile views and view model
  providers/            StepCounterProvider (pedometer subscription and app-state handling)
  services/             Step counting, users and rankings, workouts, API
    stepMath.ts         Pure step maths: conversions, local dates, the live count
    rankings.ts         Pure leaderboard logic
    __tests__/          Unit tests
```

Views stay thin. State lives in MobX view models and React context, and services wrap the pedometer, AsyncStorage and the REST API.

## Credits

Originally built by a student team for the Year 2 Thematic Project at Manchester Metropolitan University. The team's original version is commit `4936ae1` in this history, and the backend lives in its own repository.
