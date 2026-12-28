# arabic-forms

[![CI](https://github.com/mahmoudbadr00/arabic-forms/actions/workflows/ci.yml/badge.svg)](https://github.com/mahmoudbadr00/arabic-forms/actions/workflows/ci.yml)

Arabic-first forms for React. Phone masks for Egypt and the Gulf, national ID and IBAN validation, Umm al-Qura Hijri dates, and 16 ready-made forms that are right-to-left from the start.

[اقرأ بالعربية](./README.ar.md)

![The checkout form in Arabic](./docs/checkout.png)

## Why

Most form libraries treat Arabic as a translation. These problems remain:

- `\d` does not match `٠١٠٠١٢٣٤٥٦٧`, so a valid number typed on an Arabic keyboard is refused.
- A phone number or an IBAN inside right-to-left text gets visually reordered.
- Masked inputs throw the caret to the end when you edit the middle.
- Hijri dates come from an arithmetic formula that is a day off the official Saudi calendar.

This library handles all four.

## Install

```bash
npm install arabic-forms formik yup
```

React 18 or later. Formik and Yup are peer dependencies.

## Use a ready-made form

```tsx
import { ArabicFormsProvider, RegisterForm } from "arabic-forms";
import "arabic-forms/styles.css";

export default function Page() {
  return (
    <ArabicFormsProvider locale="ar" country="EG">
      <RegisterForm
        onSubmit={async (values) => {
          // values.phone is "+201001234567", however it was typed.
          const response = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          // Return the failure and each message lands under its field.
          if (!response.ok) return await response.json();
        }}
      />
    </ArabicFormsProvider>
  );
}
```

| Account | Orders | Verification | Messages |
| --- | --- | --- | --- |
| `LoginForm` | `AddressForm` | `BankAccountForm` | `ContactForm` |
| `RegisterForm` | `CheckoutForm` | `IdentityForm` | `SupportForm` |
| `ForgotPasswordForm` | | `BusinessForm` | `FeedbackForm` |
| `ResetPasswordForm` | | | `AppointmentForm` |
| `OtpForm` | | | `JobApplicationForm` |
| `ProfileForm` | | | |

Every form follows the provider's language and country. In Saudi Arabia, `BusinessForm` asks for a 10-digit commercial register and a 15-digit VAT number; in Egypt, for a 9-digit tax number.

### Props

| Prop | Purpose |
| --- | --- |
| `onSubmit(values, helpers)` | Return nothing on success, or `{ message, errors }` on failure |
| `initialValues` | Any subset of the form's values |
| `fields` | Changes to individual fields: label, hint, options, even the control |
| `country` | Overrides the provider for this form |
| `title`, `description`, `submitLabel` | Wording; `title={false}` hides the heading |
| `fieldErrorMap` | Backend key to field name, where they differ |
| `onFailure(message, failure)` | Receives what no field can show, usually for a toast |
| `resetOnSuccess` | Empties the form after a successful submit |

```tsx
<AppointmentForm
  onSubmit={book}
  fields={{
    service: {
      type: "select",
      options: [{ value: "dental", label: "الأسنان" }],
    },
  }}
/>
```

### How a failed submit is reported

- A message for a field goes under that field, and stays until its value changes.
- `full_name` finds `fullName`, and `files.0` finds `files`, without configuration.
- Everything else goes to `onFailure`. Without that prop, the form shows it.
- If `onSubmit` throws, the user sees a general message, never the error's own text.

## Use the fields

Inside Formik, a field binds by `name`. Outside it, pass `value` and `onChange`.

```tsx
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  createTranslator,
  HijriDateField,
  IbanField,
  ibanSchema,
  PhoneField,
  phoneSchema,
} from "arabic-forms";

const t = createTranslator("ar");
const schema = Yup.object({
  phone: phoneSchema(t, { country: "SA" }),
  iban: ibanSchema(t, { countries: ["SA"] }),
});

<Formik initialValues={{ phone: "", iban: "", start: "" }} validationSchema={schema} onSubmit={save}>
  <Form>
    <PhoneField name="phone" label="رقم الجوال" required />
    <IbanField name="iban" label="الآيبان" required />
    <HijriDateField name="start" label="تاريخ البدء" />
    <button>حفظ</button>
  </Form>
</Formik>;
```

| Field | Stores |
| --- | --- |
| `PhoneField` | E.164: `+201001234567` |
| `NationalIdField` | Digits only |
| `IbanField` | Compact and uppercase: `SA0380000000608010167519` |
| `HijriDateField` | Gregorian ISO date: `2024-03-11` |
| `MaskedField` | Digits only, any `###-###` mask |
| `AmountField` | A number, or `""` |
| `OtpField`, `InputField`, `PasswordField`, `SelectField`, `RadioField` | A string |
| `CheckboxField`, `RatingField`, `FileField` | A boolean, a number, a `File` or `null` |

## Use the logic alone

`arabic-forms/core` has no dependencies and no React. `arabic-forms/yup` adds the schemas. Both run in server components, API routes and workers. The main entry is a client module, so import from these two on the server.

```ts
import { formatPhone, isoToHijri, parseIban, parseNationalId, parsePhone } from "arabic-forms/core";

parsePhone("٠١٠٠ ١٢٣ ٤٥٦٧", "EG");
// { valid: true, country: "EG", national: "1001234567", e164: "+201001234567", error: null }

parseNationalId("29001012112345", "EG").details;
// { birthDate: "1990-01-01", birthYear: 1990, gender: "female", governorate: "giza" }

parseIban("SA04 8000 0000 6080 1016 7519").error; // "checksum"

isoToHijri("2024-03-11"); // { year: 1445, month: 9, day: 1 }

formatPhone("+201001234567", { format: "national" }); // "0100 123 4567"
```

Check a request with the schema its form used:

```ts
import { createTranslator, phoneSchema } from "arabic-forms/yup";

const schema = phoneSchema(createTranslator("ar"), { country: "EG" });
await schema.validate(body.phone); // throws with an Arabic message
```

## Accuracy

A validator that refuses a real person is worse than one that lets a typo through. Each rule is enforced only where it is documented, and this table says where the line is.

| Data | Checked | Not checked, and why |
| --- | --- | --- |
| Phones (EG, SA, AE, KW, QA, BH, OM) | Length and mobile prefix. A test compares every four-digit prefix with Google's libphonenumber | Sub-ranges inside a prefix, which regulators open often |
| Egyptian ID | Length, birth date, governorate | The check digit: no algorithm has been officially published |
| Saudi ID and iqama | Length, holder type, Luhn | |
| Emirates ID | Length and the 784 prefix. Luhn is reported as `checksumValid` | Luhn is not enforced, because valid cards that fail it have been reported. Use `strictChecksum` to enforce it |
| Kuwaiti civil ID | Length, birth date, mod-11 check digit | |
| Qatari ID | Length, century, birth year | |
| Bahraini and Omani IDs | Length | No structure is documented that holds for every cardholder |
| IBAN (11 Arab countries) | Length, structure, MOD-97 | Whether the account exists |
| Tax numbers (EG, SA, AE) | Length, and the leading and trailing 3 in Saudi Arabia | Whether the number is registered |
| Hijri dates | Umm al-Qura, 1318 to 1500 AH. A test compares every day with ICU | Dates outside those years return `null` |

`valid` means well-formed. Only the issuing authority can say that a number belongs to someone.

## Theme

Override the custom properties on `:root` or any wrapper. Dark colours apply under `[data-theme="dark"]` or `.dark`.

```css
:root {
  --af-brand: #7a3cff;
  --af-radius: 4px;
  --af-font: "IBM Plex Sans Arabic", sans-serif;
}
```

## Change the wording

Every sentence is keyed by its English source, so a typo in a key is a type error.

```tsx
<ArabicFormsProvider messages={{ "This field is required.": "لا تترك هذا الحقل فارغًا." }}>
```

## Build your own form

Ready-made forms are plain definitions, and yours can be too.

```tsx
import * as Yup from "yup";
import { createReadyForm, phoneSchema, textSchema } from "arabic-forms";

export const DonationForm = createReadyForm("DonationForm", ({ t, country }) => ({
  title: "تبرع",
  submitLabel: t("Send"),
  initialValues: { name: "", phone: "", amount: "" as number | "" },
  fields: [
    { name: "name", type: "text", label: t("Full name"), required: true },
    { name: "phone", type: "phone", label: t("Mobile number"), required: true },
    { name: "amount", type: "amount", label: "المبلغ", required: true, wide: true },
  ],
  schema: Yup.object({
    name: textSchema(t),
    phone: phoneSchema(t, { country }),
    amount: Yup.number().required(t("This field is required.")).positive(),
  }),
}));
```

## Project structure

```
src/
├── components/         shared fields, one component per file
├── context/            language, direction and default country
├── features/<domain>/  phone, nationalId, iban, hijri, taxNumber, regions, forms
│   ├── components/     what it looks like
│   ├── constants/      ranges, formats, tables
│   ├── interfaces/     types
│   ├── utils/          pure functions
│   ├── validations/    Yup schema factories
│   └── __tests__/
├── hooks/              field binding and input masking
├── lib/i18n/           typed message catalogue
└── utils/              digits, bidi, masks, checksums
```

Shared folders never import from a feature. ESLint enforces it.

## Develop

```bash
npm install
npm run dev      # playground with every form, country, language and theme
npm run verify   # typecheck, lint, test, build, package check
```

## License

[MIT](./LICENSE)
