import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import IbanField from "../components/IbanField";

it("groups, uppercases, and stops at the country's length", async () => {
  function Harness() {
    const [value, setValue] = useState("");
    return (
      <>
        <IbanField name="iban" label="IBAN" value={value} onChange={setValue} />
        <output>{value}</output>
      </>
    );
  }
  render(<Harness />);
  await userEvent.type(screen.getByLabelText("IBAN"), "sa03-8000 0000 6080 1016 7519 99");
  expect(screen.getByLabelText("IBAN")).toHaveValue("SA03 8000 0000 6080 1016 7519");
  expect(screen.getByRole("status")).toHaveTextContent("SA0380000000608010167519");
});
