"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, AlertCircle, Loader2 } from "lucide-react";
import {
  adminLoginSchema,
  type AdminLoginInput,
} from "@/lib/validation/auth";
import { sanitizeAdminRedirect } from "@/lib/auth/redirect";
import { cn } from "@/lib/cn";

interface AdminLoginFormProps {
  callbackUrl?: string;
  systemConfigured: boolean;
}

export function AdminLoginForm({
  callbackUrl,
  systemConfigured,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: AdminLoginInput) {
    setAuthError(null);

    if (!systemConfigured) {
      setAuthError(
        "Authentication service is not configured yet. Set MONGODB_URI and AUTH_SECRET."
      );
      return;
    }

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (!result || result.error) {
        setAuthError(
          "Invalid email or password, or your account is currently unavailable."
        );
        return;
      }

      const destination = sanitizeAdminRedirect(callbackUrl);
      router.replace(destination);
      router.refresh();
    } catch {
      setAuthError("Unable to complete sign-in. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5"
    >
      {!systemConfigured && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-gold-champagne"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <p>
            Database or auth secret is not configured in this environment.
            Provide <code className="font-mono">MONGODB_URI</code> and{" "}
            <code className="font-mono">AUTH_SECRET</code> to enable sign-in.
          </p>
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-400/40 bg-red-950/40 p-3.5 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          <p>{authError}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-ivory/85"
        >
          Administrator Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          placeholder="admin@insidersrilanka.lk"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "admin-email-error" : undefined}
          className={cn(
            "min-h-12 w-full rounded-xl border bg-forest-night/75 px-4 py-3 text-base text-ivory placeholder:text-ivory/35 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/70",
            errors.email ? "border-red-400/70" : "border-white/15"
          )}
          {...register("email")}
        />
        {errors.email && (
          <p id="admin-email-error" className="mt-1.5 text-xs text-red-300">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-ivory/85"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••••••"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "admin-password-error" : undefined
            }
            className={cn(
              "min-h-12 w-full rounded-xl border bg-forest-night/75 px-4 py-3 pr-12 text-base text-ivory placeholder:text-ivory/35 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/70",
              errors.password ? "border-red-400/70" : "border-white/15"
            )}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ivory/55 transition-colors hover:text-gold-champagne focus-visible:outline-2 focus-visible:outline-gold"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p id="admin-password-error" className="mt-1.5 text-xs text-red-300">
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.4)] transition-all hover:bg-gold-champagne disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Signing In...</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </>
        )}
      </button>
    </form>
  );
}
