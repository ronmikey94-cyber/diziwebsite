"use client";
import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Grid } from "lucide-react";
import type { ListingPhoto } from "@/types/listing";

interface Props {
  photos: ListingPhoto[];
  name: string;
}

export default function PhotoGallery({ photos, name }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const displayed = photos.slice(0, 5);

  function prev() {
    setLightbox((i) => (i === null ? 0 : (i - 1 + photos.length) % photos.length));
  }
  function next() {
    setLightbox((i) => (i === null ? 0 : (i + 1) % photos.length));
  }

  return (
    <>
      {/* Grid */}
      <div className="relative">
        <div className="grid grid-cols-4 grid-rows-2 gap-1.5 h-[480px] rounded-2xl overflow-hidden">
          {displayed.map((photo, i) => (
            <div
              key={i}
              className={`relative cursor-pointer overflow-hidden bg-gray-200 ${
                i === 0 ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
              }`}
              onClick={() => setLightbox(i)}
            >
              <img
                src={photo.url}
                alt={photo.caption || `${name} photo ${i + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>

        {photos.length > 5 && (
          <button
            onClick={() => setLightbox(0)}
            className="absolute bottom-4 right-4 flex items-center gap-2 bg-white border border-gray-900 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-gray-100 transition"
          >
            <Grid size={16} />
            Show all photos
          </button>
        )}
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center">
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition"
          >
            <X size={32} />
          </button>

          <span className="text-white/60 text-sm mb-4">
            {lightbox + 1} / {photos.length}
          </span>

          <div className="relative w-full max-w-5xl px-16 flex items-center justify-center">
            <button
              onClick={prev}
              className="absolute left-4 text-white hover:text-gray-300 transition"
            >
              <ChevronLeft size={40} />
            </button>

            <img
              src={photos[lightbox].url}
              alt={photos[lightbox].caption || name}
              className="max-h-[80vh] max-w-full object-contain rounded-lg"
            />

            <button
              onClick={next}
              className="absolute right-4 text-white hover:text-gray-300 transition"
            >
              <ChevronRight size={40} />
            </button>
          </div>

          {photos[lightbox].caption && (
            <p className="text-white/70 text-sm mt-4">{photos[lightbox].caption}</p>
          )}
        </div>
      )}
    </>
  );
}
