/**
 * Single source of truth for Tushar Kaparthi's portfolio sections and profile.
 *
 * Adding or replacing images/videos:
 *   1. Place files into `public/media/<section-folder>/`
 *      (e.g. `public/media/animations/clip.mp4` or `public/media/photography/01.jpg`).
 *   2. Reference a single asset via `src` (plus optional `poster` for videos),
 *      or group multiple narrower/square assets onto one composite 16:9 slide via `items`.
 *   3. Videos (.mp4, .webm, .mov) and images (.jpg, .png, .webp, .gif) are
 *      detected automatically; omitting both `src` and `items` renders a procedural canvas plate.
 */

export type PlateVariant =
  | "graphic-design"
  | "animations"
  | "photography"
  | "video-editing";

export type MediaAspect = "16:9" | "3:2" | "4:3" | "1:1" | "2:3" | "21:9";

export interface ProjectMediaFrame {
  src: string;
  alt: string;
  label?: string;
  width: number;
  height: number;
  mediaType?: "image" | "video";
  poster?: string;
}

export interface ProjectMediaItem {
  id: string;
  caption: string;
  alt: string;
  aspect: MediaAspect;
  /** Natural pixel dimensions when backed by a single real asset. */
  width?: number;
  height?: number;
  /** Path under /public (e.g. "/media/animations/joyeuse-protocol.mp4") or external URL. Omit for procedural plate. */
  src?: string;
  /** Optional explicit override ("image" | "video"); auto-detected from file extension when omitted. */
  mediaType?: "image" | "video";
  /** Optional poster image path for video items (e.g. "/media/animations/joyeuse-protocol-poster.jpg"). */
  poster?: string;
  /** Side-by-side assets grouped inside a single uniform 16:9 slide. */
  items?: ProjectMediaFrame[];
  plateVariant: PlateVariant;
  plateMode: number;
}

export interface ProjectRecord {
  index: string;
  slug: string;
  title: string;
  year: string;
  role: string;
  tools: string[];
  credits: string[];
  summary: string;
  statement: string;
  media: ProjectMediaItem[];
}

export interface SiteProfile {
  name: string;
  discipline: string;
  contact: string;
  instagramHandle: string;
  instagramUrl: string;
  bio: string[];
  selectedLedger: {
    index: string;
    year: string;
    entity: string;
  }[];
}

export const SITE_PROFILE: SiteProfile = {
  name: "Tushar Kaparthi",
  discipline: "Visual Designer",
  contact: "ig@tushar.kaparthi",
  instagramHandle: "@tushar.kaparthi",
  instagramUrl: "https://instagram.com/tushar.kaparthi",
  bio: [
    "Tushar Kaparthi is a visual designer working across graphic design, animations, photography, and video editing.",
    "The practice reduces visual communication to rigid grids, binary rhythm, typographic density, and controlled tension.",
  ],
  selectedLedger: [
    {
      index: "01",
      year: "2024",
      entity: "Graphic Design",
    },
    {
      index: "02",
      year: "2026",
      entity: "Animations",
    },
    {
      index: "03",
      year: "2024",
      entity: "Photography",
    },
    {
      index: "04",
      year: "2025",
      entity: "Video Editing",
    },
  ],
};

export const PROJECTS: ProjectRecord[] = [
  {
    index: "01",
    slug: "graphic-design",
    title: "Graphic Design",
    year: "2024",
    role: "Graphic Design",
    tools: ["Adobe Photoshop", "Illustrator", "InDesign"],
    credits: ["Design & Composition: Tushar Kaparthi"],
    summary:
      "Posters, editorial covers, and typographic studies built on stark contrast, halftone textures, and Swiss grid systems.",
    statement:
      "Graphic Design spans print posters, event visuals, editorial covers, and expressive typographic compositions—balancing dense graphic hierarchy, stark contrast, and structured grids.",
    media: [
      {
        id: "01",
        caption: "Heartbeat / Ignition Code",
        alt: "Heartbeat Ignition Code widescreen graphic design poster in crimson and black with bold typography and barcode motifs",
        aspect: "16:9",
        width: 2400,
        height: 1371,
        src: "/media/graphic-design/heartbeat-ignition-code.jpg",
        mediaType: "image",
        plateVariant: "graphic-design",
        plateMode: 0,
      },
      {
        id: "02",
        caption: "Posters",
        alt: "Poster triptych pairing Always Scout Ahead, Cornell FinTech x Astra Labs Fireside Chat, and The GTM Playbook cover",
        aspect: "16:9",
        items: [
          {
            src: "/media/graphic-design/always-scout-ahead.jpg",
            alt: "Always Scout Ahead vertical poster featuring halftone portraiture, condensed display type, and graphic registration marks",
            label: "Always Scout Ahead",
            width: 1600,
            height: 2400,
            mediaType: "image",
          },
          {
            src: "/media/graphic-design/fireside-poster-1.jpg",
            alt: "Square event poster for a Cornell FinTech Club and Astra Labs fireside chat",
            label: "Fireside Chat",
            width: 1000,
            height: 1000,
            mediaType: "image",
          },
          {
            src: "/media/graphic-design/playbook-cover-2.jpg",
            alt: "The GTM Playbook editorial book cover with Swiss typography and concentric geometric radial graphic",
            label: "GTM Playbook",
            width: 1600,
            height: 2400,
            mediaType: "image",
          },
        ],
        plateVariant: "graphic-design",
        plateMode: 1,
      },
      {
        id: "03",
        caption: "Typographic Study 01",
        alt: "Graphic design composition study combining layered editorial imagery and expressive typography",
        aspect: "4:3",
        width: 2400,
        height: 1745,
        src: "/media/graphic-design/tushar-kaparthi-p2-01.jpg",
        mediaType: "image",
        plateVariant: "graphic-design",
        plateMode: 2,
      },
      {
        id: "04",
        caption: "Typographic Study 02",
        alt: "Second plate in a graphic design composition series featuring bold contrast and modular layout",
        aspect: "4:3",
        width: 2400,
        height: 1855,
        src: "/media/graphic-design/tushar-kaparthi-p2-02.jpg",
        mediaType: "image",
        plateVariant: "graphic-design",
        plateMode: 0,
      },
    ],
  },
  {
    index: "02",
    slug: "animations",
    title: "Animations",
    year: "2026",
    role: "Visual Design, Motion Direction",
    tools: ["After Effects", "Cinema 4D", "Blender"],
    credits: ["Direction & Animation: Tushar Kaparthi"],
    summary:
      "Kinetic typography, 3D motion graphics, and campaign promos built for Astra, Interlinked, and independent studies.",
    statement:
      "Animations brings typographic precision and rhythmic pacing into motion—ranging from high-contrast monochrome studies and 3D brand spots to atmospheric promotional sequences.",
    media: [
      {
        id: "01",
        caption: "Joyeuse Protocol",
        alt: "Joyeuse Protocol high-contrast monochrome kinetic motion graphic animation",
        aspect: "16:9",
        width: 1920,
        height: 1080,
        src: "/media/animations/joyeuse-protocol.mp4",
        poster: "/media/animations/joyeuse-protocol-poster.jpg",
        mediaType: "video",
        plateVariant: "animations",
        plateMode: 0,
      },
      {
        id: "02",
        caption: "Interlinked GIS",
        alt: "Interlinked GIS promotional motion graphics video",
        aspect: "16:9",
        width: 1920,
        height: 1080,
        src: "/media/animations/interlinked-gis-promo.mp4",
        poster: "/media/animations/interlinked-gis-promo-poster.jpg",
        mediaType: "video",
        plateVariant: "animations",
        plateMode: 1,
      },
      {
        id: "03",
        caption: "Interlinked 09",
        alt: "Interlinked Promo 09 animated graphic sequence",
        aspect: "16:9",
        width: 1280,
        height: 720,
        src: "/media/animations/interlinked-promo-9.mp4",
        poster: "/media/animations/interlinked-promo-9-poster.jpg",
        mediaType: "video",
        plateVariant: "animations",
        plateMode: 2,
      },
      {
        id: "04",
        caption: "Astra Ads",
        alt: "Side-by-side square Astra animations: 30 by 30 3D kinetic typography and Scheduled Deliveries motion ad",
        aspect: "16:9",
        items: [
          {
            src: "/media/animations/30-by-30-astra.mp4",
            poster: "/media/animations/30-by-30-astra-poster.jpg",
            alt: "30 by 30 Astra square 3D kinetic typography animation",
            label: "30 by 30",
            width: 1080,
            height: 1080,
            mediaType: "video",
          },
          {
            src: "/media/animations/astra-scheduled-deliveries-ad.mp4",
            poster: "/media/animations/astra-scheduled-deliveries-ad-poster.jpg",
            alt: "Astra Scheduled Deliveries square motion graphics advertisement",
            label: "Scheduled Deliveries",
            width: 1080,
            height: 1080,
            mediaType: "video",
          },
        ],
        plateVariant: "animations",
        plateMode: 0,
      },
    ],
  },
  {
    index: "03",
    slug: "photography",
    title: "Photography",
    year: "2024",
    role: "Photography, Sequencing",
    tools: ["Digital", "Lightroom"],
    credits: ["Photography: Tushar Kaparthi"],
    summary:
      "Architectural, urban, and atmospheric still photographs sequenced by light, shadow, and spatial geometry.",
    statement:
      "Photography documents quiet transitions between architecture, streetscapes, and natural light—framed with measured composition and restrained color grading.",
    media: [
      {
        id: "01",
        caption: "Still 01",
        alt: "Photograph 063A0035 showing a quiet snow-lined stone walkway receding through winter trees",
        aspect: "3:2",
        width: 2400,
        height: 1600,
        src: "/media/photography/063a0035.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 0,
      },
      {
        id: "02",
        caption: "Still 02",
        alt: "Photograph 063A0097 capturing a lit architectural tower against a deep twilight sky",
        aspect: "3:2",
        width: 2400,
        height: 1579,
        src: "/media/photography/063a0097.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 1,
      },
      {
        id: "03",
        caption: "Still 03",
        alt: "Photograph 063A0199 framing stark tree silhouettes and light contrast at night",
        aspect: "3:2",
        width: 2400,
        height: 1623,
        src: "/media/photography/063a0199.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 2,
      },
      {
        id: "04",
        caption: "Still 04",
        alt: "Photograph 063A5892 depicting a minimalist landscape horizon in low light",
        aspect: "3:2",
        width: 2400,
        height: 1510,
        src: "/media/photography/063a5892.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 0,
      },
      {
        id: "05",
        caption: "Still 05",
        alt: "Photograph 063A9197 exploring architectural geometry and reflective urban surfaces",
        aspect: "3:2",
        width: 2400,
        height: 1553,
        src: "/media/photography/063a9197.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 1,
      },
      {
        id: "06",
        caption: "Still 06",
        alt: "Photograph 063A9425 capturing warm evening light across urban bridge geometry",
        aspect: "3:2",
        width: 2400,
        height: 1600,
        src: "/media/photography/063a9425.jpg",
        mediaType: "image",
        plateVariant: "photography",
        plateMode: 2,
      },
    ],
  },
  {
    index: "04",
    slug: "video-editing",
    title: "Video Editing",
    year: "2025",
    role: "Creative Direction, Editing",
    tools: ["Premiere Pro", "After Effects", "DaVinci Resolve"],
    credits: ["Direction & Edit: Tushar Kaparthi"],
    summary:
      "High-velocity promotional cuts and brand edits structured around rhythmic pacing, hard transitions, and kinetic titles.",
    statement:
      "Video Editing distills campaign promos and brand pieces down to cadence and momentum—pairing tight editorial timing with bold graphic typography.",
    media: [
      {
        id: "01",
        caption: "Interlinked Conquer",
        alt: "Interlinked Conquer promotional video edit",
        aspect: "16:9",
        width: 1920,
        height: 1080,
        src: "/media/video-editing/interlinked-conquer-promo.mp4",
        poster: "/media/video-editing/interlinked-conquer-promo-poster.jpg",
        mediaType: "video",
        plateVariant: "video-editing",
        plateMode: 0,
      },
      {
        id: "02",
        caption: "Interlinked 10",
        alt: "Interlinked Promo 10 nocturnal urban montage video edit",
        aspect: "16:9",
        width: 1920,
        height: 1080,
        src: "/media/video-editing/interlinked-promo-10.mp4",
        poster: "/media/video-editing/interlinked-promo-10-poster.jpg",
        mediaType: "video",
        plateVariant: "video-editing",
        plateMode: 1,
      },
      {
        id: "03",
        caption: "Interlinked 07",
        alt: "Interlinked Promo 07 atmospheric film edit",
        aspect: "16:9",
        width: 1920,
        height: 1080,
        src: "/media/video-editing/interlinked-promo-7.mp4",
        poster: "/media/video-editing/interlinked-promo-7-poster.jpg",
        mediaType: "video",
        plateVariant: "video-editing",
        plateMode: 2,
      },
      {
        id: "04",
        caption: "Astra Cuts",
        alt: "Side-by-side square Astra typographic brand video edits",
        aspect: "16:9",
        items: [
          {
            src: "/media/video-editing/astra.mp4",
            poster: "/media/video-editing/astra-poster.jpg",
            alt: "Astra square typographic brand video edit 01",
            label: "Cut 01",
            width: 1080,
            height: 1080,
            mediaType: "video",
          },
          {
            src: "/media/video-editing/astra-2.mp4",
            poster: "/media/video-editing/astra-2-poster.jpg",
            alt: "Astra square typographic brand video edit 02",
            label: "Cut 02",
            width: 1440,
            height: 1440,
            mediaType: "video",
          },
        ],
        plateVariant: "video-editing",
        plateMode: 0,
      },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectRecord;
  next: ProjectRecord;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIdx = idx === -1 ? 0 : idx;
  const prev = PROJECTS[(safeIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(safeIdx + 1) % PROJECTS.length];
  return { prev, next };
}
