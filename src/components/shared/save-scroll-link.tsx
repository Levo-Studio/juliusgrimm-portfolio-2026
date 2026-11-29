"use client";

import Link from "next/link";
import { useState } from "react";
import { saveScrollPositionBeforeCaseStudy } from "@/components/sections/scroll-to-hash";

type SaveScrollLinkProps = React.ComponentProps<typeof Link>;

export const SaveScrollLink = ({ children, ...props }: SaveScrollLinkProps): React.JSX.Element => {
  const [userShowedIntent, setUserShowedIntent] = useState(false);
  const prefetchOnIntent = (): void => setUserShowedIntent(true);

  return (
    <Link
      {...props}
      prefetch={userShowedIntent ? null : false}
      onMouseEnter={prefetchOnIntent}
      onFocus={prefetchOnIntent}
      onTouchStart={prefetchOnIntent}
      onClick={saveScrollPositionBeforeCaseStudy}
    >
      {children}
    </Link>
  );
};
