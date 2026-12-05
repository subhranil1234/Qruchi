"use client";

import { useState } from "react";
import Image from "next/image";
import { QRUCHI_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";

interface DishImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export function DishImage({
  src,
  alt,
  fallbackSrc = QRUCHI_BRAND.fallbackFoodImage,
  sizes = "(max-width: 768px) 120px, 200px",
  priority = false,
  className,
  fill = true,
  width,
  height,
}: DishImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
  };

  if (fill) {
    return (
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onError={handleError}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={width ?? 400}
      height={height ?? 400}
      sizes={sizes}
      priority={priority}
      onError={handleError}
      className={cn("object-cover", className)}
    />
  );
}
