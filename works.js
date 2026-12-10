/* =====================================================================
   YOUR WORK LIST — this is the only file you need to edit to add videos
   =====================================================================

   HOW TO ADD A VIDEO
   ------------------
   1. Put the video file in the "videos" folder (e.g. videos/my-reel.mp4)
      Tip: keep each file under ~20 MB (export 1080p, H.264 .mp4).
   2. Copy one of the blocks below, paste it, and change the text.

   category must be one of:  "Reels"  "Motion"  "YouTube"  "Ads"

   Three ways to show a video:
     video:   "videos/my-reel.mp4"                        -> a file in the videos folder
     youtube: "https://www.youtube.com/watch?v=XXXXXXX"   -> any YouTube / Shorts link
     link:    "https://www.instagram.com/reel/XXXXX/"     -> opens the link in a new tab

   Optional:
     poster:   "videos/my-reel.jpg"   -> a cover image (otherwise the video's first frame is used)
     vertical: true                   -> for 9:16 reels (makes the card tall)
     client:   "Brand name"           -> small label on the card

   Delete the example blocks once you have added your own.
   ===================================================================== */

const WORKS = [
  {
    title: "Your First Reel",
    category: "Reels",
    client: "Personal",
    vertical: true,
    // video: "videos/reel-01.mp4",
  },
  {
    title: "Logo Animation",
    category: "Motion",
    client: "Brand Identity",
    // video: "videos/logo-animation.mp4",
  },
  {
    title: "Product Ad",
    category: "Ads",
    client: "Commercial",
    // video: "videos/product-ad.mp4",
  },
  {
    title: "YouTube Edit",
    category: "YouTube",
    client: "Long-form",
    // youtube: "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  },
  {
    title: "Kinetic Typography",
    category: "Motion",
    client: "Experiment",
    vertical: true,
    // video: "videos/kinetic-type.mp4",
  },
  {
    title: "Social Promo",
    category: "Reels",
    client: "Instagram",
    // video: "videos/promo.mp4",
  },
];
