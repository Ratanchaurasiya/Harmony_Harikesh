import type { MetadataRoute } from 'next';
import { ROUTES, SITE_URL } from '@/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}${ROUTES.home}`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}${ROUTES.residences}`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}${ROUTES.location}`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}${ROUTES.campaigns}`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}${ROUTES.gallery}`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}${ROUTES.enquire}`, changeFrequency: 'monthly', priority: 0.9 },
  ];
}
