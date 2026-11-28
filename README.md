# GLRC Tech

Cinematic brand site for [GLRC Tech](https://www.youtube.com/@GLRCTech) — watch the universe, then unlock PDFs, notes and wallpapers after a YouTube subscribe or Instagram follow.

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Go live (free Vercel URL)

From this folder, in a terminal:

```bash
npx vercel login
npx vercel --prod --yes
```

Paste these env vars in the Vercel project (Settings → Environment Variables):

- `UNLOCK_SECRET` — any long random string
- `STUDIO_PIN` — PIN for `/studio` (local default is `GLRC-STUDIO`)
- `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` — only needed so Creator Studio uploads survive on Vercel (commits files back to GitHub, then Vercel redeploys)

The command prints a `*.vercel.app` URL. Put that URL in every YouTube description.

## Creator Studio

`/studio` → PIN → add films and upload PDF / DOCX / images anytime.

## Socials

- YouTube: https://www.youtube.com/@GLRCTech
- Instagram: https://www.instagram.com/glrctech.ai/
- Facebook: https://www.facebook.com/glrctech
