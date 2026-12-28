import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";

import { countryCodes } from "@/constants/countries";
import ArabicFormsProvider from "@/context/ArabicFormsProvider";
import * as readyForms from "../components/readyForms";
import type { ReadyFormProps } from "../interfaces/Form";

// Each form has its own value type; these checks only touch what they share.
const everyForm = Object.entries(readyForms) as unknown as [string, ComponentType<ReadyFormProps<object>>][];

describe.each(everyForm)("%s", (_, Form) => {
  it("renders in every country and both languages, and labels every control", () => {
    for (const country of countryCodes) {
      for (const locale of ["ar", "en"] as const) {
        const { container, unmount } = render(
          <ArabicFormsProvider locale={locale} country={country}>
            <Form onSubmit={() => {}} />
          </ArabicFormsProvider>,
        );
        expect(container.querySelector("form")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
        for (const control of container.querySelectorAll("input, select, textarea")) {
          expect(control).toHaveAccessibleName();
        }
        if (locale === "ar") {
          const labels = [...container.querySelectorAll(".af-label, h2, h3, .af-submit")];
          // Every Arabic label holds Arabic letters: nothing fell back to English.
          expect(labels.filter((label) => !/[\u0600-\u06ff]/.test(label.textContent ?? ""))).toEqual([]);
        }
        unmount();
      }
    }
  });

  it("refuses an empty submit and focuses the first problem", async () => {
    const onSubmit = jest.fn();
    const { container } = render(<Form onSubmit={onSubmit} />);
    await userEvent.click(container.querySelector<HTMLButtonElement>(".af-submit")!);
    await waitFor(() => expect(container.querySelector('[aria-invalid="true"]')).toHaveFocus());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
