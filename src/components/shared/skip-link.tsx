export const MAIN_CONTENT_ID = "main-content";

export const SkipLink = (): React.JSX.Element => (
  <a
    href={`#${MAIN_CONTENT_ID}`}
    className="fixed top-3 left-6 z-50 -translate-y-[200%] rounded-[5px] border border-line bg-bg px-3 py-2 text-small text-fg focus:translate-y-0"
  >
    Skip to content
  </a>
);
