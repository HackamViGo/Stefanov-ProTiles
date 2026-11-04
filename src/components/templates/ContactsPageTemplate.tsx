/**
 * @file UI-LOGIC-DATA.md — contacts page layout.
 */

import type { ReactElement } from "react";
import { ContactsPageBody } from "../organisms/shared/ContactsPageBody";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the contacts hero and inquiry section.
 *
 * @param props - Hero, channels, and form copy from Logic.
 * @returns The contacts page template.
 */
export function ContactsPageTemplate(
  props: {
    hero: { eyebrow: string; title: string; lead: string };
  } & Parameters<typeof ContactsPageBody>[0],
): ReactElement {
  const { hero, ...body } = props;
  return (
    <>
      <PageHero eyebrow={hero.eyebrow} title={hero.title}>
        {hero.lead}
      </PageHero>
      <ContactsPageBody {...body} />
    </>
  );
}
