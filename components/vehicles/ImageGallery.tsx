"use client";

import Image from "next/image";
import { useState } from "react";

interface ImageGalleryProps {
  images: string[];
  primaryImage: string;
  title: string;
}

export default function ImageGallery({ images, primaryImage, title }: ImageGalleryProps) {
  const allImages = [primaryImage, ...images.filter((img) => img !== primaryImage)].filter(Boolean);
  const [selected, setSelected] = useState(0);

  if (allImages.length === 0) {
    return (
      <div className="aspect-video bg-surface rounded-lg flex items-center justify-center text-muted">
        <svg className="w-20 h-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video bg-surface rounded-lg overflow-hidden">
        <Image
          src={allImages[selected]}
          alt={`${title} - Image ${selected + 1}`}
          fill
          className="object-cover"
          priority
        />
        {allImages.length > 1 && (
          <>
            <button
              onClick={() => setSelected((s) => (s > 0 ? s - 1 : allImages.length - 1))}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/60 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-accent/40 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setSelected((s) => (s < allImages.length - 1 ? s + 1 : 0))}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/60 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-accent/40 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
        <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur rounded px-2 py-1 text-xs font-mono text-white">
          {selected + 1}/{allImages.length}
        </div>
      </div>

      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {allImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`relative w-20 h-14 rounded overflow-hidden flex-shrink-0 border-2 transition ${
                selected === i ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={img} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
