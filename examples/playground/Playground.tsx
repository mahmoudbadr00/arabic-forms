import { useEffect, useState, type ComponentType } from "react";

import * as library from "@/index";
import type { CountryCode, Locale, ReadyFormProps } from "@/index";

const { ArabicFormsProvider, countryCodes, countryNames } = library;

const forms = Object.fromEntries(
  Object.entries(library).filter(([name]) => name.endsWith("Form") && !/^(ArabicForm|createReadyForm)$/.test(name)),
) as unknown as Record<string, ComponentType<ReadyFormProps<object>>>;

const query = new URLSearchParams(window.location.search);

/** Every ready-made form, in every country, language and theme. `?form=&country=&locale=&theme=` presets it. */
export default function Playground() {
  const [name, setName] = useState(query.get("form") ?? "CheckoutForm");
  const [country, setCountry] = useState((query.get("country") ?? "EG") as CountryCode);
  const [locale, setLocale] = useState((query.get("locale") ?? "ar") as Locale);
  const [theme, setTheme] = useState(query.get("theme") ?? "light");
  const [output, setOutput] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = theme;
  }, [locale, theme]);

  const Form = forms[name] ?? library.CheckoutForm;

  return (
    <ArabicFormsProvider locale={locale} country={country}>
      <nav className="pg-bar">
        <label>
          Form
          <select value={name} onChange={(event) => setName(event.target.value)}>
            {Object.keys(forms).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        <label>
          Country
          <select value={country} onChange={(event) => setCountry(event.target.value as CountryCode)}>
            {countryCodes.map((code) => (
              <option key={code} value={code}>
                {countryNames[code].en}
              </option>
            ))}
          </select>
        </label>
        <label>
          Language
          <select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          Theme
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option>light</option>
            <option>dark</option>
          </select>
        </label>
      </nav>

      <main className="pg-main">
        <section className="pg-card">
          <Form
            key={`${name}-${country}`}
            onSubmit={(values) =>
              setOutput(JSON.stringify(values, (_, value) => (value instanceof File ? value.name : value), 2))
            }
          />
        </section>
        {output && (
          <pre className="pg-output" dir="ltr">
            {output}
          </pre>
        )}
      </main>
    </ArabicFormsProvider>
  );
}
