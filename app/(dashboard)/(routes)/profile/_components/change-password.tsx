"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";

import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { setPassword } from "@/lib/set-password";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const formSchema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const ChangePassword = ({ hasPassword }: { hasPassword: boolean }) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(value: z.infer<typeof formSchema>) {
    console.log("value", value);
    setLoading(true);
    // google-only user: no current password to check
    if (!hasPassword) {
      // this sends the new password while already there is
      // no password set for the user and return error if error occurs
      const { error } = await setPassword(value.newPassword);
      setLoading(false);
      if (error) {
        toast.add({ type: "error", description: error });
        return;
      }
      form.reset();
      router.refresh();
      toast.add({ type: "success", description: "Password set." });
      return;
    }

    // if password is already set,
    // better-auth verifies the current one
    await authClient.changePassword(
      {
        currentPassword: value.currentPassword ?? "",
        newPassword: value.newPassword,
        revokeOtherSessions: true,
      },
      {
        onSuccess: () => {
          setLoading(false);
          form.reset();
          router.refresh();
          toast.add({ type: "success", description: "Password changed." });
        },
        onError: (ctx) => {
          setLoading(false);
          form.reset();
          toast.add({
            type: "error",
            description: ctx.error.message,
          });
        },
      },
    );
  }

  const inputClass =
    "w-full rounded-md border-[#d7dae0] px-2.5 py-2 text-[13.5px] focus-visible:border-[#1d4f9c] focus-visible:ring-0 dark:border-[#2c2c2c] dark:bg-[#0a0a0a]";

  return (
    <div className="rounded-[10px] border border-[#e3e5e9] bg-white p-4 dark:border-[#2c2c2c] dark:bg-[#0a0a0a]">
      <h2 className="text-sm font-semibold">Password</h2>
      <p className="mb-3 text-[12.5px] text-[#6b7280]">
        Change the password you use to sign in
      </p>

      <form id="change-password-form" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
          {hasPassword && (
            <Controller
              name="currentPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <div>
                  <span className="mb-1.5 block text-[12.5px] text-[#6b7280]">
                    Current password
                  </span>
                  <Input
                    {...field}
                    type="password"
                    placeholder="••••••••"
                    aria-invalid={fieldState.invalid}
                    className={inputClass}
                  />
                  {fieldState.invalid && (
                    <FieldError
                      errors={[fieldState.error]}
                      className="mt-1.5"
                    />
                  )}
                </div>
              )}
            />
          )}

          <Controller
            name="newPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <span className="mb-1.5 block text-[12.5px] text-[#6b7280]">
                  New password
                </span>
                <Input
                  {...field}
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={fieldState.invalid}
                  className={inputClass}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} className="mt-1.5" />
                )}
              </div>
            )}
          />

          <Controller
            name="confirmPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <span className="mb-1.5 block text-[12.5px] text-[#6b7280]">
                  Confirm new password
                </span>
                <Input
                  {...field}
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={fieldState.invalid}
                  className={inputClass}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} className="mt-1.5" />
                )}
              </div>
            )}
          />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#e3e5e9] pt-3.5 dark:border-[#2c2c2c]">
          <p className="text-[11.5px] text-[#9ca3af]">
            Must be at least 8 characters
          </p>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-[#1d4f9c] px-3.5 py-1.5 text-[12.5px] font-medium text-white"
          >
            {loading ? (
              <div className="flex items-center gap-0.5">
                <Loader2 className="ml-2 inline-block h-4 w-4 animate-spin" />
                Updating...
              </div>
            ) : hasPassword ? (
              "Update password"
            ) : (
              "Set password"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
