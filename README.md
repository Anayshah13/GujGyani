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
cp .env.example .env   # set EXPO_PUBLIC_GEMINI_API_KEY for TTS/STT
npx expo start
```

Open with Expo Go, an emulator, or press `w` for web.

### Environment

Copy `.env.example` → `.env` and set `EXPO_PUBLIC_GEMINI_API_KEY` for Gemini TTS/STT
(Speak tab, alphabet listen, pronunciation quiz mic).  
Do **not** commit `.env` or `secrets.txt`. The public prefix exposes the key in the
client bundle — use a server proxy before production.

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
