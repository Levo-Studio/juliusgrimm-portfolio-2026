const applyStoredThemeBeforeFirstPaint = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}`;
const hideRevealSectionsOnlyWhenJavaScriptRuns = `document.documentElement.classList.add("reveal-ready")`;
const prePaintScript = `(function(){${applyStoredThemeBeforeFirstPaint}${hideRevealSectionsOnlyWhenJavaScriptRuns}})()`;

type PrePaintScriptProps = { cspNonce: string | undefined };

export const PrePaintScript = ({ cspNonce }: PrePaintScriptProps): React.JSX.Element => (
  <script nonce={cspNonce} dangerouslySetInnerHTML={{ __html: prePaintScript }} />
);
