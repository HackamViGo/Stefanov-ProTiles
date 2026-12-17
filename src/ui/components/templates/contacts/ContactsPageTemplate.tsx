/**
 * @file contacts page layout with calculator hand-off read path (K4).
 */
"use client";

import type { ReactElement } from "react";
import type { ContactsPageViewModel } from "@/contracts/contacts/contactsPage";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildHandoffSummaryBoardProps } from "@/contracts/handoff/handoffSummaryBoard";
import { useContactsHandoffView } from "@/ui/hooks/contacts/useContactsHandoffView";
import { SummaryBoard } from "../../organisms/calculator/SummaryBoard";
import { ContactsHandoffAsk } from "../../organisms/contacts/ContactsHandoffAsk";
import { ContactsPageLayout } from "../../organisms/contacts/ContactsPageLayout";
import { ContactForm } from "../../organisms/contacts/ContactForm";
import { JsonLdScript } from "../../atoms/JsonLdScript";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges the contacts hero with the contact form.
 *
 * @param props - Contacts page view model from Logic, plus the JSON-LD data.
 */
export function ContactsPageTemplate(
  props: ContactsPageViewModel & { jsonLd: Record<string, unknown> },
): ReactElement {
  const handoff = useContactsHandoffView(props.handoffCopy);
  const hero = handoff.hero ?? props.hero;
  const handoffBoard =
    handoff.embeddedBoard === undefined ? undefined : (
      <SummaryBoard
        {...buildHandoffSummaryBoardProps({
          payload: handoff.embeddedBoard.payload,
          totalLabelBg: handoff.embeddedBoard.totalLabelBg,
          ...(handoff.embeddedBoard.mobileCollapse !== undefined
            ? { mobileCollapse: handoff.embeddedBoard.mobileCollapse }
            : {}),
        })}
      />
    );

  const form = (
    <ContactForm
      serviceCategories={props.serviceCategories}
      labels={props.form}
      callChannel={
        props.channels.phone !== null
          ? {
              phone: props.channels.phone,
              label: props.channels.callButtonLabel,
            }
          : null
      }
      {...(handoff.prefill !== undefined
        ? { handoffPrefill: handoff.prefill }
        : {})}
      {...(handoff.prefill !== undefined
        ? { serviceHintBg: props.handoffCopy.serviceHintBg }
        : {})}
      mail={{ email: props.channels.email, copy: props.mailDialog }}
      quickEstimate={{
        href: SITE_PATHS.calculator,
        label: props.quickEstimateLabelBg,
      }}
    />
  );

  return (
    <>
      <JsonLdScript data={props.jsonLd} />
      <PageHero eyebrow={hero.eyebrow} title={hero.title}>
        {hero.lead}
      </PageHero>
      <ContactsPageLayout
        form={form}
        {...(handoffBoard !== undefined ? { handoffBoard } : {})}
        {...(handoff.handoffHydration !== undefined
          ? { handoffHydration: handoff.handoffHydration }
          : {})}
      />
      <ContactsHandoffAsk
        open={handoff.state === "ask"}
        copy={props.handoffAsk}
        onShow={handoff.showSaved}
        onSkip={handoff.skipSaved}
      />
    </>
  );
}
