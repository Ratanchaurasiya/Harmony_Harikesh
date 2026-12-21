import type { MetadataRoute } from 'next';
import { ROUTES, SITE_URL } from '@/lib/constants';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}${ROUTES.home}`, lastModified, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}${ROUTES.residences}`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}${ROUTES.location}`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}${ROUTES.campaigns}`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}${ROUTES.gallery}`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}${ROUTES.enquire}`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}${ROUTES.siteMap}`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}${ROUTES.privacyPolicy}`, lastModified, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}${ROUTES.termsAndConditions}`, lastModified, changeFrequency: 'yearly', priority: 0.4 },
  ];
}
