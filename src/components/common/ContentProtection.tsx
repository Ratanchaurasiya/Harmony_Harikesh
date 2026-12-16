'use client';

import { useEffect } from 'react';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

function hardenMediaElement(node: Element) {
  if (node instanceof HTMLImageElement) {
    if (node.getAttribute('draggable') !== 'false') {
      node.setAttribute('draggable', 'false');
    }
    return;
  }

  if (node instanceof HTMLVideoElement) {
    if (node.getAttribute('draggable') !== 'false') {
      node.setAttribute('draggable', 'false');
    }
    const existing = node.getAttribute('controlslist') ?? '';
    if (!existing.includes('nodownload')) {
      const next = existing ? `${existing} nodownload` : 'nodownload';
      node.setAttribute('controlslist', next);
    }
    if (!node.hasAttribute('disablepictureinpicture')) {
      node.setAttribute('disablepictureinpicture', '');
    }
  }
}

function hardenSubtree(root: ParentNode) {
  if (root instanceof Element) {
    hardenMediaElement(root);
  }
  root.querySelectorAll('img, video').forEach((el) => hardenMediaElement(el));
}

/**
 * Centralized website-wide content & media copy protection.
 * Mounted once in RootLayout so it automatically covers all pages,
 * modals, gallery items, campaign videos, and dynamically rendered content
 * without interfering with navigation, buttons, forms, video controls, or scrolling.
 */
export default function ContentProtection() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      if (
        e.target instanceof HTMLImageElement ||
        e.target instanceof HTMLVideoElement ||
        !isEditableElement(e.target)
      ) {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const hasPrimaryModifier = e.ctrlKey || e.metaKey;
      if (!hasPrimaryModifier) return;

      const key = e.key.toLowerCase();
      const editable = isEditableElement(e.target);

      // Always block page-saving and source-viewing shortcuts
      if (key === 's' || key === 'u' || key === 'p') {
        e.preventDefault();
        return;
      }

      // Block copy/cut/select-all shortcuts outside form inputs
      if (!editable && (key === 'c' || key === 'x' || key === 'a')) {
        e.preventDefault();
      }
    };

    // Harden existing media elements and observe dynamically mounted content
    hardenSubtree(document);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof Element) {
            hardenSubtree(node);
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('selectstart', handleSelectStart, true);
    document.addEventListener('copy', handleCopyOrCut, true);
    document.addEventListener('cut', handleCopyOrCut, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      observer.disconnect();
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('selectstart', handleSelectStart, true);
      document.removeEventListener('copy', handleCopyOrCut, true);
      document.removeEventListener('cut', handleCopyOrCut, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  return null;
}
