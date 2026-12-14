/* =====================================================================
   YOUR WORK LIST
   =====================================================================
   Every video file name below must be uploaded to GitHub with EXACTLY
   the same name (small letters, no spaces). Upload them next to
   index.html, like your photo.

   A video you haven't uploaded yet just shows "Video coming soon",
   so you can upload them little by little.

   CLIENTS  -> one card per company; clicking it opens all its videos.
   WORKS    -> single videos for Brand Motion, Reels and Playground.
               category must be: "Brand Motion", "Reels" or "Playground"
               You can change any title or client text freely.
   ===================================================================== */

const CLIENTS = [
  { name: "SMB Express",             videos: ["smb-express-1.mp4", "smb-express-2.mp4", "smb-express-3.mp4", "smb-express-4.mp4", "smb-express-5.mp4", "smb-express-6.mp4", "smb-express-7.mp4", "smb-express-8.mp4", "smb-express-9.mp4", "smb-express-10.mp4", "smb-express-11.mp4"] },
  { name: "Manarah",                 videos: ["manarah-1.mp4", "manarah-2.mp4", "manarah-3.mp4", "manarah-4.mp4", "manarah-5.mp4", "manarah-6.mp4", "manarah-7.mp4", "manarah-8.mp4", "manarah-9.mp4", "manarah-10.mp4"] },
  { name: "Sense Gold",              videos: ["sense-gold-1.mp4", "sense-gold-2.mp4", "sense-gold-3.mp4", "sense-gold-4.mp4", "sense-gold-5.mp4", "sense-gold-6.mp4", "sense-gold-7.mp4", "sense-gold-8.mp4"] },
  { name: "Sedra",                   videos: ["sedra-1.mp4", "sedra-2.mp4", "sedra-3.mp4", "sedra-4.mp4", "sedra-5.mp4", "sedra-6.mp4"] },
  { name: "Deemora",                 videos: ["deemora-1.mp4", "deemora-2.mp4", "deemora-3.mp4", "deemora-4.mp4"] },
  { name: "Blue & Pink",             videos: ["blue-and-pink-1.mp4", "blue-and-pink-2.mp4", "blue-and-pink-3.mp4"] },
  { name: "Khuzam Oud",              videos: ["khuzam-oud-1.mp4", "khuzam-oud-2.mp4", "khuzam-oud-3.mp4"] },
  { name: "AirTab",                  videos: ["airtab-1.mp4", "airtab-2.mp4"] },
  { name: "Fyonka",                 videos: ["fyonka-1.mp4", "fyonka-2.mp4", "fyonka-3.mp4", "fyonka-4.mp4", "fyonka-5.mp4", "fyonka-6.mp4", "fyonka-7.mp4", "fyonka-8.mp4", "fyonka-9.mp4"] },
  { name: "Bahir Oud",               videos: ["bahir-oud-1.mp4"] },
  { name: "Magic Care",              videos: ["magic-care-1.mp4"] },
  { name: "Digital Culture Schools", videos: ["digital-culture-schools-1.mp4", "digital-culture-schools-2.mp4", "digital-culture-schools-3.mp4"] },
];

const WORKS = [
  // ---- Brand Motion (concept ads) ----
  { title: "Sony — Concept Ad",              category: "Brand Motion", client: "Concept · Personal project", video: "concept-sony.mp4" },
  { title: "Galaxy S26 Burgundy — Concept",  category: "Brand Motion", client: "Concept · Personal project", video: "concept-samsung-s26.mp4" },

  // ---- Reels ----
  { title: "Reel 01", category: "Reels", client: "My Reels", video: "reel-1.mp4" },
  { title: "Reel 02", category: "Reels", client: "My Reels", video: "reel-2.mp4" },
  { title: "Reel 03", category: "Reels", client: "My Reels", video: "reel-3.mp4" },

  // ---- Playground ----
  { title: "Experiment 01", category: "Playground", client: "Personal", video: "playground-1.mp4" },
  { title: "Experiment 02", category: "Playground", client: "Personal", video: "playground-2.mp4" },
  { title: "Experiment 03", category: "Playground", client: "Personal", video: "playground-3.mp4" },
  { title: "Experiment 04", category: "Playground", client: "Personal", video: "playground-4.mp4" },
  { title: "Experiment 05", category: "Playground", client: "Personal", video: "playground-5.mp4" },
  { title: "Experiment 06", category: "Playground", client: "Personal", video: "playground-6.mp4" },
  { title: "Experiment 07", category: "Playground", client: "Personal", video: "playground-7.mp4" },
  { title: "Experiment 08", category: "Playground", client: "Personal", video: "playground-8.mp4" },
];

/* =====================================================================
   BEFORE / AFTER SLIDER
   =====================================================================
   after  = your finished video (file name on GitHub)
   before = your RAW / original footage of the same video.
            Leave before: "" until you upload raw footage - then the
            slider honestly shows "Flat look" vs "Final look" using the
            finished video with the colour taken out.
   Add more { ... } lines for more comparisons (tabs appear by themselves).
   ===================================================================== */
const BEFORE_AFTER = [
  { title: "Sony concept ad",     before: "", after: "concept-sony.mp4" },
  { title: "Galaxy S26 concept",  before: "", after: "concept-samsung-s26.mp4" },
];

/* =====================================================================
   FOLDERS (automatic - you don't need to touch this)
   Videos on GitHub live in folders so the repo stays tidy:
     videos/clients/     company videos   (smb-express-1.mp4 ...)
     videos/concepts/    concept-*.mp4
     videos/reels/       reel-*.mp4
     videos/playground/  playground-*.mp4
     videos/             anything else (e.g. raw footage for Before/After)
   Write file names above WITHOUT a folder; this adds the folder for you.
   ===================================================================== */
(function () {
  const clientFiles = new Set();
  CLIENTS.forEach((c) => c.videos.forEach((v) => clientFiles.add(v)));
  const dir = (n) => {
    if (!n || /^(https?:)?\//.test(n) || n.includes("/")) return n;
    if (clientFiles.has(n)) return "videos/clients/" + n;
    if (n.startsWith("concept-")) return "videos/concepts/" + n;
    if (n.startsWith("reel-")) return "videos/reels/" + n;
    if (n.startsWith("playground-")) return "videos/playground/" + n;
    return "videos/" + n;
  };
  CLIENTS.forEach((c) => { c.videos = c.videos.map(dir); });
  WORKS.forEach((w) => { if (w.video) w.video = dir(w.video); });
  BEFORE_AFTER.forEach((b) => { b.before = dir(b.before); b.after = dir(b.after); });
})();
