# SocialHub — Ionic Angular Frontend

## Quick Start

### 1. Install dependencies
```bash
cd social-app
npm install
```

### 2. Run in browser (dev server)
```bash
npm start
# → http://localhost:4200
```

### 3. Build & run on Android
```bash
npm run build
npx cap sync android
npx cap open android        # opens Android Studio → Run on emulator/device
```

### 4. Build & run on iOS  (macOS only)
```bash
npm run build
npx cap sync ios
npx cap open ios            # opens Xcode → Run on simulator/device
```

---

## Backend API URLs

Edit `src/environments/environment.ts` to point at your running backend services:

```ts
export const environment = {
  production: false,
  authServiceUrl:  'http://localhost:8081',   // auth-service
  userServiceUrl:  'http://localhost:8082',   // user-service
  postServiceUrl:  'http://localhost:8083',   // post-service
};
```

For Android emulator use `http://10.0.2.2` instead of `localhost`.

---

## Pages

| Route | Page |
|-------|------|
| `/welcome` | Splash / landing |
| `/login` | Sign in |
| `/register` | Two-step sign up |
| `/tabs/home` | Feed (posts from followed users) |
| `/tabs/search` | Live user search |
| `/tabs/create` | Create post |
| `/tabs/profile` | Own profile |
| `/tabs/profile?userId=N` | Other user's profile |
| `/post/:id` | Post detail + comments |

---

## Design system

| Token | Value | Use |
|-------|-------|-----|
| `--ion-color-primary` | `#7C3AED` | Buttons, active tab |
| `--ion-color-secondary` | `#EC4899` | Hearts, likes |
| `--sh-gradient-primary` | purple → pink | Avatars, CTA buttons |
| `--sh-surface` | `#14141F` | Cards |
| `--ion-background-color` | `#0A0A0F` | Page bg |
