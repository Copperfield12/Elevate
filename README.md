# Elevate — Personal Growth App

A full React Native / Expo app for iOS, Android, and Web.
Built with navigation, AI coaching (Claude), and a beautiful mixed-color design.

---

## Quick Start

### 1. Install prerequisites (one time)

```bash
# Install Node.js from https://nodejs.org (v18 or higher)
# Then install Expo CLI globally:
npm install -g expo-cli eas-cli
```

### 2. Set up the project

```bash
# Unzip/place this folder somewhere, then:
cd elevate
npm install
```

### 3. Run the app

```bash
# Start the dev server
npx expo start
```

This opens Expo Dev Tools in your browser. From there:

| Platform | How to run |
|----------|-----------|
| **iPhone** | Install "Expo Go" from App Store → scan the QR code |
| **Android** | Install "Expo Go" from Play Store → scan the QR code |
| **Web browser** | Press `w` in the terminal or click "Run in web browser" |
| **iOS Simulator** | Press `i` (requires Xcode on Mac) |
| **Android Emulator** | Press `a` (requires Android Studio) |

---

## Demo Login

| Field | Value |
|-------|-------|
| Email | `demo@elevate.app` |
| Password | `demo123` |

Or tap **"Use Demo"** on the login screen — it fills and logs in automatically.

---

## Project Structure

```
elevate/
├── App.js                        # Root: fonts, navigation, auth gate
├── app.json                      # Expo config (name, icons, bundle IDs)
├── src/
│   ├── context/
│   │   └── AuthContext.js        # Login / register / logout state
│   ├── theme/
│   │   └── index.js              # Colors, spacing, radius, shadows
│   └── screens/
│       ├── LoginScreen.js        # Auth screen (sign in + register)
│       ├── DashboardScreen.js    # Colorful stat cards
│       ├── CoachScreen.js        # AI chat (Claude API)
│       ├── TasksScreen.js        # Checkable task list
│       ├── JournalScreen.js      # Daily reflection
│       └── ProfileScreen.js      # User profile + logout
```

---

## Build for Production (ship to App Store / Play Store)

### Set up EAS Build (one time)
```bash
eas login
eas build:configure
```

### Build for Android (APK / AAB)
```bash
eas build --platform android
```

### Build for iOS (requires Apple Developer account)
```bash
eas build --platform ios
```

### Build for Web (static site)
```bash
npx expo export --platform web
# Output goes to dist/ — deploy to Vercel, Netlify, etc.
```

---

## Connecting a Real Backend

Currently auth is in-memory (resets on reload). To persist users:

1. **Firebase** — easiest: `npm install firebase`, replace AuthContext with Firebase Auth
2. **Supabase** — `npm install @supabase/supabase-js`, use Supabase Auth
3. **Your own API** — swap `login()` / `register()` in `AuthContext.js` with `fetch()` calls

---

## AI Coach (Claude API)

The AI Coach screen calls `api.anthropic.com/v1/messages` directly.
For production, proxy this through your own backend so your API key is never exposed client-side.

---

## Customisation Tips

- **Colors** → edit `src/theme/index.js`
- **Add a screen** → create in `src/screens/`, add a `<Tab.Screen>` in `App.js`
- **App name/icon** → edit `app.json`, replace files in `assets/`
