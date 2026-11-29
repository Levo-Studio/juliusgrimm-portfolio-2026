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
    <p className="m-0 max-w-[56ch] text-[15px] leading-[1.6] text-pretty md:text-[17px] md:leading-[1.62] lg:max-w-[63ch]">
      {words.map(({ display, highlighted }, index) => (
        <span key={`${display}-${index}`}>
          <span data-word className={highlighted ? "text-accent" : undefined}>
            {display}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
};
