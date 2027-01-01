"use client";

import { useState } from "react";
import { Photo } from "@/components/ui/Photo";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [at, setAt] = useState(0);
  const shown = images[at] ?? images[0] ?? "";
  return (
    <div className="flex min-w-0 flex-col gap-2.5 lg:gap-3.5">
      <div className="bg-photo lg:rounded-card relative aspect-square overflow-hidden max-lg:-mx-3 max-lg:md:-mx-6">
        <Photo
          key={shown}
          src={shown}
          alt={at ? `${name}, ảnh ${at + 1}` : name}
          sizes="(min-width: 1024px) 640px, 100vw"
          eager={at === 0}
        />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2.5 overflow-x-auto p-1">
          {images.map((src, i) => (
            <li key={src} className="flex-none">
              <button
                type="button"
                aria-label={`Xem ảnh ${i + 1}`}
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                className={`bg-photo rounded-card relative block size-[60px] overflow-hidden border-2 lg:size-[88px] ${i === at ? "border-green" : "border-transparent"}`}
              >
                <Photo src={src} alt="" sizes="88px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
