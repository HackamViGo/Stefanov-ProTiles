/**
 * @file contacts page layout.
 */

import type { ReactElement } from "react";
import type { ContactsPageViewModel } from "@/contracts/contacts/contactsPage";
import { ContactsPageLayout } from "../../organisms/contacts/ContactsPageLayout";
import { ContactDetails } from "../../organisms/contacts/ContactDetails";
import { ContactForm } from "../../organisms/contacts/ContactForm";
import { PageHero } from "../../organisms/shared/PageHero";
import { Button } from "../../atoms/Button";

/**
 * Arranges the contacts hero with channels and the contact form.
 *
 * @param props - Contacts page view model from Logic.
 */
export function ContactsPageTemplate(
  props: ContactsPageViewModel,
): ReactElement {
  const form = (
    <>
      <ContactForm
        serviceCategories={props.serviceCategories}
        labels={props.form}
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
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ContactsPageLayout
        channels={props.channels}
        form={form}
        details={<ContactDetails {...props.channels} />}
      />
    </>
  );
}
