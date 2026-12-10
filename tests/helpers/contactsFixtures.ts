/**
 * @file minimal contacts.json shapes for parser and loader tests.
 */

/** Hand-off block matching content/contacts/contacts.json (copy-only in step 3). */
const contactsHandoffFixture = {
  hero: {
    eyebrow: "Почти готово",
    title: "Изпратете калкулацията си",
    lead: "Ще ви потърсим възможно най-скоро, за да уточним удобен ден и час за безплатен оглед.",
  },
  badgeBg: "Калкулацията е прикачена",
  totalLabelBg: "Ориентировъчна цена",
  detailsToggleBg: "Виж детайлите ({count})",
  mobileDetailsToggleBg: "Виж детайлите",
  changeLabelBg: "Промени калкулацията",
  serviceHintBg: "Избрано от калкулатора",
  quickEstimateLabelBg: "Направи бърза калкулация",
  steps: [
    { id: "calculator", labelBg: "Калкулатор" },
    { id: "details", labelBg: "Вашите данни" },
    { id: "sent", labelBg: "Изпратено" },
  ],
} as const;

/** submitUnavailableBg from content/contacts/contacts.json (K3-2). */
export const submitUnavailableBgFixture =
  "Приемът на запитвания онлайн все още не е активиран. Обадете се или пишете на посочения имейл.";

/** Full contacts.json root for parseContactsJson unit tests. */
export const contactsJsonFixture = {
  details: {
    title: "Директен контакт",
    emailLabel: "Имейл",
    callButtonLabel: "Обадете се",
    mailButtonLabel: "Пишете ни",
  },
  serviceCategories: [
    { value: "bathroom", label: "Баня" },
    { value: "other", label: "Друго / не съм сигурен" },
  ],
  form: {
    nameLabel: "Име",
    phoneLabel: "Телефон",
    emailLabel: "Имейл",
    serviceLabel: "Вид работа",
    locationLabel: "Локация (град / квартал)",
    messageLabel: "Описание на обекта (по желание)",
    consentLabel:
      "Съгласен/на съм личните ми данни да се използват само за отговор на запитването.",
    submitLabel: "Изпрати запитване",
    servicePlaceholder: "—",
    submitUnavailableBg: submitUnavailableBgFixture,
    requiredError: "Попълнете задължителните полета.",
    consentError: "Моля, потвърдете съгласието за обработка на данни.",
  },
  handoff: contactsHandoffFixture,
};
