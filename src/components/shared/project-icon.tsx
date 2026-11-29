"use client";

import { useState } from "react";

type ProjectIconProps = {
  faviconUrl: string | null;
  title: string;
  size: number;
};

const FALLBACK_LETTER_SCALE = 0.6;

export const ProjectIcon = ({ faviconUrl, title, size }: ProjectIconProps): React.JSX.Element => {
  const [faviconFailedToLoad, setFaviconFailedToLoad] = useState(false);

  if (!faviconUrl || faviconFailedToLoad) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size, fontSize: size * FALLBACK_LETTER_SCALE }}
        className="grid shrink-0 place-items-center rounded-full bg-accent font-mono leading-none font-medium text-accent-fg"
      >
        {title.trim().charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={faviconUrl}
      alt=""
      aria-hidden
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFaviconFailedToLoad(true)}
      className="shrink-0 rounded-[4px] object-contain"
    />
  );
};
