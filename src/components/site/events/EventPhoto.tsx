"use client";

import Image from "next/image";
import { useState } from "react";

export function EventPhoto({
  src,
  alt,
  sizes,
  eager,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <span className="evx-photo-missing" aria-hidden="true" />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
