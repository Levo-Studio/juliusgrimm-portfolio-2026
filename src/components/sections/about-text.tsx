import { Fragment } from "react";

type AboutTextProps = { children: string };

type AboutWord = { display: string; highlighted: boolean };

const HAND_PICKED_HIGHLIGHT_MARKER = "*";

const splitHandPickedHighlights = (text: string): AboutWord[] => {
  let insideHighlightedPhrase = false;
  const words: AboutWord[] = [];
  for (const word of text.split(" ")) {
    let display = word;
    let highlighted = insideHighlightedPhrase;

    if (!insideHighlightedPhrase && display.startsWith(HAND_PICKED_HIGHLIGHT_MARKER)) {
      display = display.slice(1);
      highlighted = true;
      insideHighlightedPhrase = true;
    }
    if (insideHighlightedPhrase && display.endsWith(HAND_PICKED_HIGHLIGHT_MARKER)) {
      display = display.slice(0, -1);
      insideHighlightedPhrase = false;
    }

    words.push({ display, highlighted });
  }
  return words;
};

export const AboutText = ({ children }: AboutTextProps): React.JSX.Element => {
  const words = splitHandPickedHighlights(children);

  return (
    <p className="m-0 mt-3 max-w-[760px] text-lead text-fg-body text-pretty">
      {words.map(({ display, highlighted }, index) => (
        <Fragment key={`${display}-${index}`}>
          {index > 0 ? " " : null}
          {highlighted ? <span className="text-accent">{display}</span> : display}
        </Fragment>
      ))}
    </p>
  );
};
