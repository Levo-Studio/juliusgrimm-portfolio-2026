const HINTS = {
  en: "(opens in a new tab)",
  de: "(öffnet in einem neuen Tab)"
};

type NewTabHintProps = { locale?: keyof typeof HINTS };

export const newTabHintText = (locale: keyof typeof HINTS = "en"): string => ` ${HINTS[locale]}`;

export const NewTabHint = ({ locale = "en" }: NewTabHintProps): React.JSX.Element => (
  <span className="sr-only">{newTabHintText(locale)}</span>
);
