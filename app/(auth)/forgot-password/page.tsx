import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-20 text-white">
      <div className="max-w-md rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-xl">
        <h1 className="text-2xl font-semibold">Forgot password</h1>
        <p className="mt-4 text-sm text-white/70">
          This flow is not implemented yet. Add your password reset logic here,
          or connect Firebase&apos;s password reset email flow.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white/80 transition hover:border-white hover:text-white"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}


