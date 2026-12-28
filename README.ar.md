<div dir="rtl">

# arabic-forms

مكتبة فورمز لـ React تبدأ من العربية: ماسكات أرقام الموبايل المصرية والخليجية، والتحقق من الرقم القومي والآيبان، وتواريخ هجرية بتقويم أم القرى، و16 فورم جاهزًا يعمل من اليمين لليسار من أول سطر.

[Read in English](./README.md)

![فورم إتمام الطلب بالعربية](./docs/checkout.png)

## التثبيت

</div>

```bash
npm install arabic-forms formik yup
```

<div dir="rtl">

## استخدام فورم جاهز

</div>

```tsx
import { ArabicFormsProvider, RegisterForm } from "arabic-forms";
import "arabic-forms/styles.css";

<ArabicFormsProvider locale="ar" country="EG">
  <RegisterForm onSubmit={(values) => console.log(values)} />
</ArabicFormsProvider>;
```

<div dir="rtl">

| الحساب | الطلبات | التحقق | الرسائل |
| --- | --- | --- | --- |
| `LoginForm` | `AddressForm` | `BankAccountForm` | `ContactForm` |
| `RegisterForm` | `CheckoutForm` | `IdentityForm` | `SupportForm` |
| `ForgotPasswordForm` | | `BusinessForm` | `FeedbackForm` |
| `ResetPasswordForm` | | | `AppointmentForm` |
| `OtpForm` | | | `JobApplicationForm` |
| `ProfileForm` | | | |

## ما الذي تحله المكتبة؟

- تقبل الأرقام العربية ‎٠-٩‎ والفارسية في كل الحقول، وتخزنها أرقامًا لاتينية.
- تعرض رقم الهاتف والآيبان بترتيبهما الصحيح داخل النص العربي.
- يبقى مؤشر الكتابة في مكانه عند تعديل منتصف الرقم.
- تطابق التواريخ الهجرية تقويم أم القرى الرسمي، ولا تعتمد على معادلة تقريبية.
- تظهر رسالة الخطأ القادمة من الخادم تحت الحقل الذي سببها.

## استخدام المنطق دون واجهة

</div>

```ts
import { parseIban, parseNationalId, parsePhone } from "arabic-forms/core";

parsePhone("٠١٠٠ ١٢٣ ٤٥٦٧", "EG").e164; // "+201001234567"
parseNationalId("29001012112345", "EG").details; // تاريخ الميلاد والنوع والمحافظة
parseIban("SA0380000000608010167519").valid; // true
```

<div dir="rtl">

## حدود التحقق

النتيجة `valid` تعني أن الرقم سليم الشكل، ولا تعني أنه صادر لشخص بعينه. رقم التحقق الأخير في الرقم القومي المصري غير مفحوص، لأن خوارزميته غير منشورة رسميًا. التفاصيل الكاملة لكل دولة في [جدول الدقة](./README.md#accuracy).

## الرخصة

[MIT](./LICENSE)

</div>
