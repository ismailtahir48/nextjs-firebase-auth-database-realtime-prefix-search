"use client";

import {
  useState,
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
  type InputHTMLAttributes,
  type SVGProps,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  type AuthError,
} from "firebase/auth";
import {
  ref,
  serverTimestamp,
  set,
} from "firebase/database";
import {
  Building2,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";

import { auth, realtimeDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormState {
  email: string;
  password: string;
  businessName: string;
}

const initialState: FormState = {
  email: "",
  password: "",
  businessName: "",
};

export default function RegisterPage() {
  const [formState, setFormState] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = formState.businessName.trim();
    if (trimmedName.length === 0) {
      setError("Business name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        formState.email,
        formState.password
      );

      await set(ref(realtimeDb, `businesses/${credential.user.uid}`), {
        businessId: credential.user.uid,
        name: trimmedName,
        searchName: trimmedName.toLowerCase(),
        email: formState.email.toLowerCase(),
        createdAt: serverTimestamp(),
      });

      router.push("/");
    } catch (err) {
      const message =
        (err as AuthError).message ??
        "We could not create your account. Please try again.";
      setError(message.replace("Firebase:", "").trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950">
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />
      </div>

      <div className="relative grid w-full max-w-xl gap-10 rounded-[32px] border border-white/10 bg-white/5 p-12 shadow-2xl backdrop-blur-xl dark:border-white/10">
        <div className="flex flex-col gap-2 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-2xl font-semibold">Create your business</h1>
          <p className="text-sm text-white/70">
            Register your business to manage clients and bookings.
          </p>
        </div>

        <form className="grid gap-6" onSubmit={handleSubmit}>
          <Field
            label="Business name"
            name="businessName"
            placeholder="Your Business Name"
            icon={Building2}
            value={formState.businessName}
            onChange={handleChange}
            required
          />

          <Field
            label="Email"
            name="email"
            type="email"
            placeholder="you@studio.com"
            icon={Mail}
            value={formState.email}
            onChange={handleChange}
            required
          />

          <Field
            label="Password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            icon={Lock}
            value={formState.password}
            onChange={handleChange}
            minLength={6}
            required
          />

          <div className="grid gap-2">
            <Button
              type="submit"
              className="h-12 rounded-full bg-white text-slate-900 hover:bg-white/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account…
                </span>
              ) : (
                "Register business"
              )}
            </Button>
            <p className="text-center text-xs text-white/70">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-white hover:text-white/80"
              >
                Sign in
              </Link>
            </p>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
} & InputHTMLAttributes<HTMLInputElement>;

function Field({
  label,
  icon: Icon,
  className,
  required,
  ...props
}: FieldProps) {
  return (
    <div className="grid gap-2 text-white">
      <div className="flex items-center gap-2">
        <Label htmlFor={props.name} className="text-sm text-white">
          {label}
        </Label>
        {required && <span className="text-xs text-rose-200">*</span>}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-white/60">
          <Icon className="h-4 w-4" />
        </span>
        <Input
          {...props}
          required={required}
          className={cn(
            "h-12 rounded-full border-white/10 bg-white/10 pl-11 text-white placeholder:text-white/50 focus-visible:ring-white/40",
            className
          )}
        />
      </div>
    </div>
  );
}


