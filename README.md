# Tushar Kaparthi — Visual Designer Portfolio

Minimalist personal design portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Canvas 2D**.

## Structure

- **Index (`/`)**: Dense table-style index of the four portfolio sections (`Graphic Design`, `Animations`, `Photography`, `Video Editing`) with deterministic procedural signatures, hover preview, and inline row expansion.
- **Section Pages (`/work/[slug]`)**: Statically generated detail views (`/work/graphic-design`, `/work/animations`, `/work/photography`, `/work/video-editing`) with large media viewer (images + videos), frame switcher, minimal metadata (`YEAR`, `ROLE`, `TOOLS`, `CREDITS`), and Next/Previous index navigation.
- **About (`/about`)**: Short bio, plain selected list, and contact (`ig@tushar.kaparthi`).
- **System Controls**: Light/Dark polarity toggle (`POL:1` light default / `POL:0` dark) and optional Web Audio UI clicks (`AUD:0` / `AUD:1`, off by default).

## Portfolio Media Assets

All four sections are backed by 22 web-optimized local assets under `public/media/`:
- `public/media/graphic-design/` — 6 images (`.jpg`)
- `public/media/animations/` — 5 H.264/AAC videos (`.mp4`) + matching `-poster.jpg` frames
- `public/media/photography/` — 6 images (`.jpg`)
- `public/media/video-editing/` — 5 H.264/AAC videos (`.mp4`) + matching `-poster.jpg` frames

To add or swap assets, drop files into the matching folder and update the section's `media` array in `data/projects.ts`:

```ts
{
  id: "01",
  caption: "Lattice phase lock",
  alt: "Kinetic lattice animation loop",
  aspect: "16:9",
  src: "/media/animations/loop-01.mp4",
  poster: "/media/animations/loop-01-poster.jpg", // optional for videos
  plateVariant: "animations",
  plateMode: 0,
}
```

- Images (`.jpg`, `.png`, `.webp`, `.gif`) and videos (`.mp4`, `.webm`, `.mov`) are auto-detected from the file extension (or pass `mediaType: "video"` for hosted video URLs without an extension).
- For large videos (> 25MB), host them externally (e.g. Cloudflare R2, Mux, Vimeo direct MP4, or Vercel Blob) and paste the HTTPS URL directly into `src`.

## Running Locally

```bash
npm install
npm run dev
```

Verify lint and production build:

```bash
npm run lint
npm run build
```
