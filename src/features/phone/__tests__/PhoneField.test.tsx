import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import PhoneField, { type PhoneFieldProps } from "../components/PhoneField";

function Harness({ initial = "", ...props }: Partial<PhoneFieldProps> & { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <PhoneField name="phone" label="الهاتف" {...props} value={value} onChange={setValue} />
      <output>{value}</output>
      <button onClick={() => setValue("")}>reset</button>
      <button onClick={() => setValue("+966501234567")}>load</button>
    </>
  );
}

const input = () => screen.getByLabelText<HTMLInputElement>("الهاتف");
const stored = () => screen.getByRole("status").textContent;
const country = () => screen.getByLabelText<HTMLSelectElement>("رمز الدولة").value;

it("stores E.164 while showing the local spelling", async () => {
  render(<Harness />);
  await userEvent.type(input(), "٠١٠٠١٢٣٤٥٦٧٨٩");
  expect(input()).toHaveValue("0100 123 4567");
  expect(stored()).toBe("+201001234567");
});

it("accepts the number without its leading zero", async () => {
  render(<Harness />);
  await userEvent.type(input(), "10012345678");
  expect(input()).toHaveValue("100 123 4567");
  expect(stored()).toBe("+201001234567");
});

it.each(["+966 50 123 4567", "00966501234567"])("switches country when %s is pasted", async (pasted) => {
  render(<Harness />);
  await userEvent.click(input());
  await userEvent.paste(pasted);
  expect(country()).toBe("SA");
  expect(input()).toHaveValue("050 123 4567");
  expect(stored()).toBe("+966501234567");
});

it("reads a pasted dial code without its plus", async () => {
  render(<Harness />);
  await userEvent.click(input());
  await userEvent.paste("201001234567");
  expect(stored()).toBe("+201001234567");
});

it("re-labels the digits when the country changes", async () => {
  render(<Harness initial="+96550012345" />);
  expect(country()).toBe("KW");
  await userEvent.selectOptions(screen.getByLabelText("رمز الدولة"), "QA");
  expect(stored()).toBe("+97450012345");
});

it("follows a value set from outside", async () => {
  render(<Harness initial="+201001234567" />);
  expect(input()).toHaveValue("0100 123 4567");
  await userEvent.click(screen.getByText("load"));
  expect(country()).toBe("SA");
  expect(input()).toHaveValue("050 123 4567");
  await userEvent.click(screen.getByText("reset"));
  expect(input()).toHaveValue("");
});

it("hides the picker when there is one country", () => {
  render(<Harness countries={["EG"]} />);
  expect(screen.queryByLabelText("رمز الدولة")).not.toBeInTheDocument();
  expect(screen.getByText("+20")).toBeInTheDocument();
});
