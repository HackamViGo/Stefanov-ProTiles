/**
 * @file UI-LOGIC-DATA.md — contacts page layout.
 */

import type { ReactElement } from "react";
import type { ContactsPageViewModel } from "../../contracts/marketingPages";
import { ContactsPageLayout } from "../organisms/contacts/ContactsPageLayout";
import { InquiryForm } from "../organisms/contacts/InquiryForm";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the contacts hero with channels and the inquiry form.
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
          <InquiryForm
            serviceCategories={props.serviceCategories}
            labels={props.form}
          />
        }
      />
    </>
  );
}
