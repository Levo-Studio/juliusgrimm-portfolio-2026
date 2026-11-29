"use client";

import { useState } from "react";

type ProjectIconProps = {
  faviconUrl: string | null;
  title: string;
};

export const ProjectIcon = ({ faviconUrl, title }: ProjectIconProps): React.JSX.Element => {
  const [faviconFailedToLoad, setFaviconFailedToLoad] = useState(false);

  if (!faviconUrl || faviconFailedToLoad) {
    const fallbackInitial = title.trim().charAt(0).toUpperCase();
    return (
      <span
        aria-hidden
        className="grid size-[18px] text-[12px] leading-none shrink-0 place-items-center rounded-full bg-accent font-mono font-medium text-accent-fg"
      >
        {fallbackInitial}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={faviconUrl}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      onError={() => setFaviconFailedToLoad(true)}
      className="size-[18px] shrink-0 rounded-[4px] object-contain"
    />
  );
};
