const ASCII_ROWS = [
  ".`,': ;.`,':].|-I]i}|-(I<vvvuvvu",
  ".`,': ;.`,':+i}`(+]i}|-(Ivuuvvvu",
  ".`,': ;.`,':;].|-1+]i}|-(vuvvuuv",
  ".`,': ;.`,':1+i}`{1+]i}|-uvvvuvv",
  ".`,': ;.`,':{;].|~{1+]i}|vvuuvvv",
  ".`,': ;.`,':~1+i}[~{1+]i}vvuvvuu",
  ".`,': ;.`,': {;].>[~{1+]iuuvvvuv",
  ".`,': ;.`,':[~1+il>[~{1+]uvvuuvv",
  ".`,': ;.`,':> {;])l>[~{1+vvvuvvu",
  ".`,': ;.`,'::[~1+_)l>[~{1vuuvvvu",
  ".`,': ;.`,':l> {;!_)l>[~{vuvvuuv",
  ".`,': ;.`,'):[~1<!_)l>[~uvvvuvv"
];

const MOBILE_ROW_COUNT = 6;
const MOBILE_COLUMN_COUNT = 25;
const MOBILE_ROWS_CROPPED_NOT_RESCALED = ASCII_ROWS.slice(0, MOBILE_ROW_COUNT).map((row) => row.slice(0, MOBILE_COLUMN_COUNT));

const FADE_INTO_BACKGROUND_MASK = "linear-gradient(200deg, #000, transparent 76%)";

export const DecorativeHeroCodeCloud = (): React.JSX.Element => (
  <>
    <pre
      aria-hidden
      className="pointer-events-none absolute -top-2 right-[38px] m-0 hidden select-none font-mono text-[10px] font-normal leading-[1.15] text-accent opacity-[0.13] md:block"
      style={{ maskImage: FADE_INTO_BACKGROUND_MASK, WebkitMaskImage: FADE_INTO_BACKGROUND_MASK }}
    >
      {ASCII_ROWS.join("\n")}
    </pre>
    <pre
      aria-hidden
      className="pointer-events-none absolute top-0 -right-[10px] m-0 select-none font-mono text-[8px] font-normal leading-[1.15] text-accent opacity-[0.12] md:hidden"
      style={{ maskImage: FADE_INTO_BACKGROUND_MASK, WebkitMaskImage: FADE_INTO_BACKGROUND_MASK }}
    >
      {MOBILE_ROWS_CROPPED_NOT_RESCALED.join("\n")}
    </pre>
  </>
);
