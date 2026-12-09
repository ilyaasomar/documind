"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";

const formSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Email must be at least 8 characters."),
});

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { authClient, signIn, signUp } from "@/lib/auth-client";
import { styles } from "@/app/styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

export function SigninForm() {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // show password
  function revealPassword() {
    setShowPassword(!showPassword);
  }

  async function onSubmit(value: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      await signIn.email(
        {
          email: value.email,
          password: value.password,
        },
        {
          onSuccess: (data) => {
            form.reset();
            router.push("/");
          },
          onError: async (ctx) => {
            setLoading(false);
            form.reset();
            toast.add({
              type: "error",
              description: ctx.error.message,
            });
          },
        },
      );
    } catch (error) {
      // console.error("Error signing in:", error);
      toast.add({
        type: "error",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
      setLoading(false);
    }
  }

  async function signInWithSocial(provider: "google" | "github") {
    setLoading(true);
    try {
      const data = await authClient.signIn.social({
        provider,
      });
      // console.log("data", data);
    } catch (error) {
      console.error("Error signing in with social provider:", error);
      toast.add({
        type: "error",
        description: "Error signing in with social provider.",
      });
      setLoading(false);
    }
  }

  const isValid = form.formState.isValid;
  return (
    <Card className="gap-3 py-7 shadow-[0_12px_32px_rgba(23,25,28,0.06)]">
      <CardHeader className="px-7">
        <CardTitle className="text-xl font-semibold tracking-tight">
          Sign in to your account
        </CardTitle>
      </CardHeader>

      <CardContent className="px-6">
        <form id="signin-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-4">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signin-form-email">Email</FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id="signin-form-email"
                    aria-invalid={fieldState.invalid}
                    placeholder="you@company.com"
                    autoComplete="on"
                    disabled={loading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signin-form-password">
                    Password
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      {...field}
                      id="signin-form-password"
                      aria-invalid={fieldState.invalid}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      disabled={loading}
                    />
                    {/* button to show/hide password */}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={revealPassword}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-1 my-auto text-muted-foreground active:not-aria-[haspopup]:translate-y-0"
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </Button>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Button
              type="submit"
              form="signin-form"
              disabled={loading || !isValid}
              className={`h-10 w-full cursor-pointer dark:text-white ${styles.primaryBgColor} ${styles.primaryHoverBgColor}`}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Logging…
                </>
              ) : (
                "Sign in to your account"
              )}
            </Button>
          </FieldGroup>
        </form>

        {/* google and github sign in options */}
        {/* divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">
            or continue with
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* social buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => signInWithSocial("google")}
            className="h-10 cursor-pointer"
          >
            <GoogleIcon />
            Google
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => signInWithSocial("github")}
            className="h-10 cursor-pointer"
          >
            <GithubIcon />
            GitHub
          </Button>
        </div>
      </CardContent>

      <CardFooter className="justify-center border-t px-7">
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className={`font-medium underline-offset-4 hover:underline dark:text-white ${styles.primaryTextColor} ${loading && "pointer-events-none opacity-50"}`}
          >
            Sign up
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.27-4.74 3.27-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-1.86c-3.06.67-3.71-1.47-3.71-1.47-.5-1.28-1.22-1.62-1.22-1.62-1-.68.08-.67.08-.67 1.1.08 1.69 1.14 1.69 1.14.98 1.69 2.58 1.2 3.21.92.1-.72.38-1.2.7-1.48-2.44-.28-5.01-1.23-5.01-5.46 0-1.21.43-2.2 1.13-2.97-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.14a10.4 10.4 0 0 1 5.52 0c2.1-1.44 3.03-1.14 3.03-1.14.6 1.52.22 2.64.11 2.92.7.77 1.13 1.76 1.13 2.97 0 4.24-2.58 5.17-5.03 5.45.4.34.75 1.01.75 2.04v3.03c0 .29.2.64.76.53A11 11 0 0 0 12 1z" />
    </svg>
  );
}
