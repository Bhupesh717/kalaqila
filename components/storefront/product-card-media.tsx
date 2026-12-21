"use client";

import Link from "next/link";
import { useState } from "react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";

type ProductCardMediaProps = {
  href: string;
  name: string;
  primaryImage: string;
  hoverImage: string | null;
};

export function ProductCardMedia({
  href,
  name,
  primaryImage,
  hoverImage,
}: ProductCardMediaProps) {
  // Defer mounting the back-face flip image until pointer hover/focus so initial load downloads only 1 image per card.
  const [backMounted, setBackMounted] = useState(false);

  const enableBackFace = () => {
    if (hoverImage && !backMounted) {
      setBackMounted(true);
    }
  };

  return (
    <Link
      href={href}
      aria-label={`View ${name}`}
      onPointerEnter={enableBackFace}
      onFocus={enableBackFace}
      className={`relative block size-full ${
        hoverImage ? "[perspective:1200px]" : ""
      }`}
    >
      {hoverImage ? (
        <div className="relative size-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateY(180deg)] motion-reduce:transition-none">
          <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
            <BlogCoverImage
              src={primaryImage}
              alt={name}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
            />
          </div>
          {backMounted && (
            <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <BlogCoverImage
                src={hoverImage}
                alt={`${name} alternate view`}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      ) : (
        <BlogCoverImage
          src={primaryImage}
          alt={name}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-[1.035]"
        />
      )}
    </Link>
  );
}
