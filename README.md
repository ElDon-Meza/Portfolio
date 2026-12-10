# Moaa'z Khaled — Portfolio

## What's in this folder
- `index.html` — the page (all text lives here)
- `style.css` — design (colors, fonts, layout)
- `script.js` — animations, video player
- `works.js` — **your videos list (the only file you need to edit to add work)**
- `videos/` — put your video files here
- `assets/` — your photo, logo and icons

## Add your videos
1. Export each video as `.mp4` (H.264, 1080p) and keep it under ~20 MB.
2. Copy it into the `videos` folder, e.g. `videos/reel-01.mp4`.
3. Open `works.js`, find a block, remove the `//` before `video:` and set the file name:

```js
{
  title: "Nike Ad Concept",
  category: "Ads",            // Reels | Motion | YouTube | Ads
  client: "Concept",
  vertical: true,             // only for 9:16 reels
  video: "videos/reel-01.mp4",
},
```

For YouTube use `youtube: "https://www.youtube.com/watch?v=..."` instead of `video:`.
For an Instagram reel link use `link: "https://www.instagram.com/reel/..."`.
Delete the example blocks you don't use.

## Put it online with Vercel (free)
**Option A — from your terminal:**
1. Unzip this folder.
2. Make a free account at vercel.com (sign up with GitHub or email).
3. Install the Vercel CLI: `npm i -g vercel`, then inside the folder run `vercel` and press Enter on every question. Run `vercel --prod` to publish.

**Option B (recommended) — GitHub, no terminal needed, auto-updates:**
1. Create a new repository on github.com and upload all the files in this folder.
2. On vercel.com click **Add New → Project**, pick the repository, click **Deploy**.
3. Every time you add a video on GitHub, the site updates by itself.

You'll get a link like `moaaz-khaled.vercel.app`. You can change the name in
Project → Settings → Domains.

## Test it on your computer
Open `index.html` in your browser — or for videos to work best, run
`npx serve` inside the folder and open the link it gives you.
