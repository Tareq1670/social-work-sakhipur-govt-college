import PasswordFlowShell from "@/components/auth/PasswordFlowShell";
import { ForgotPasswordForm } from "@/components/auth/PasswordRecoveryForms";

export const metadata = {
  title: "পাসওয়ার্ড ভুলে গেছেন? — সখিপুর সরকারি কলেজ",
};

export default function ForgotPasswordPage() {
  return (
    <PasswordFlowShell
      title="পাসওয়ার্ড পুনরুদ্ধার"
      subtitle="নিরাপদ রিসেট লিংক পাঠাতে আপনার নিবন্ধিত ইমেইল ঠিকানা দিন"
    >
      <ForgotPasswordForm />
    </PasswordFlowShell>
  );
}
