# TikTok affiliate videos (clothing)

Template: `remotion/src/tiktok/ProductPromo.tsx` (18 s, 9:16, 125 BPM, Malay text).
Per product, add a `PromoProps` object (image, details zoom points, features, styles) and a
`<Composition>` in `remotion/src/Root.tsx`, then render:

    cd remotion && npx remotion render src/index.ts <CompositionId> out/x.mp4 \
      --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell

Music: `python3 remotion/scripts/tiktok_music.py remotion/public/tiktok/music.wav 38`.
Rules: never recolour the product (no blend modes on the garment); only claim features visible
in the photo; keep text out of TikTok's right-side buttons and bottom caption area.
