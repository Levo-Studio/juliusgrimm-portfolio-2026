import { Homepage } from "@/components/sections/homepage";
import { JsonLd } from "@/components/shared/json-ld";

export const dynamic = "force-dynamic";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Julius Grimm",
  url: "https://juliusgrimm.dev",
  image: "https://juliusgrimm.dev/jg_badge.png",
  jobTitle: "Full-stack Engineer",
  description:
    "Founder of Levo Studio. Builds privacy-first software in TypeScript, Swift and Rust, hosted in Europe.",
  email: "mailto:me@juliusgrimm.dev",
  worksFor: {
    "@type": "Organization",
    name: "Levo Studio",
    url: "https://levo-studio.com"
  },
  sameAs: [
    "https://github.com/justthatrandomcoder",
    "https://linkedin.com/in/julius-gr/"
  ]
};

export default function Page(): React.JSX.Element {
  return (
    <>
      <JsonLd data={personSchema} />
      <Homepage />
    </>
  );
}
