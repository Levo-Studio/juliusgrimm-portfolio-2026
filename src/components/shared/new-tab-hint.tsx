const HINT = " (opens in a new tab)";

export const newTabHintText = (): string => HINT;

export const NewTabHint = (): React.JSX.Element => <span className="sr-only">{HINT}</span>;
