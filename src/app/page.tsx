import S01_OpeningVideo from '@/components/sections/S01_OpeningVideo';
import HomeIntroSection from '@/components/sections/HomeIntroSection';
import HomeArchitecturalStory from '@/components/home/HomeArchitecturalStory';
import HomeLifestyleAndHighlights from '@/components/home/HomeLifestyleAndHighlights';
import HomeGalleryPreview from '@/components/home/HomeGalleryPreview';
import BrochureSection from '@/components/brochure/BrochureSection';
import HomePrivateViewingCTA from '@/components/home/HomePrivateViewingCTA';

/**
 * Unified Harmony Harikesh Homepage — merging Home and Architecture
 * into one continuous, editorial 10-section luxury experience:
 *  1. Cinematic Video Hero (clean 16:9 full-screen video, transparent dark header)
 *  2. Project Introduction
 *  3. Architectural Vision
 *  4. The Towers
 *  5. Suspended Skywalk
 *  6. Spatial Design & Lifestyle
 *  7. Project Highlights (4 horizontal interactive cards)
 *  8. Gallery Preview (filterable photos, lightbox, featured film, View Full Gallery CTA)
 *  9. Private Viewing CTA ("Experience Harmony Harikesh")
 * 10. Global Footer (rendered by RootLayout)
 */
export default function HomePage() {
  return (
    <>
      {/* Section 1 — Cinematic Video Hero */}
      <S01_OpeningVideo />

      {/* Section 2 — Project Introduction */}
      <HomeIntroSection />

      {/* Sections 3, 4 & 5 — Architectural Vision, The Towers & Suspended Skywalk */}
      <HomeArchitecturalStory />

      {/* Sections 6 & 7 — Spatial Design & Lifestyle + Project Highlights */}
      <HomeLifestyleAndHighlights />

      {/* Section 8 — Interactive Gallery Preview */}
      <HomeGalleryPreview />

      {/* Gated Official Project Brochure Section */}
      <BrochureSection />

      {/* Section 9 — Private Viewing CTA */}
      <HomePrivateViewingCTA />
    </>
  );
}
