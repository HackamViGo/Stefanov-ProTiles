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
  detailsToggleBg: "Вижте детайлите ({count})",
  mobileDetailsToggleBg: "Вижте детайлите",
  changeLabelBg: "Промени калкулацията",
  serviceHintBg: "Избрано от калкулатора",
  quickEstimateLabelBg: "Направете бърза калкулация",
  steps: [
    { id: "calculator", labelBg: "Калкулатор" },
    { id: "details", labelBg: "Вашите данни" },
    { id: "sent", labelBg: "Изпратено" },
  ],
} as const;

/** submitUnavailableBg from content/contacts/contacts.json (K3-2). */
export const submitUnavailableBgFixture =
  "Приемът на запитвания онлайн все още не е активиран. Моля, обадете се по телефона.";

/** Full contacts.json root for parseContactsJson unit tests. */
export const contactsJsonFixture = {
  details: {
    callButtonLabel: "Обадете се",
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
    submitLabel: "Изпратете запитване",
    servicePlaceholder: "—",
    submitUnavailableBg: submitUnavailableBgFixture,
    requiredError: "Попълнете задължителните полета.",
    consentError: "Моля, потвърдете съгласието за обработка на данни.",
  },
  handoffAsk: {
    titleBg: "Да покажем ли запазената калкулация?",
    bodyBg: "Желаете ли да довършите калкулацията, която направихте по-рано?",
    showLabelBg: "Покажете я",
    skipLabelBg: "Без нея",
    noteBg:
      "За Ваше удобство запазваме последната Ви калкулация за срок от 30 дни. Тя се съхранява единствено във Вашия браузър, а не на наши сървъри. Информацията достига до нас само ако изпратите запитване по имейл или ни се обадите по телефона.",
  },
  mailDialog: {
    titleBg: "Да отворим пощата Ви?",
    bodyBg:
      "Ще отворим пощата Ви само за да попълним автоматично цялото съобщение, така че да е готово за изпращане с едно натискане. Нищо не се изпраща без Вашето натискане.",
    confirmLabelBg: "Отворете пощата",
    cancelLabelBg: "Отказ",
    strongNoteBg:
      "Сайтът не съхранява имейл адреси и не възнамерява да го прави.",
    subjectBg: "Запитване от сайта",
  },
  handoff: contactsHandoffFixture,
};
