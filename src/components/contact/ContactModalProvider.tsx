'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import ContactModal, { type ContactModalRequest } from '@/components/contact/ContactModal';

interface ContactModalContextValue {
  openContactModal: (req: ContactModalRequest) => void;
  closeContactModal: () => void;
}

const ContactModalContext = createContext<ContactModalContextValue | null>(null);

export function ContactModalProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ContactModalRequest | null>(null);

  const openContactModal = useCallback((req: ContactModalRequest) => {
    setRequest(req);
  }, []);

  const closeContactModal = useCallback(() => {
    setRequest(null);
  }, []);

  return (
    <ContactModalContext.Provider value={{ openContactModal, closeContactModal }}>
      {children}
      <ContactModal request={request} onClose={closeContactModal} />
    </ContactModalContext.Provider>
  );
}

export function useContactModal(): ContactModalContextValue {
  const ctx = useContext(ContactModalContext);
  if (!ctx) {
    throw new Error('useContactModal must be used inside <ContactModalProvider>.');
  }
  return ctx;
}
