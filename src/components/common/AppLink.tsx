import type { AnchorHTMLAttributes } from 'react';

export interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
}

const FILE_EXTENSION_RE = /\.[a-z0-9]{1,8}$/i;
const ALLOWED_EXTERNAL_PROTOCOL_RE = /^(?:https?|mailto|tel):/i;

/**
 * Normalizes internal routes for Next.js static export (`trailingSlash: true`)
 * while strictly allowlisting safe URI schemes (`http:`, `https:`, `mailto:`, `tel:`, `#`,
 * and single-leading-slash relative paths). Blocks `javascript:`, `data:`, `vbscript:`,
 * and protocol-relative (`//`) open redirects.
 */
export function normalizeStaticHref(href: string): string {
  const trimmed = typeof href === 'string' ? href.trim() : '';
  if (!trimmed) return '/';

  // Safe in-page anchor
  if (trimmed.startsWith('#')) {
    return trimmed;
  }

  // Block protocol-relative URLs (e.g. //evil.example)
  if (trimmed.startsWith('//')) {
    return '/';
  }

  // Explicitly allowlist safe external schemes; reject javascript:, data:, vbscript:, etc.
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return ALLOWED_EXTERNAL_PROTOCOL_RE.test(trimmed) ? trimmed : '/';
  }

  if (!trimmed.startsWith('/')) {
    return '/';
  }

  const hashIdx = trimmed.indexOf('#');
  const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const hashPart = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';

  const queryIdx = withoutHash.indexOf('?');
  const pathPart = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const queryPart = queryIdx >= 0 ? withoutHash.slice(queryIdx) : '';

  if (pathPart === '/' || pathPart.endsWith('/') || FILE_EXTENSION_RE.test(pathPart)) {
    return `${pathPart}${queryPart}${hashPart}`;
  }

  return `${pathPart}/${queryPart}${hashPart}`;
}

/**
 * Static-safe navigation anchor replacing `next/link` so static hosts never emit
 * 404 errors on `/__next.*.__PAGE__.txt?_rsc=...` prefetch requests.
 */
export default function AppLink({ href, children, ...rest }: AppLinkProps) {
  return (
    <a href={normalizeStaticHref(href)} {...rest}>
      {children}
    </a>
  );
}
