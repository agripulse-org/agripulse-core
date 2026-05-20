import { useEffect, useMemo } from "react";
import { useSignIn } from "@clerk/clerk-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { getClerkMessage } from "@/lib/auth";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import type { TFunction } from "i18next";

const buildResetPasswordSchema = (t: TFunction) =>
  z
    .object({
      code: z.string().length(6, t("auth.validation.resetCodeRequired")),
      password: z.string().min(8, t("auth.validation.passwordMin")),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ["confirmPassword"],
      message: t("auth.validation.passwordsNoMatch"),
    });

type ResetPasswordFormValues = z.infer<ReturnType<typeof buildResetPasswordSchema>>;

export const Route = createFileRoute("/auth/reset-password")({
  component: ResetPasswordRoute,
});

function ResetPasswordRoute() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { isLoaded, signIn, setActive } = useSignIn();

  const schema = useMemo(() => buildResetPasswordSchema(t), [t]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (!isLoaded) return;
    if (signIn.status !== "needs_first_factor") {
      navigate({ to: "/auth/forgot-password", replace: true });
    }
  }, [isLoaded, signIn, navigate]);

  if (!isLoaded || signIn.status !== "needs_first_factor") return null;

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: values.code,
        password: values.password,
      });

      if (result.status !== "complete" || !result.createdSessionId) {
        setError("root", { message: t("auth.additionalSignInStepsRequired") });
        return;
      }

      await setActive({
        session: result.createdSessionId,
        navigate: () => navigate({ to: "/", replace: true }),
      });
    } catch (error) {
      setError("root", { message: getClerkMessage(error) });
    }
  };

  return (
    <>
      <div className="text-center mb-8">
        <h2 className="text-3xl mb-2">{t("auth.resetPasswordTitle")}</h2>
        <p className="text-muted-foreground">{t("auth.resetPasswordSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="flex flex-col items-center">
          <label className="block text-sm mb-2 text-foreground">{t("auth.resetCode")}</label>
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <InputOTP
                maxLength={6}
                value={field.value}
                onChange={field.onChange}
                autoComplete="one-time-code"
                autoFocus
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} className="size-12 text-lg" />
                  <InputOTPSlot index={1} className="size-12 text-lg" />
                  <InputOTPSlot index={2} className="size-12 text-lg" />
                  <InputOTPSlot index={3} className="size-12 text-lg" />
                  <InputOTPSlot index={4} className="size-12 text-lg" />
                  <InputOTPSlot index={5} className="size-12 text-lg" />
                </InputOTPGroup>
              </InputOTP>
            )}
          />
          {errors.code?.message && (
            <p className="mt-2 text-sm text-destructive">{errors.code.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-2 text-foreground">{t("auth.newPassword")}</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="password"
              {...register("password")}
              className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          {errors.password?.message && (
            <p className="mt-2 text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-2 text-foreground">{t("auth.confirmPassword")}</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="password"
              {...register("confirmPassword")}
              className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          {errors.confirmPassword?.message && (
            <p className="mt-2 text-sm text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        {errors.root?.message && <p className="text-sm text-destructive">{errors.root.message}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary text-primary-foreground py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? t("auth.resettingPassword") : t("auth.resetPassword")}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link to="/auth/login" className="text-primary hover:underline">
          {t("auth.backToLogin")}
        </Link>
      </div>
    </>
  );
}
