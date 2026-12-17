import Image from 'next/image';
import { MEDIA, SITE } from '@/lib/constants';

interface DeveloperLogoProps {
  className?: string;
  preload?: boolean;
  decorative?: boolean;
}

/**
 * Official Advaitya Projects™ developer wordmark.
 * Source artwork is dark charcoal on transparent; inverted to crisp white
 * for dark navy (#101820) surfaces across the site.
 */
export default function DeveloperLogo({
  className = 'h-5 w-auto',
  preload = false,
  decorative = false,
}: DeveloperLogoProps) {
  return (
    <Image
      src={MEDIA.developerLogo}
      alt={decorative ? '' : SITE.developer}
      width={2000}
      height={324}
      preload={preload}
      className={`object-contain brightness-0 invert select-none ${className}`}
    />
  );
}
