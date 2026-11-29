import Image from "next/image";
import Link from "next/link";

type SiteHeaderProps = { home?: boolean; className?: string };

const NAME = "Julius Grimm";

export const SiteHeader = ({ home = false, className = "pb-10" }: SiteHeaderProps): React.JSX.Element => (
  <header className={`section pt-24 md:pt-32 ${className}`}>
    <div aria-hidden className="section-spacer" />
    <div className="section-body flex items-center gap-3.5">
      <Image src="/jg_logo.png" alt="" width={40} height={40} preload className="size-10 flex-none rounded-full border border-line" />
      <div className="leading-[22px]">
        {home ? (
          <h1 className="text-base leading-[22px] font-normal">{NAME}</h1>
        ) : (
          <Link href="/" className="hit block">
            {NAME}
          </Link>
        )}
        <p className="text-muted">Privacy advocate</p>
      </div>
    </div>
  </header>
);
