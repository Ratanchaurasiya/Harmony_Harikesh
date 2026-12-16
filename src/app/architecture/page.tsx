import { redirect } from 'next/navigation';

/**
 * Compatibility route: Architecture content has been unified into the homepage's
 * Architectural Vision, Towers, and Suspended Skywalk chapters.
 */
export default function ArchitectureRedirectPage() {
  redirect('/#architectural-vision');
}
