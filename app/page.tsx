export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-20">
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-30%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-[-40%] left-[-10%] h-[320px] w-[320px] rounded-full bg-sky-500/25 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-[-20%] right-[-5%] h-[360px] w-[360px] rounded-full bg-indigo-500/20 blur-[130px]" />
      </div>

      <main className="relative z-10 flex max-w-3xl flex-col items-center gap-12 text-center text-white">
        <div className="flex flex-col gap-4">
          <span className="mx-auto rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/70">
            Fitness studio portal
          </span>
          <h1 className="text-balance text-4xl font-semibold leading-tight md:text-5xl">
            Manage studios and delight customers with a single login flow
          </h1>
          <p className="text-pretty text-base text-white/70 md:text-lg">
            Register your business to appear in the customer directory, then let members find you instantly with a guided login experience powered by Firebase.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-center">
          <a
            href="/register"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-white/90"
          >
            Create business account
          </a>
          <a
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-8 text-sm font-semibold text-white/80 transition hover:border-white hover:text-white"
          >
            Customer register
          </a>
        </div>
      </main>
    </div>
  );
}
