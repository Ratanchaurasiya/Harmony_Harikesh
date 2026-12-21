'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import EnquirySection from '@/components/EnquirySection';

function EnquirySectionWithParams() {
  const inquiry = useSearchParams().get('inquiry') ?? undefined;
  return <EnquirySection key={inquiry ?? 'default'} initialInquiryType={inquiry} />;
}

/** Reads `?inquiry=` on the client so the page can be statically exported. */
export default function EnquirySectionFromQuery() {
  return (
    <Suspense fallback={<EnquirySection />}>
      <EnquirySectionWithParams />
    </Suspense>
  );
}
