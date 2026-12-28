import {
  forgotPasswordForm,
  loginForm,
  otpForm,
  profileForm,
  registerForm,
  resetPasswordForm,
} from "../definitions/accountForms";
import {
  appointmentForm,
  contactForm,
  feedbackForm,
  jobApplicationForm,
  supportForm,
} from "../definitions/messageForms";
import { addressForm, checkoutForm } from "../definitions/orderForms";
import { bankAccountForm, businessForm, identityForm } from "../definitions/verificationForms";
import { createReadyForm } from "./createReadyForm";

export const LoginForm = createReadyForm("LoginForm", loginForm);
export const RegisterForm = createReadyForm("RegisterForm", registerForm);
export const ForgotPasswordForm = createReadyForm("ForgotPasswordForm", forgotPasswordForm);
export const ResetPasswordForm = createReadyForm("ResetPasswordForm", resetPasswordForm);
export const OtpForm = createReadyForm("OtpForm", otpForm);
export const ProfileForm = createReadyForm("ProfileForm", profileForm);
export const AddressForm = createReadyForm("AddressForm", addressForm);
export const CheckoutForm = createReadyForm("CheckoutForm", checkoutForm);
export const BankAccountForm = createReadyForm("BankAccountForm", bankAccountForm);
export const IdentityForm = createReadyForm("IdentityForm", identityForm);
export const BusinessForm = createReadyForm("BusinessForm", businessForm);
export const ContactForm = createReadyForm("ContactForm", contactForm);
export const SupportForm = createReadyForm("SupportForm", supportForm);
export const FeedbackForm = createReadyForm("FeedbackForm", feedbackForm);
export const AppointmentForm = createReadyForm("AppointmentForm", appointmentForm);
export const JobApplicationForm = createReadyForm("JobApplicationForm", jobApplicationForm);
