# STEMpedia Content Delivery WebView Prototype

An interview-ready React prototype for the STEMpedia / PictoBlox internship task, "Content Delivery and Consumer Engagement System." The app presents a live STEM content feed, supports category discovery and engagement, and demonstrates a WebView-friendly presentation for desktop and mobile widths.

## Executive Overview

The prototype models a PictoBlox content hub where course, project, electronics, robotics, and video tiles are delivered from Firebase Firestore. Users can filter the live feed, like content, and open the Tile 6 YouTube tutorial without leaving the experience. The `WebView` preview toggle makes the 390px mobile frame easy to demonstrate in an interview recording.

## Tech Stack

- React 19 with Vite
- Tailwind CSS v4
- Firebase Firestore modular SDK
- `lucide-react` icons
- Oxlint for code quality checks

## Architecture and Features

- `useContentTiles` subscribes to `content_tiles` with Firestore `onSnapshot`, ordered by `order`.
- Firestore values are normalized at the hook boundary: safe defaults cover `likes`, `order`, text fields, blank URLs, and category/type casing differences.
- Category pills filter the live tile feed without a page reload.
- Likes use atomic Firestore `increment(1)` updates so concurrent users do not overwrite each other.
- `TileCard` supports direct external images, local Vite paths, YouTube thumbnails, and local SVG fallbacks under `public/images/`.
- Image failures are logged in development with `tile.id`, `tile.order`, and the actual image URL. The warning banner appears only after an image error.
- The `WebView` toggle switches between full-width presentation and a centered 390px mobile frame.
- Video tiles open a responsive YouTube embed in an accessible modal with close-button focus and `Escape` support.

```text
Firestore content_tiles
        |
        | onSnapshot
        v
useContentTiles --> App state and filters
                         |--> TileCard --> atomic like update
                         |--> local SVG image fallback
                         `--> VideoModal --> YouTube embed
```

## Firestore Schema

Use collection name `content_tiles`. The demo expects documents `tile_1` through `tile_6` (or equivalent document IDs) with fields like these:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `order` | number | Yes | Display order, normally `1` through `6`. |
| `title` | string | Yes | Tile headline. |
| `subtitle` | string | Recommended | Supporting description. |
| `category` | string | Recommended | `AI & ML`, `Robotics`, `Courses`, `Electronics`, or `Videos`. Singular values such as `course` are normalized. |
| `type` | string | Yes | For example `course`, `project`, or `video`; `video` enables the YouTube modal. |
| `imageUrl` | string | Recommended | Direct image URL, such as an `i.ibb.co` URL, or a Vite public path such as `/images/ai-gesture.svg`. |
| `youtubeUrl` | string | Video only | `https://www.youtube.com/watch?v=VIDEO_ID`, `https://youtu.be/VIDEO_ID`, `/shorts/VIDEO_ID`, or an embed URL. |
| `likes` | number | Recommended | Initial like count, normally `0`; invalid or missing values display as `0`. |

Local fallback paths for the first five tiles:

```text
tile_1  /images/ai-gesture.svg
tile_2  /images/sumo-robot.svg
tile_3  /images/block-coding.svg
tile_4  /images/electronics-lab.svg
tile_5  /images/arcade-game.svg
```

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file from the safe template:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`. Fill in the `VITE_FIREBASE_*` values from Firebase project settings. Never commit `.env`; it is ignored by Git.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production:

   ```bash
   npm run build
   ```

Optional checks:

```bash
npm run lint
npm run preview
```

## Engineering Trade-offs and Production Hardening

- The prototype keeps the Firestore client simple and responsive with `onSnapshot`; production should add loading/error observability and consider pagination as the catalog grows.
- Replace open test Firestore rules with Firebase Authentication and least-privilege Security Rules. Validate who can read content and who can increment likes.
- Move user-managed media to Firebase Storage or a controlled CDN. Store direct, stable, cache-friendly URLs in `imageUrl` instead of hotlink-prone sources.
- The local SVG fallback strategy keeps cards visually stable when external hosts block hotlinks. Production can add image optimization, CDN resizing, and retry telemetry.
- Configure environment-specific Firebase projects and deployment variables. Do not expose `.env` files in commits or build artifacts.
- The Git author configuration reflects the partner repository setup. Verify `git config user.name` and `git config user.email` before committing or pushing.

## 60-90 Second Demo Checklist

1. Run `npm run dev` and show the full-width desktop layout.
2. Point out `Explore & Create`, `Featured Tiles`, category filters, and the live Firestore-backed feed.
3. Switch `WebView: On` and show the centered 390px frame plus the horizontal snap carousel at a narrow viewport.
4. Change a category filter and click a Like button to demonstrate the atomic Firestore counter update.
5. Open Tile 6 to demonstrate the embedded YouTube modal, then close it with the button or `Escape`.
6. Mention the local SVG fallbacks and the development-only warning banner for blocked image URLs.
7. Submit the recording/application materials to `hr@thestempedia.com` with the repository URL.

## Project Structure

```text
src/
|-- App.jsx                    # Layout, filters, WebView preview, warning banner
|-- components/
|   |-- TileCard.jsx           # Tile rendering, likes, image fallback
|   `-- VideoModal.jsx         # Embedded YouTube viewer
|-- hooks/useContentTiles.js   # Real-time Firestore feed and like updates
|-- utils/youtube.js           # YouTube ID, thumbnail, and embed helpers
`-- firebase.js                # Modular Firebase initialization
public/images/                 # Local SVG fallback assets
```
