"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";

const formSchema = z
  .object({
    full_name: z
      .string()
      .min(5, "Name must be at least 5 characters.")
      .max(32, "Name must be at most 32 characters."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirm_password: z
      .string()
      .min(8, "Confirm password must be at least 8 characters."),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { styles } from "@/app/styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { acceptInvitation } from "@/lib/accept-invitation";

export default function AcceptInviteForm({
  token,
  email,
  organizationName,
}: {
  token: string;
  email: string;
  organizationName: string;
}) {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      password: "",
      confirm_password: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function revealPassword() {
    setShowPassword(!showPassword);
  }

  function revealConfirmPassword() {
    setShowConfirmPassword(!showConfirmPassword);
  }

  async function onSubmit(value: z.infer<typeof formSchema>) {
    setLoading(true);

    const result = await acceptInvitation({
      token,
      name: value.full_name,
      password: value.password,
    });

    if (result?.error) {
      setLoading(false);
      toast.add({ type: "error", description: result.error });
      return;
    }

    router.push("/");
    toast.add({
      type: "success",
      description: `Welcome to ${organizationName}.`,
    });
  }

  const isValid = form.formState.isValid;

  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="gap-3 py-7 max-w-lg">
        <CardHeader className="px-7">
          <CardTitle className="text-xl font-semibold tracking-tight">
            Join {organizationName}
          </CardTitle>
          <CardDescription>
            Set your name and a password to finish joining the workspace.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6">
          <form id="accept-invite-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="gap-4">
              {/* i locked because it comes from the invitation, not from the form */}
              <Field>
                <FieldLabel htmlFor="accept-invite-email">Email</FieldLabel>
                <Input
                  id="accept-invite-email"
                  value={email}
                  disabled
                  readOnly
                />
                <FieldDescription>
                  This invitation was sent to this address.
                </FieldDescription>
              </Field>

              <Controller
                name="full_name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="accept-invite-name">
                      Full name
                    </FieldLabel>
                    <Input
                      {...field}
                      id="accept-invite-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="Katrin Meier"
                      autoComplete="name"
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
                    <FieldLabel htmlFor="accept-invite-password">
                      Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        id="accept-invite-password"
                        aria-invalid={fieldState.invalid}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        disabled={loading}
                      />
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

              <Controller
                name="confirm_password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="accept-invite-confirm">
                      Confirm password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showConfirmPassword ? "text" : "password"}
                        id="accept-invite-confirm"
                        aria-invalid={fieldState.invalid}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        disabled={loading}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={revealConfirmPassword}
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="absolute inset-y-0 right-1 my-auto text-muted-foreground active:not-aria-[haspopup]:translate-y-0"
                      >
                        {showConfirmPassword ? <EyeOff /> : <Eye />}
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
                form="accept-invite-form"
                disabled={loading || !isValid}
                className={`h-10 w-full cursor-pointer dark:text-white ${styles.primaryBgColor} ${styles.primaryHoverBgColor}`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Joining…
                  </>
                ) : (
                  `Join ${organizationName}`
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t px-7">
          <p className="text-sm text-muted-foreground">
            By joining you agree to share documents with this workspace.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
