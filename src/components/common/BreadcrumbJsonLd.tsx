import { SITE_URL } from '@/lib/constants';

interface BreadcrumbJsonLdProps {
  name: string;
  path: string;
}

/**
 * Emits valid Schema.org BreadcrumbList JSON-LD for inner pages.
 */
export default function BreadcrumbJsonLd({ name, path }: BreadcrumbJsonLdProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
