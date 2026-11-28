const HINTS = {
  en: "(opens in a new tab)",
  de: "(öffnet in einem neuen Tab)"
};

type NewTabHintProps = { locale?: keyof typeof HINTS };

export const NewTabHint = ({ locale = "en" }: NewTabHintProps): React.JSX.Element => (
  <span className="sr-only">{` ${HINTS[locale]}`}</span>
);
