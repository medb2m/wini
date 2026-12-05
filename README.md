# wini

**Find open pharmacies near you — day or night.**

wini is a cross-platform mobile app (iOS, Android, Web) built with Expo and React Native. Clients can instantly see which pharmacies around them are open, on duty, or closed — based on real opening hours set by each pharmacy — and get directions in one tap. No account needed to search.

## Screenshots

| Home | Client sign in | Pharmacy dashboard | Admin dashboard |
| --- | --- | --- | --- |
| <img src="docs/screenshots/home.png" width="220" /> | <img src="docs/screenshots/client-signin.png" width="220" /> | <img src="docs/screenshots/pharmacy-dashboard.png" width="220" /> | <img src="docs/screenshots/admin-dashboard.png" width="220" /> |

## Features

### For clients
- Interactive map with color-coded pins (open / on duty / closed)
- Live status computed from each pharmacy's **real weekly schedule**
- Search by pharmacy name or city
- Filter: Open · On duty · Favorites · All
- Distance, today's hours, one-tap **call** and **directions**
- Favorite pharmacies saved locally
- Fast sign-in with **Google, Apple, or Facebook** (SSO)
- Trilingual: Français, English, العربية (RTL)

### For pharmacies
- Secure login (accounts provisioned by the admin)
- Set live status: Open / On duty / Closed
- **Weekly opening hours editor** — per-day times and closed days
- Address, city and phone shown to clients automatically

### For administrators
- Create pharmacy accounts
- Pin the pharmacy location on an interactive map (or use GPS + reverse geocoding to auto-fill address & city)
- Smart city picker with ~90 Tunisian cities type-ahead suggestions

## Tech stack

- **Expo SDK 58** · React Native · TypeScript · expo-router
- `react-native-maps` — interactive maps & location picking
- `expo-location` — GPS position & reverse geocoding
- `expo-auth-session` — Google / Facebook OAuth
- `expo-apple-authentication` — Sign in with Apple
- `AsyncStorage` — local persistence (accounts, sessions, favorites, hours)

## Getting started

```bash
npm install
npx expo start
```

Then either:
- Scan the QR code with **Expo Go** (Android or iOS), or
- Press `w` to open the web build, or
- `npm run android` / `npm run ios` for emulators.

> **iOS + Expo Go**: sign in to the same Expo account in Expo Go and the CLI (`npx expo login`) — required since Expo Go 57.

### Demo access

| Role | How to enter |
| --- | --- |
| Client | No account needed — the map and search work immediately. SSO optional. |
| Admin | Pharmacy login → `admin` / `admin123` |
| Pharmacy | Create an account from the admin dashboard, then log in with it |

## SSO configuration

Client sign-in works once provider credentials are added to `app.json`:

```json
"extra": {
  "googleClientId": "<Google OAuth web client ID>",
  "facebookAppId": "<Meta app ID>"
}
```

- Redirect URI: `wini://auth` (add it to the provider consoles)
- Sign in with Apple requires a development build (`eas build --profile development`)

## Project structure

```
src/
  app/            expo-router screens (home, signin, pharmacy/*, admin/*)
  auth/           account, session & SSO logic
  components/     UI kit, map, cards, editors, menu
  data/           pharmacies, schedules, favorites, Tunisian cities
  i18n/           FR / EN / AR translations
docs/screenshots/ README screenshots
scripts/          helper scripts
```

## Scripts

```bash
npx expo start      # dev server
npx expo lint       # lint
npx tsc --noEmit    # typecheck
```

## License

See [LICENSE](LICENSE).
