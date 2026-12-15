/**
 * @file contacts page layout with calculator hand-off read path (K4).
 */
"use client";

import type { ReactElement } from "react";
import type { ContactsPageViewModel } from "@/contracts/contacts/contactsPage";
import { buildHandoffSummaryBoardProps } from "@/contracts/handoff/handoffSummaryBoard";
import { useContactsHandoffView } from "@/ui/hooks/contacts/useContactsHandoffView";
import { SummaryBoard } from "../../organisms/calculator/SummaryBoard";
import { ContactsHandoffAsk } from "../../organisms/contacts/ContactsHandoffAsk";
import { ContactsPageLayout } from "../../organisms/contacts/ContactsPageLayout";
import { ContactForm } from "../../organisms/contacts/ContactForm";
import { PageHero } from "../../organisms/shared/PageHero";
import { Button } from "../../atoms/Button";

/**
 * Arranges the contacts hero with the contact form.
 *
 * @param props - Contacts page view model from Logic.
 */
export function ContactsPageTemplate(
  props: ContactsPageViewModel,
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
    <>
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
      />
      <p className="contact-form__quick-estimate">
        <Button href="/calculator" variant="text">
          {props.quickEstimateLabelBg}
        </Button>
      </p>
    </>
  );

  return (
    <>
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
