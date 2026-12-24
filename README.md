# Gig Tasks

[![Check](https://github.com/ayush-343/gig-tasks/actions/workflows/check.yml/badge.svg)](https://github.com/ayush-343/gig-tasks/actions/workflows/check.yml)

A task manager for gig workers, built with React Native. Sign in, add jobs with a due date and priority, and always see the next one due first. Works offline.

<p>
  <img src="docs/screenshots/android-tasks.png" width="200" alt="Task list on Android, grouped by day" />
  <img src="docs/screenshots/android-editor.png" width="200" alt="Task editor on Android" />
  <img src="docs/screenshots/ios-tasks.png" width="200" alt="Task list on iPhone" />
  <img src="docs/screenshots/android-dark.png" width="200" alt="Task list in the dark theme" />
</p>

## A note on Bloc/Riverpod

The brief asks for React Native and for Bloc or Riverpod. Those two are Flutter libraries and cannot run in React Native, so this app uses **Zustand**, the closest equivalent to Riverpod: small stores, components that subscribe to state, and dependencies passed in rather than imported.

## Features

- **Accounts:** register, sign in, reset a forgotten password and sign out with Firebase Authentication. You stay signed in between launches, and each failure has its own plain message.
- **Tasks:** create, edit, delete, and mark complete or incomplete. Each has a title, description, due date and priority.
- **Undo** for completing and deleting.
- **Filters:** status (to do, done, all) and priority, which combine. If a filter hides a task you just saved, the confirmation offers to show it.
- **Sorting:** always earliest due date first, grouped by day. In the to-do view, overdue tasks open the Today group.
- **Offline:** tasks open and can be changed without a connection. Changes sync when it returns, and signing out warns you if some haven't yet.
- **Light and dark themes**, on Android and iOS.

## Run it

To try it without building, install the APK from the [latest release](https://github.com/ayush-343/gig-tasks/releases/latest) on an Android phone (64-bit ARM).

To build it yourself, you need Node 22.13 or later, and Android Studio (JDK 17) or Xcode 26.4 or later.

```bash
npm install
```

```bash
npm run android
```

```bash
npm run ios
```

The app uses Firebase's native SDKs, so it **does not run in Expo Go**; the commands above build it. The first build takes several minutes. The Firebase config files are included, so no setup is needed. They identify the project and are not secrets: access is controlled by [firestore.rules](firestore.rules).

To check types, lint rules and tests, as [GitHub does on every push](.github/workflows/check.yml):

```bash
npm run check
```

## Architecture

Clean architecture, split by feature:

```
src/
  app/              routes only (Expo Router)
  core/             theme, shared UI, Result type
  di/               the one place that picks implementations
  features/
    auth/           domain · data · presentation
    tasks/          domain · data · presentation
```

| Layer | Holds | May depend on |
|---|---|---|
| `domain` | Entities, repository interfaces, use cases, and filter, sort and group rules | Nothing outside itself |
| `data` | Firebase implementations and document mapping | `domain` |
| `presentation` | Zustand stores, screens, components | `domain` |

ESLint enforces these rules ([eslint.config.js](eslint.config.js)): importing Firebase in a screen, or React in the domain, fails `npm run lint`.

A change travels one way:

```
screen → store → use case → repository → Firestore → live listener → store → screen
```

## Decisions worth knowing

- **Native Firebase SDK, not the JavaScript one.** Firestore's JavaScript SDK [cannot save data on the device in React Native](https://github.com/firebase/firebase-js-sdk/issues/7947). The native one can, which is what makes the app work offline.
- **Writes are not awaited.** Firestore confirms a write only when the server answers, which offline may be hours later. The local copy updates at once, so the interface follows that and speaks up only if the server refuses.
- **Due dates are stored as `YYYY-MM-DD` text.** A due date is a calendar day. Stored as a timestamp, it could move to the day before in another time zone.
- **Filtering happens on the device.** A personal list is small, so this is instant, works offline and needs no database indexes.
- **One message for a wrong email or password.** Firebase deliberately does not say which was wrong, so that nobody can test which emails have accounts. Password reset follows the same rule.

## Data and security

Tasks live at `users/{uid}/tasks/{taskId}`. The rules allow only the owner in, and check every field's type, length and allowed values.

## Tests

Tests cover filtering, sorting and day grouping, calendar edge cases, error mapping, document parsing, both stores against an in-memory repository, form validation, and the sign-in, password reset and editor screens.
