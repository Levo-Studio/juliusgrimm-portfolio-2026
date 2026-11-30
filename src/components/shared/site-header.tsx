import Image from "next/image";
import Link from "next/link";
import { LOGO_SRC } from "@/lib/logo";

type SiteHeaderProps = { home?: boolean; className?: string };

const NAME = "Julius Grimm";

const Brand = ({ home }: { home: boolean }): React.JSX.Element => (
  <>
    <Image src={LOGO_SRC} alt="" width={40} height={40} unoptimized className="size-10 flex-none rounded-full border border-line" />
    <span className="leading-[22px]">
      {home ? (
        <h1 className="text-base leading-[22px] font-normal">{NAME}</h1>
      ) : (
        <span className="brand-name block">{NAME}</span>
      )}
      <span className="block text-muted">Privacy advocate</span>
    </span>
  </>
);

export const SiteHeader = ({ home = false, className = "pb-10" }: SiteHeaderProps): React.JSX.Element => (
  <header className={`section pt-24 md:pt-32 ${className}`}>
    <div aria-hidden className="section-spacer" />
    <div className="section-body">
      {home ? (
        <div className="flex items-center gap-3.5">
          <Brand home />
        </div>
      ) : (
        <Link href="/" className="brand-link flex w-fit items-center gap-3.5 hover:no-underline">
          <Brand home={false} />
        </Link>
      )}
    </div>
  </header>
);
