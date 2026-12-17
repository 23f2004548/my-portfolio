# Satyam Kumar’s interactive portfolio

Use Node.js 22.12+ or Node.js 24. Open a terminal in this folder and run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build, run `npm run build` and serve the contents of `dist/` on a static host. Run `npm run preview` to inspect that build locally. Run `npm run standalone` to build a single HTML file that can be opened directly in a browser.

## Explore

- Click the screen or choose **Open terminal**. Type `project` or `projects` and press Enter to open Finder. Use the dock to switch apps.
- Type `ls` for clickable names, `open linuxmaster` for a case study, and `back` to return. Use `lab` to see the four AI concept studies.
- Try `help`, `neofetch`, `about`, `contact`, `open resume`, `ask "What is your experience?"`, or `clear`.
- Use Tab to complete a command or project name. Use ↑ and ↓ to revisit commands.
- Try `theme amber`, `theme matrix`, `theme cyber`, `gravity off`, `gravity on` and `visualize retail-ai`. Press Escape to leave screen focus or end a projection.
- Drag the desk to orbit and scroll to zoom. The physical keycards open the résumé and project gallery. Audio starts muted.
- Below 768 pixels wide, **Full screen** switches to a touch-friendly desktop. If WebGL is unavailable, the app provides a desktop fallback.

## Project reader

Click a project, use an item in the résumé, or enter `open retail-ai` to read the article inside the MacBook display. Video expansion stays in the display. Escape restores the video or closes a panel before returning to the gallery. The workflow button shows project stages, and project URLs can be copied inside the reader. The terminal button opens a command line inside the reader. Each video runs for 20 seconds and contains on-screen text without narration. The trekking walkthrough uses cropped dashboard frames from the local demonstration. The remaining videos are illustrated explanations.

Edit articles in `src/stories.js`. To replace a video and its cover, save matching WebM and JPEG files under `public/films/` using the same slug. The standalone build includes these assets for offline playback.

## Edit the content

Project descriptions, links, contact data and the simulated local Q&A live in `src/portfolioData.js`. The introductory terminal and résumé summary are in `src/components/os/`. The **AI Lab** entries are illustrative concepts, separate from the four résumé projects.

The downloadable résumé is stored at `public/Satyam-Kumar-Resume.pdf`. Rebuild the standalone file after changes.

Three.js geometry, materials, textures and audio are generated locally. No credentials, external model service or backend are required. Outbound links need internet access. The terminal recognizes only portfolio commands and does not execute shell code.
