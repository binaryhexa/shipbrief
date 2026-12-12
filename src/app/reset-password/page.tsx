import Link from "next/link";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12">
      <ResetPasswordForm />
      <Link
        href="/login"
        className="mt-6 text-xs font-medium text-zinc-500 hover:text-zinc-900"
      >
        ← Back to Sign In
      </Link>
    </div>
  );
}
