/* ── Site-wide constants ─────────────────────────────── */

export const SITE = {
  name: 'Harmony Harikesh',
  tagline: 'Identity of Science City',
  developer: 'Advaitya Projects',
  type: '4 BHK Sky Living',
  features: ['2 Living Room Concept', '360° Panoramic Views'],
  status: 'Ready to Move',
} as const;

export const CONTACT = {
  phone: '+919998906506',
  phoneDisplay: '99 98 906 506',
  whatsapp: '+919998906506',
  email: 'info@harmonyharikesh.com',
  address: 'Science City Road, Ahmedabad, Gujarat, India',
} as const;

export const MAPS_URL =
  'https://maps.google.com/?q=Harmony+Harikesh+Science+City+Road+Ahmedabad';

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp.replace('+', '')}?text=${encodeURIComponent(
  "Hi, I'm interested in Harmony Harikesh"
)}`;

/** Public site URL used for canonical/Open Graph URLs. Override with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://harmony.propkingrealty.co.in');

/** Primary navigation — shared by the header and footer across all pages. */
export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Residences', href: '/residences' },
  { label: 'Campaigns', href: '/campaigns' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Location', href: '/location' },
] as const;

export const ROUTES = {
  home: '/',
  architecture: '/#architectural-vision',
  skywalk: '/#suspended-skywalk',
  residences: '/residences',
  location: '/location',
  campaigns: '/campaigns',
  gallery: '/gallery',
  enquire: '/enquire',
  siteMap: '/site-map',
  privacyPolicy: '/privacy-policy',
  termsAndConditions: '/terms-and-conditions',
} as const;

/** Verified project facts, reused across sections. */
export const HIGHLIGHTS = [
  { value: '31', label: 'Storeys' },
  { value: '3', label: 'Iconic Towers' },
  { value: '4 BHK', label: 'Sky Living' },
  { value: '2', label: 'Living Rooms' },
  { value: '360°', label: 'Panoramic Views' },
] as const;

/* ── Media paths ─────────────────────────────────────── */

export const MEDIA = {
  logo: '/media/website-images/Logo.webp',
  developerLogo: '/media/website-images/advaitya-projects-logo.png',
  reraQr: '/media/website-images/gujarat-rera-qr.png',
  ogImage: '/media/website-images/og-harmony-harikesh.jpg',
  heroBackgroundVideo:
    '/media/Video/UR%20x%20Harmony%20Harikesh%20-%2016x9%20-%20With%20Logo.mp4',
  brochurePdf: '/media/brochure/HARMONY%20HARIKESH%20(2).pdf',
  brochureFilename: 'HARMONY HARIKESH (2).pdf',

  campaignArtwork: '/media/Urvashi/Thumbnail.jpg',
  neonBackground: '/media/website-images/background-main.webp',
  urvashiPng: '/media/Urvashi/urvashi-scrolling.webp',
  urvashiVideo:
    'https://lmslhpm3dkciwcny.public.blob.vercel-storage.com/Urvashi_Rautela.mp4',

  towers: {
    front: '/media/website-images/hero-towers-front.jpg',
    angled: '/media/website-images/hero-towers-angled.jpg',
    skyline: '/media/website-images/hero-building-skyline.jpg',
  },

  architecture: {
    skyDeck: '/media/website-images/sky-deck-aerial.jpg',
    clubhouse: '/media/website-images/clubhouse-lounge.jpg',
    entrance: '/media/website-images/entrance-foyer.jpg',
  },

  campaigns: {
    rjKunal: {
      video:
        'https://lmslhpm3dkciwcny.public.blob.vercel-storage.com/RJ%20Kunalbhai%20X%20Harmony%20harikesh.mp4',
      hero: '/media/campaign-images/RJ_Kunalbhai_X_Harmony__010.0s__presenter_close.jpg',
      stills: [
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__002.0s__presenter_exterior.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__016.0s__tower_context.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__026.0s__presenter_interior.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__042.0s__living_room.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__050.0s__skywalk.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__058.0s__city_view_presenter.jpg',
        '/media/campaign-images/RJ_Kunalbhai_X_Harmony__064.0s__brand_end_frame.jpg',
      ],
    },
    nidhi: {
      video:
        'https://lmslhpm3dkciwcny.public.blob.vercel-storage.com/Harmony%20Harikesh-Nidhi-1.mp4',
      hero: '/media/campaign-images/Harmony_Harikesh_Nidhi__010.0s__presenter_full.jpg',
      stills: [
        '/media/campaign-images/Harmony_Harikesh_Nidhi__002.0s__presenter_living_room.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__006.0s__presenter_apartment.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__014.0s__living_room.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__022.0s__presenter_feature_wall.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__026.0s__living_room_wide.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__030.0s__master_bedroom.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__038.0s__tower_aerial.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__044.0s__amenities_presenter.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__048.0s__clubhouse.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__050.0s__sports_amenity.jpg',
        '/media/campaign-images/Harmony_Harikesh_Nidhi__054.0s__final_presenter.jpg',
      ],
    },
    dhruvik: {
      video:
        'https://lmslhpm3dkciwcny.public.blob.vercel-storage.com/Harmony%20Harikesh%20X%20Dhruvik%20Parekh.mp4',
      hero: '/media/campaign-images/Harmony_Harikesh_Dhruvik__030.0s__skywalk.jpg',
      stills: [
        '/media/campaign-images/Harmony_Harikesh_Dhruvik__012.0s__tower_aerial.jpg',
        '/media/campaign-images/Harmony_Harikesh_Dhruvik__020.0s__living_room.jpg',
        '/media/campaign-images/Harmony_Harikesh_Dhruvik__045.0s__master_bedroom.jpg',
      ],
    },
  },
} as const;

/* ── Gallery ─────────────────────────────────────────── */

export type GalleryCategory = 'Architecture' | 'Interiors' | 'Amenities';

export const GALLERY: { src: string; alt: string; category: GalleryCategory; portrait?: boolean }[] = [
  { src: MEDIA.towers.front, alt: 'The three 31-storey towers linked by the suspended skywalk', category: 'Architecture' },
  { src: '/media/campaign-images/Harmony_Harikesh_Dhruvik__020.0s__living_room.jpg', alt: 'Living room with full-height windows and sheer drapes', category: 'Interiors', portrait: true },
  { src: MEDIA.architecture.skyDeck, alt: 'Aerial view of the sky deck and podium amenities', category: 'Amenities' },
  { src: MEDIA.architecture.entrance, alt: 'Double-height entrance foyer', category: 'Amenities' },
  { src: '/media/campaign-images/Harmony_Harikesh_Dhruvik__045.0s__master_bedroom.jpg', alt: 'Master bedroom with timber-panelled headboard wall', category: 'Interiors', portrait: true },
  { src: MEDIA.towers.angled, alt: 'Angled view of the tower facade and recessed balconies', category: 'Architecture', portrait: true },
  { src: MEDIA.architecture.clubhouse, alt: 'Clubhouse lit for the evening', category: 'Amenities' },
  { src: '/media/campaign-images/Harmony_Harikesh_Nidhi__026.0s__living_room_wide.jpg', alt: 'Wide view of a furnished living room', category: 'Interiors', portrait: true },
  { src: '/media/campaign-images/Harmony_Harikesh_Nidhi__050.0s__sports_amenity.jpg', alt: 'Sports court within the podium amenities', category: 'Amenities', portrait: true },
  { src: MEDIA.towers.skyline, alt: 'Harmony Harikesh on the Science City Road skyline', category: 'Architecture' },
  { src: '/media/campaign-images/RJ_Kunalbhai_X_Harmony__042.0s__living_room.jpg', alt: 'Living room with dining area beyond', category: 'Interiors', portrait: true },
  { src: '/media/campaign-images/Harmony_Harikesh_Nidhi__048.0s__clubhouse.jpg', alt: "Children's play area among the ground-floor amenities", category: 'Amenities', portrait: true },
  { src: '/media/campaign-images/Harmony_Harikesh_Dhruvik__012.0s__tower_aerial.jpg', alt: 'Aerial view of the three towers above Science City Road', category: 'Architecture', portrait: true },
];
