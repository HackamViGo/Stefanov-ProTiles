/**
 * @file contacts page layout.
 */

import { Suspense, type ReactElement } from "react";
import type { ContactsPageViewModel } from "@/contracts/contacts/contactsPage";
import { ContactsPageLayout } from "../../organisms/contacts/ContactsPageLayout";
import { InquiryForm } from "../../organisms/contacts/InquiryForm";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges the contacts hero with channels and the inquiry form.
 *
 * @param props - Contacts page view model from Logic.
 */
export function ContactsPageTemplate(
  props: ContactsPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ContactsPageLayout
        channels={props.channels}
        form={
          <Suspense fallback={null}>
            <InquiryForm
              serviceCategories={props.serviceCategories}
              labels={props.form}
            />
          </Suspense>
        }
      />
    </>
  );
}
