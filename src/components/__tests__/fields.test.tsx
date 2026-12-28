import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ArabicFormsProvider from "@/context/ArabicFormsProvider";
import AmountField from "../AmountField";
import FileField from "../FileField";
import InputField from "../InputField";
import MaskedField from "../MaskedField";
import OtpField from "../OtpField";
import PasswordField from "../PasswordField";
import RatingField from "../RatingField";

/** Drives a field in standalone mode and exposes what it stored. */
function Harness<Value>({
  initial,
  children,
}: {
  initial: Value;
  children: (props: { name: string; value: Value; onChange: (value: Value) => void }) => React.ReactNode;
}) {
  const [value, setValue] = useState(initial);
  return (
    <>
      {children({ name: "field", value, onChange: setValue })}
      <output>{JSON.stringify(value)}</output>
    </>
  );
}

const stored = () => JSON.parse(screen.getByRole("status").textContent ?? "null") as unknown;

describe("InputField", () => {
  it("ties the label, the error and the control together", () => {
    render(<InputField name="city" label="المدينة" required value="" onChange={() => {}} error="مطلوب" />);
    const input = screen.getByLabelText(/المدينة/);
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("مطلوب");
    expect(screen.getByRole("alert")).toHaveTextContent("مطلوب");
  });

  it("reads Arabic digits in a number field", async () => {
    render(<Harness initial="">{(props) => <InputField {...props} type="number" label="n" />}</Harness>);
    await userEvent.type(screen.getByLabelText("n"), "١٢a٣");
    expect(stored()).toBe("123");
  });

  it("follows the provider's direction", () => {
    const { container } = render(
      <ArabicFormsProvider locale="en">
        <InputField name="a" label="A" value="" onChange={() => {}} />
      </ArabicFormsProvider>,
    );
    expect(container.querySelector(".af-field")).toHaveAttribute("dir", "ltr");
  });
});

describe("MaskedField", () => {
  const setup = (initial: string) => {
    render(<Harness initial={initial}>{(props) => <MaskedField {...props} mask="###-###-###" label="n" />}</Harness>);
    return screen.getByLabelText<HTMLInputElement>("n");
  };

  it("formats while typing and stores digits only", async () => {
    const input = setup("");
    await userEvent.type(input, "١٢٣456x7890");
    expect(input).toHaveValue("123-456-789");
    expect(stored()).toBe("123456789");
  });

  it("keeps the caret in place when a digit is inserted in the middle", async () => {
    const input = setup("123456");
    await userEvent.type(input, "9", { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(input).toHaveValue("192-345-6");
    expect(input.selectionStart).toBe(2);
  });

  it("deletes the digit before a separator, not the separator", async () => {
    const input = setup("123456");
    await userEvent.type(input, "{Backspace}", { initialSelectionStart: 4, initialSelectionEnd: 4 });
    expect(input).toHaveValue("124-56");
    expect(input.selectionStart).toBe(2);
  });

  it("deletes the digit after a separator with Delete", async () => {
    const input = setup("123456");
    await userEvent.type(input, "{Delete}", { initialSelectionStart: 3, initialSelectionEnd: 3 });
    expect(input).toHaveValue("123-56");
  });
});

describe("OtpField", () => {
  const setup = (initial = "") => {
    render(<Harness initial={initial}>{(props) => <OtpField {...props} length={4} label="الرمز" />}</Harness>);
    return screen.getAllByRole<HTMLInputElement>("textbox");
  };

  it("advances while typing, in either kind of digit", async () => {
    const boxes = setup();
    await userEvent.click(boxes[0]!);
    await userEvent.keyboard("1٢3");
    expect(stored()).toBe("123");
    expect(boxes[3]).toHaveFocus();
  });

  it("spreads a pasted code over the boxes", async () => {
    const boxes = setup();
    await userEvent.click(boxes[0]!);
    await userEvent.paste("12-34");
    expect(stored()).toBe("1234");
  });

  it("steps back with Backspace", async () => {
    const boxes = setup("123");
    await userEvent.click(boxes[3]!);
    await userEvent.keyboard("{Backspace}");
    expect(stored()).toBe("12");
    expect(boxes[2]).toHaveFocus();
  });

  it("replaces the digit in a filled box, even with the same digit", async () => {
    const boxes = setup("1234");
    await userEvent.click(boxes[1]!);
    await userEvent.keyboard("9");
    expect(stored()).toBe("1934");
  });

  it("never leaves a gap", async () => {
    const boxes = setup();
    await userEvent.click(boxes[2]!);
    expect(boxes[0]).toHaveFocus();
  });
});

describe("AmountField", () => {
  it("stores a number, and groups it after leaving the field", async () => {
    render(<Harness<number | ""> initial="">{(props) => <AmountField {...props} label="n" />}</Harness>);
    const input = screen.getByLabelText("n");
    await userEvent.type(input, "١٢٥٠٫٥");
    expect(input).toHaveValue("1250.5");
    expect(stored()).toBe(1250.5);
    await userEvent.tab();
    expect(input).toHaveValue("1,250.5");
    await userEvent.clear(input);
    expect(stored()).toBe("");
  });
});

describe("PasswordField", () => {
  it("toggles visibility and says so", async () => {
    render(<PasswordField name="p" label="السر" value="abc" onChange={() => {}} />);
    const input = screen.getByLabelText("السر");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "إظهار كلمة المرور" }));
    expect(input).toHaveAttribute("type", "text");
  });
});

describe("RatingField", () => {
  it("is a radio group", async () => {
    render(<Harness initial={0}>{(props) => <RatingField {...props} label="التقييم" />}</Harness>);
    await userEvent.click(screen.getByRole("radio", { name: "4 / 5" }));
    expect(stored()).toBe(4);
  });
});

describe("FileField", () => {
  it("holds a file, and lets it be removed", () => {
    const onChange = jest.fn();
    const file = new File(["x"], "cv.pdf", { type: "application/pdf" });
    const { rerender } = render(<FileField name="cv" label="CV" value={null} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("CV"), { target: { files: [file] } });
    expect(onChange).toHaveBeenLastCalledWith(file);
    rerender(<FileField name="cv" label="CV" value={file} onChange={onChange} />);
    expect(screen.getByText("cv.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إزالة الملف" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});
