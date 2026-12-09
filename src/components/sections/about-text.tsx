import { IconLink } from "@/components/shared/icon-link";
import { TextLink } from "@/components/shared/text-link";
import { contactEmail, contactEmailHref } from "@/lib/contact";
import { GITHUB_PROFILE, LINKEDIN_PROFILE, PROFILE_LINKS } from "@/lib/profile-links";

export const Intro = (): React.JSX.Element => (
  <>
    <p className="max-w-145">
      I care about who can see your data, where it lives and who gets to decide, and I&apos;d rather build the alternative than complain about it.
    </p>
    <p className="mt-3.5 max-w-145 text-soft">
      So that&apos;s what I do: I start companies and shape their products end to end, from the problem and the architecture to what we deliberately leave out.
    </p>
    <p className="mt-3.5 max-w-145 text-muted">
      I love finding tools that respect their users, and I&apos;m always down to talk about them, whether you&apos;re switching your email or rethinking a whole stack.
    </p>
    <nav aria-label="Elsewhere" className="mt-5 -ml-[9px] flex gap-1">
      {PROFILE_LINKS.map((link) => (
        <IconLink key={link.label} href={link.href} label={link.label} icon={link.icon} />
      ))}
    </nav>
  </>
);

export const ContactText = (): React.JSX.Element => (
  <p className="max-w-145">
    Email <TextLink href={contactEmailHref}>{contactEmail}</TextLink>, or find me on{" "}
    <TextLink href={GITHUB_PROFILE.href}>GitHub</TextLink> and <TextLink href={LINKEDIN_PROFILE.href}>LinkedIn</TextLink>. Client work runs
    through <TextLink href="https://levo-studio.com">Levo Studio</TextLink>.
  </p>
);
