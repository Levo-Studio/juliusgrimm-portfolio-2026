export const MAIN_CONTENT_ID = "main-content";

export const SkipLink = (): React.JSX.Element => (
  <a
    href={`#${MAIN_CONTENT_ID}`}
    className="fixed top-3 left-[22px] z-50 -translate-y-[200%] rounded-[5px] border border-line-strong bg-bg px-3 py-2 text-[12px] text-fg focus:translate-y-0 md:left-14"
  >
    Skip to content
  </a>
);
