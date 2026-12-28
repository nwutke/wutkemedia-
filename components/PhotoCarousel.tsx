"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { CoverImage } from "@/components/CoverImage";

export type CarouselPhoto = {
  src: string;
  alt: string;
  caption: string;
};

type PhotoCarouselProps = {
  photos: readonly CarouselPhoto[];
  label: string;
  autoPlay?: boolean;
  sizes: string;
};

export function PhotoCarousel({
  photos,
  label,
  autoPlay = false,
  sizes,
}: PhotoCarouselProps) {
  const labelId = useId();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    if (!autoPlay || paused || photos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % photos.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, photos.length]);

  function go(next: number) {
    const total = photos.length;
    setIndex(((next % total) + total) % total);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    startX.current = event.clientX;
    setPaused(true);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (startX.current == null) return;
    const delta = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
    setPaused(false);
  }

  const photo = photos[index];

  return (
    <div
      className="photo-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <p id={labelId} className="sr-only">
        {label}
      </p>
      <div
        className="photo-carousel-stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          startX.current = null;
          setPaused(false);
        }}
      >
        {photos.map((item, itemIndex) => (
          <figure
            key={item.src}
            className={itemIndex === index ? "photo-carousel-slide is-active" : "photo-carousel-slide"}
            aria-hidden={itemIndex !== index}
          >
            <CoverImage
              src={item.src}
              alt={itemIndex === index ? item.alt : ""}
              sizes={sizes}
              priority={itemIndex === 0}
            />
          </figure>
        ))}
        <button
          className="photo-carousel-nav is-prev"
          type="button"
          aria-label="Previous photograph"
          onClick={() => go(index - 1)}
        >
          ‹
        </button>
        <button
          className="photo-carousel-nav is-next"
          type="button"
          aria-label="Next photograph"
          onClick={() => go(index + 1)}
        >
          ›
        </button>
      </div>
      <div className="photo-carousel-meta">
        <p>{photo.caption}</p>
        <div className="photo-carousel-dots" role="tablist" aria-label={`${label} photographs`}>
          {photos.map((item, itemIndex) => (
            <button
              key={item.src}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={`Show ${item.caption}`}
              className={itemIndex === index ? "is-active" : undefined}
              onClick={() => go(itemIndex)}
            />
          ))}
        </div>
        <p className="photo-carousel-count">
          {index + 1} / {photos.length}
        </p>
      </div>
    </div>
  );
}
