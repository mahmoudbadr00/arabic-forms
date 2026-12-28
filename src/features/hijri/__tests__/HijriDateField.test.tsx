import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { HijriDateFieldProps } from "../interfaces/HijriProps";
import HijriDateField from "../components/HijriDateField";

function Harness({ initial = "", ...props }: Partial<HijriDateFieldProps> & { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <HijriDateField name="date" label="التاريخ" {...props} value={value} onChange={setValue} />
      <output>{value}</output>
    </>
  );
}

const input = () => screen.getByLabelText<HTMLInputElement>("التاريخ");
const stored = () => screen.getByRole("status").textContent;
const openCalendar = () => userEvent.click(screen.getByRole("button", { name: "فتح التقويم" }));

it("stores the Gregorian date once the Hijri one is complete", async () => {
  render(<Harness />);
  await userEvent.type(input(), "1445090");
  expect(stored()).toBe("1445/09/0");
  await userEvent.type(input(), "١");
  expect(input()).toHaveValue("1445/09/01");
  expect(stored()).toBe("2024-03-11");
  expect(screen.getByText(/11 مارس 2024/)).toBeInTheDocument();
  await userEvent.type(input(), "{Backspace}");
  expect(input()).toHaveValue("1445/09/0");
});

it("lays the month out under the right weekday", async () => {
  render(<Harness initial="2024-03-11" />);
  await openCalendar();
  const dialog = screen.getByRole("dialog", { name: "التقويم الهجري" });
  const first = within(dialog).getByRole("button", { name: "1 رمضان 1445 هـ" });
  // 11 March 2024 was a Monday: second column, counting from Sunday.
  expect(first).toHaveStyle({ gridColumnStart: 2 });
  expect(first).toHaveFocus();
  expect(first).toHaveAttribute("aria-pressed", "true");
  expect(within(dialog).getAllByRole("button", { name: /هـ$/ })).toHaveLength(30);
});

it("moves with the arrows, mirrored in Arabic, and picks with Enter", async () => {
  render(<Harness initial="2024-03-11" />);
  await openCalendar();
  await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
  expect(screen.getByRole("button", { name: "9 رمضان 1445 هـ" })).toHaveFocus();
  await userEvent.keyboard("{PageUp}");
  expect(screen.getByRole("button", { name: "9 شعبان 1445 هـ" })).toHaveFocus();
  await userEvent.keyboard("{PageDown}{Enter}");
  expect(stored()).toBe("2024-03-19");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "فتح التقويم" })).toHaveFocus();
});

it("closes with Escape and with a click outside", async () => {
  render(<Harness />);
  await openCalendar();
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await openCalendar();
  await userEvent.click(document.body);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("refuses days outside min and max", async () => {
  render(<Harness initial="2024-03-11" min="2024-03-11" max="2024-03-12" />);
  await openCalendar();
  await userEvent.click(screen.getByRole("button", { name: "5 رمضان 1445 هـ" }));
  expect(stored()).toBe("2024-03-11");
  await userEvent.click(screen.getByRole("button", { name: "2 رمضان 1445 هـ" }));
  expect(stored()).toBe("2024-03-12");
});

it("leaves focus on the header when the month is changed there", async () => {
  render(<Harness initial="2024-03-11" />);
  await openCalendar();
  const next = screen.getByRole("button", { name: "الشهر التالي" });
  await userEvent.click(next);
  expect(next).toHaveFocus();
  await userEvent.selectOptions(screen.getByLabelText("السنة"), "1440");
  expect(screen.getByRole("button", { name: "1 شوال 1440 هـ" })).toBeInTheDocument();
});
