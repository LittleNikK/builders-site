"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { EventPhoto } from "./EventPhoto";

/** Full-screen photo viewer: arrows / swipe to move, Esc or backdrop to close. */
export function Lightbox({
  photos,
  index,
  title,
  onIndex,
  onClose,
}: {
  photos: string[];
  index: number;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onClose, onIndex]);

  return createPortal(
    <div
      className="evx-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photos`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null || Math.abs(end - start) < 40) return;
        go(end < start ? 1 : -1);
      }}
    >
      <div className="evx-lightbox-top">
        <span>
          {index + 1} / {n}
        </span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos">
          ✕
        </button>
      </div>
      <div className="evx-lightbox-stage">
        <EventPhoto
          key={photos[index]}
          src={photos[index] ?? null}
          alt={`${title}, photo ${index + 1} of ${n}`}
          sizes="100vw"
          eager
        />
      </div>
      {n > 1 && (
        <>
          <button type="button" className="evx-lightbox-nav is-prev" onClick={() => go(-1)} aria-label="Previous photo">
            ‹
          </button>
          <button type="button" className="evx-lightbox-nav is-next" onClick={() => go(1)} aria-label="Next photo">
            ›
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
