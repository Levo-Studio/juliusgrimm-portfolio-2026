type JsonLdProps = {
  data: Record<string, unknown>;
};

const SCRIPT_BREAKOUT_CHARACTERS = /[<>&\u2028\u2029]/g;

const SCRIPT_BREAKOUT_CHARACTER_ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029"
};

export const serializeJsonLdForInlineScript = (data: Record<string, unknown>): string =>
  JSON.stringify(data).replace(SCRIPT_BREAKOUT_CHARACTERS, (char) => SCRIPT_BREAKOUT_CHARACTER_ESCAPES[char]);

export const JsonLd = ({ data }: JsonLdProps): React.JSX.Element => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLdForInlineScript(data) }} />
);
