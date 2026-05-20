import { useMemo } from "react";
import { useSignIn } from "@clerk/clerk-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getClerkMessage } from "@/lib/auth";
import type { TFunction } from "i18next";

const buildForgotPasswordSchema = (t: TFunction) =>
  z.object({
    email: z.email(t("auth.validation.invalidEmail")),
  });

type ForgotPasswordFormValues = z.infer<ReturnType<typeof buildForgotPasswordSchema>>;

export const Route = createFileRoute("/auth/forgot-password")({
  component: ForgotPasswordRoute,
});

function ForgotPasswordRoute() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { isLoaded, signIn } = useSignIn();

  const schema = useMemo(() => buildForgotPasswordSchema(t), [t]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    if (!isLoaded) return;

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: values.email,
      });
      navigate({ to: "/auth/reset-password" });
    } catch (error) {
      setError("root", { message: getClerkMessage(error) });
    }
  };

  return (
    <>
      <div className="text-center mb-8">
        <h2 className="text-3xl mb-2">{t("auth.forgotPasswordTitle")}</h2>
        <p className="text-muted-foreground">{t("auth.forgotPasswordSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label className="block text-sm mb-2 text-foreground">{t("auth.email")}</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="email"
              {...register("email")}
              className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          {errors.email?.message && (
            <p className="mt-2 text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        {errors.root?.message && <p className="text-sm text-destructive">{errors.root.message}</p>}

        <button
          type="submit"
          disabled={!isLoaded || isSubmitting}
          className="w-full bg-primary text-primary-foreground py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? t("auth.sendingResetCode") : t("auth.sendResetCode")}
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
