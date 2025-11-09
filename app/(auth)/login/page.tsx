"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  type AuthError,
} from "firebase/auth";
import {
  endAt,
  get,
  limitToFirst,
  orderByChild,
  query,
  ref,
  set,
  startAt,
  serverTimestamp,
} from "firebase/database";
import {
  Building2,
  Check,
  Loader2,
  Lock,
  Mail,
  UserPlus,
} from "lucide-react";

import { auth, realtimeDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type BusinessOption = {
  id: string;
  name: string;
  email?: string;
  searchName?: string;
};

export default function CustomerRegistrationPage() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [queryTerm, setQueryTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<BusinessOption[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessOption | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error"; message: string } | null>(null);

  useEffect(() => {
    let isActive = true;

    async function fetchSuggestions(searchTerm: string) {
      try {
        setIsSearching(true);
        const normalized = searchTerm.trim().toLowerCase();

        const businessesRef = ref(realtimeDb, "businesses");
        const baseQuery =
          normalized.length === 0
            ? query(businessesRef, orderByChild("searchName"), limitToFirst(8))
            : query(
                businessesRef,
                orderByChild("searchName"),
                startAt(normalized),
                endAt(`${normalized}\uf8ff`),
                limitToFirst(8)
              );

        let snapshot;
        try {
          snapshot = await get(baseQuery);
        } catch (err) {
          const message =
            err instanceof Error ? err.message : String(err);
          const needsIndex =
            message.includes(".indexOn") ||
            message.includes("Index not defined");

          if (needsIndex) {
            console.warn(
              'Realtime Database is missing an index on "businesses/searchName". Falling back to client-side filtering.'
            );
            snapshot = await get(businessesRef);
          } else {
            throw err;
          }
        }
        if (!isActive) {
          return;
        }

        const results: BusinessOption[] = [];

        snapshot.forEach((child) => {
          const data = child.val() as Record<string, unknown>;
          results.push({
            id: child.key ?? "",
            name: String(data.name ?? ""),
            email: data.email ? String(data.email) : undefined,
            searchName: data.searchName ? String(data.searchName) : undefined,
          });
        });

        const filtered =
          normalized.length === 0 || snapshot === undefined
            ? results.slice(0, 8)
            : results
                .filter((business) =>
                  business.searchName?.startsWith(normalized)
                )
                .slice(0, 8);

        setSuggestions(filtered);
      } catch (error) {
        console.error("Failed to fetch businesses", error);
        if (isActive) {
          setFeedback({
            type: "error",
            message: "We couldn’t load businesses. Please try again.",
          });
        }
      } finally {
        if (isActive) {
          setIsSearching(false);
        }
      }
    }

    if (open) {
      const timeout = setTimeout(() => {
        fetchSuggestions(queryTerm);
      }, 250);

      return () => {
        isActive = false;
        clearTimeout(timeout);
      };
    }

    return () => {
      isActive = false;
    };
  }, [open, queryTerm]);

  useEffect(() => {
    if (!open) {
      setQueryTerm("");
    }
  }, [open]);

  const businessLabel = useMemo(() => {
    if (selectedBusiness) {
      return selectedBusiness.name;
    }
    return queryTerm.length > 0 ? queryTerm : "Search for your business";
  }, [selectedBusiness, queryTerm]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!selectedBusiness) {
      setFeedback({
        type: "error",
        message: "Please select your business before registering.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await createCustomerRecord({
        businessId: selectedBusiness.id,
        customerId: credential.user.uid,
        email: email.toLowerCase(),
      });

      router.push("/");
    } catch (err) {
      const message =
        (err as AuthError).message ??
        "We couldn’t create your account. Please check your details.";
      setFeedback({
        type: "error",
        message: message.replace("Firebase:", "").trim(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRegisterDisabled =
    !selectedBusiness || email.trim().length === 0 || password.trim().length === 0 || isSubmitting;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950">
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-30%] h-[260px] w-[260px] -translate-x-1/2 rounded-full bg-emerald-500/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-40%] right-[-10%] h-[360px] w-[360px] rounded-full bg-sky-500/20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 flex flex-col gap-1 text-center text-white">
          <h1 className="text-2xl font-semibold">Customer registration</h1>
          <p className="text-sm text-white/70">
            Choose your studio, then create your customer account.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label className="flex items-center gap-1 text-white">
              Business name <span className="text-xs text-rose-200">*</span>
            </Label>

            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="flex h-12 w-full items-center justify-between rounded-full border-white/10 bg-white/10 px-4 text-left text-white hover:bg-white/20"
                  onClick={() => setOpen((prev) => !prev)}
                >
                  <span className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-white/70" />
                    <span className={cn("truncate text-sm", !selectedBusiness && "text-white/50")}>
                      {businessLabel}
                    </span>
                  </span>
                  <span className="text-xs text-white/50">⌘K</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0" side="bottom" align="start">
                <Command>
                  <CommandInput
                    autoFocus
                    placeholder="Search for your business"
                    value={queryTerm}
                    onValueChange={setQueryTerm}
                  />
                  <CommandList>
                    <CommandEmpty>
                      {isSearching ? (
                        <span className="flex items-center justify-center gap-2 text-zinc-500">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Searching…
                        </span>
                      ) : (
                        "No businesses found."
                      )}
                    </CommandEmpty>
                    <CommandGroup>
                      <ScrollArea className="max-h-60 pr-1">
                        {suggestions.map((business) => (
                          <CommandItem
                            key={business.id}
                            value={business.name}
                            onSelect={() => {
                              setSelectedBusiness(business);
                              setOpen(false);
                            }}
                          >
                            <span className="flex flex-1 items-center gap-3">
                              <Building2 className="h-4 w-4 text-zinc-400" />
                              <span className="flex flex-col">
                                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                                  {business.name}
                                </span>
                                {business.email && (
                                  <span className="text-xs text-zinc-500">{business.email}</span>
                                )}
                              </span>
                            </span>
                            {selectedBusiness?.id === business.id && (
                              <Check className="h-4 w-4 text-emerald-500" />
                            )}
                          </CommandItem>
                        ))}
                      </ScrollArea>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2 text-white">
            <Label htmlFor="email" className="flex items-center gap-2 text-white">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 rounded-full border-white/10 bg-white/10 pl-11 text-white placeholder:text-white/50 focus-visible:ring-white/40"
                required
              />
            </div>
          </div>

          <div className="space-y-2 text-white">
            <Label htmlFor="password" className="flex items-center gap-2 text-white">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-full border-white/10 bg-white/10 pl-11 text-white placeholder:text-white/50 focus-visible:ring-white/40"
                minLength={6}
                required
              />
            </div>
          </div>

          <Separator className="border-white/10 bg-white/10" />

          <div className="grid gap-3">
            <Button
              type="submit"
              disabled={isRegisterDisabled}
              className="h-12 rounded-full bg-white text-slate-900 shadow hover:bg-white/90 disabled:bg-white/40 disabled:text-slate-500"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4" />
                  Register
                </span>
              )}
            </Button>
          </div>

          {feedback && (
            <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {feedback.message}
            </div>
          )}
        </form>

        <p className="mt-8 text-center text-xs text-white/60">
          Managing a studio instead?{" "}
          <Link className="font-semibold text-white hover:text-white/80" href="/register">
            Create a business account
          </Link>
        </p>
      </div>
    </div>
  );
}

async function createCustomerRecord({
  businessId,
  customerId,
  email,
}: {
  businessId: string;
  customerId: string;
  email: string;
}) {
  const businessRef = ref(realtimeDb, `businesses/${businessId}`);
  const businessSnapshot = await get(businessRef);

  if (!businessSnapshot.exists()) {
    throw new Error("Business not found");
  }

  const customerRef = ref(realtimeDb, `businessCustomers/${businessId}/${customerId}`);

  await set(customerRef, {
    customerId,
    businessId,
    email,
    createdAt: serverTimestamp(),
  });
}

