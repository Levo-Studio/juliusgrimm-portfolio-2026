type ArticleHeaderProps = {
  label: string;
  meta: React.ReactNode;
  title: string;
  subtitle: string;
};

export const ARTICLE_COLUMNS_CLASS = "lg:grid-cols-[136px_minmax(0,min(1380px,60vw))]";

export const ArticleHeader = ({ label, meta, title, subtitle }: ArticleHeaderProps): React.JSX.Element => (
  <div
    className={`grid grid-cols-1 gap-x-10 gap-y-4 px-[22px] pt-10 pb-8 md:px-14 md:pt-16 md:pb-12 ${ARTICLE_COLUMNS_CLASS}`}
  >
    <p className="m-0 flex h-[18px] items-center font-mono text-[12px] font-medium uppercase leading-none tracking-[0.14em] text-fg-muted">
      {label}
    </p>
    <div>
      <div className="mb-4 flex h-[18px] items-center gap-[9px] md:mb-[22px] md:gap-2.5">{meta}</div>
      <h1 className="m-0 mb-2.5 text-[30px] font-light leading-[1.16] tracking-[-0.022em] md:mb-3 md:text-[42px] md:leading-[1.14] md:tracking-[-0.024em]">
        {title}
      </h1>
      <p className="m-0 text-[16px] leading-[1.55] text-fg-muted md:text-[17px] md:leading-[1.6]">{subtitle}</p>
    </div>
  </div>
);
