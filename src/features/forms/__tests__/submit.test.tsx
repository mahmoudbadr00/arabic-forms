import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  AppointmentForm,
  BusinessForm,
  IdentityForm,
  LoginForm,
  RegisterForm,
} from "../components/readyForms";

const submit = (name: string) => userEvent.click(screen.getByRole("button", { name }));

describe("submitting", () => {
  const fillLogin = async () => {
    await userEvent.type(screen.getByLabelText(/البريد الإلكتروني/), " a@b.co ");
    await userEvent.type(screen.getByLabelText(/^كلمة المرور/), " secret ");
  };

  it("hands over trimmed values, passwords untouched", async () => {
    const onSubmit = jest.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await fillLogin();
    await submit("تسجيل الدخول");
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toEqual({ email: "a@b.co", password: " secret ", remember: false });
  });

  it("pins a server error to its field until that value changes, then allows a retry", async () => {
    const onSubmit = jest.fn().mockResolvedValue({ message: "Invalid", errors: { email: ["محظور"] } });
    const onFailure = jest.fn();
    render(<LoginForm onSubmit={onSubmit} onFailure={onFailure} />);
    await fillLogin();
    await submit("تسجيل الدخول");

    const email = screen.getByLabelText(/البريد الإلكتروني/);
    await waitFor(() => expect(email).toHaveAccessibleDescription("محظور"));
    expect(email).toHaveFocus();
    expect(onFailure).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText(/^كلمة المرور/), "1");
    expect(email).toHaveAccessibleDescription("محظور");

    await submit("تسجيل الدخول");
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));

    await userEvent.clear(email);
    await userEvent.type(email, "other@b.co");
    await waitFor(() => expect(email).not.toBeInvalid());
  });

  it("sends a general failure to onFailure, or shows it when nobody listens", async () => {
    const onFailure = jest.fn();
    const refuse = async () => ({ message: "الخادم مشغول" });
    const { unmount } = render(<LoginForm onSubmit={refuse} onFailure={onFailure} />);
    await fillLogin();
    await submit("تسجيل الدخول");
    await waitFor(() => expect(onFailure).toHaveBeenCalledWith("الخادم مشغول", { message: "الخادم مشغول" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    unmount();

    render(<LoginForm onSubmit={refuse} />);
    await fillLogin();
    await submit("تسجيل الدخول");
    expect(await screen.findByRole("alert")).toHaveTextContent("الخادم مشغول");
  });

  it("hides the text of a thrown error", async () => {
    render(
      <LoginForm
        onSubmit={async () => {
          throw new Error("ECONNREFUSED 10.0.0.1");
        }}
      />,
    );
    await fillLogin();
    await submit("تسجيل الدخول");
    expect(await screen.findByRole("alert")).toHaveTextContent("حدث خطأ. حاول مرة أخرى.");
  });

  it("empties the form after success when asked to", async () => {
    render(<LoginForm onSubmit={() => {}} resetOnSuccess />);
    await fillLogin();
    await submit("تسجيل الدخول");
    await waitFor(() => expect(screen.getByLabelText(/البريد الإلكتروني/)).toHaveValue(""));
  });
});

describe("rules across fields", () => {
  it("RegisterForm compares the two passwords", async () => {
    render(<RegisterForm onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/^كلمة المرور/), "secret12");
    await userEvent.type(screen.getByLabelText(/تأكيد كلمة المرور/), "secret13");
    await userEvent.tab();
    expect(await screen.findByText("كلمتا المرور غير متطابقتين.")).toBeInTheDocument();
  });

  it("IdentityForm compares the birth date with the one inside the ID", async () => {
    render(<IdentityForm onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/رقم الهوية/), "29001012112345");
    await userEvent.type(screen.getByLabelText(/تاريخ الميلاد/), "14100607");
    await userEvent.tab();
    expect(await screen.findByText("تاريخ الميلاد لا يطابق رقم الهوية.")).toBeInTheDocument();
  });

  it("BusinessForm follows the country's documents", async () => {
    render(<BusinessForm country="SA" onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/الرقم الضريبي/), "300012345600001");
    await userEvent.tab();
    expect(await screen.findByText("الرقم الضريبي غير صحيح.")).toBeInTheDocument();
  });
});

it("lets a field be replaced from outside", () => {
  render(
    <AppointmentForm
      onSubmit={() => {}}
      title="حجز عيادة"
      initialValues={{ service: "teeth" }}
      fields={{ service: { type: "select", label: "العيادة", options: [{ value: "teeth", label: "الأسنان" }] } }}
    />,
  );
  expect(screen.getByRole("heading", { name: "حجز عيادة" })).toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: /العيادة/ })).toHaveDisplayValue("الأسنان");
});
