# New Year 2027 — One Beautiful Walk

A 73-second HTML5 Canvas journey through twelve monthly chapters (ages 5–27), with layered scenery, seasonal weather, animated lighting, chapter navigation, and a New Year finale for Chippy.

## Run locally
Run `python3 -m http.server 8080` and open http://localhost:8080.

## Project files
- `index.html` — responsive canvas player and controls
- `styles.css` — layout and HUD styling
- `app.js` — animation, monthly chapters, weather, fireworks, chapter navigation, and WebM recording
- `chippy.webp` — portrait shown in the final greeting

## Controls
Play/Pause, Restart, speed (1x / 1.5x / 2x), and click a month dot at the bottom of the canvas to jump to that chapter. Record WebM captures the canvas for the full animation (MediaRecorder support required).

Final greeting: “Happy New Year, Chippy! This year will be a wonderful year.”