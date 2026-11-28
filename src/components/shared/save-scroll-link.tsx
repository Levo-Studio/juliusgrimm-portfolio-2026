"use client";

import Link from "next/link";
import { saveScrollPositionBeforeCaseStudy } from "@/components/sections/scroll-to-hash";

type SaveScrollLinkProps = React.ComponentProps<typeof Link>;

export const SaveScrollLink = ({ children, ...props }: SaveScrollLinkProps): React.JSX.Element => (
  <Link {...props} onClick={saveScrollPositionBeforeCaseStudy}>
    {children}
  </Link>
);
