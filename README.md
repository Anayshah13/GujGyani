# GujGyani

**Learn Gujarati. The smart way.**

Adaptive Gujarati learning app built with Expo / React Native. Curriculum, skills model, adaptive engine, pretest, and alphabet data come from the original web prototype; the mobile UI is new.

## Features

- **Placement pretest** — Easy / Medium / Hard / Skip
- **40 levels** — Beginner → Advanced learning path
- **200 questions** — theory, pronunciation, sentence, match-pairs translation, fill-blanks
- **Adaptive skills** — Theory, Pronunciation, Sentence, Translation, Fill Blanks
- **Alphabet browser** — Kakko layout from the original data

## Stack

- Expo SDK **54** + Expo Router (matches Expo Go 54.x on Android)
- React Native 0.81 / React 19.1
- TypeScript

## Setup

```bash
npm install
cp .env.example .env   # optional; AI keys not required for the prototype
npx expo start
```

Open with Expo Go, an emulator, or press `w` for web.

### Environment

Copy `.env.example` → `.env` for future Gemini / Sarvam integration.  
Do **not** commit `.env` or `secrets.txt`. Keys are unused by the current offline curriculum prototype.

## Project layout

```
src/app/           # Expo Router screens (tabs, lesson, pretest, alphabet, profile)
src/components/    # UI + quiz renderers
src/data/          # Canonical curriculum, adaptive engine, progress (in-memory)
old_website/       # Original web prototype (reference; do not treat as runtime)
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Expo dev server |
| `npm run web` | Web preview |
| `npx tsc --noEmit` | Typecheck |

## License

See [LICENSE](./LICENSE).
