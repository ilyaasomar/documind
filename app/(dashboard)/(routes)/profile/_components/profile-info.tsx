"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";

import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
});

const ProfileInfo = ({ name, email }: { name: string; email: string }) => {
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name },
  });

  async function onSubmit(value: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const response = await authClient.updateUser({ name: value.name });
      if (response.error) {
        console.error("Error updating user:", response.error);
        toast.add({
          type: "error",
          description: "Failed to update profile information.",
        });
        setLoading(false);
      } else {
        toast.add({
          type: "success",
          description: "Your profile information has been updated.",
        });
        setLoading(false);
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "An unexpected error occurred.",
      });
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[10px] border border-[#e3e5e9] bg-white p-4 dark:border-[#2c2c2c] dark:bg-[#0a0a0a]">
      <h2 className="mb-3 text-sm font-semibold">Personal information</h2>

      <form id="profile-info-form" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <span className="mb-1.5 block text-[12.5px] text-[#6b7280]">
                  Full name
                </span>
                <Input
                  {...field}
                  aria-invalid={fieldState.invalid}
                  className="w-full rounded-md border-[#d7dae0] px-2.5 py-2 text-[13.5px] focus-visible:border-[#1d4f9c] focus-visible:ring-0 dark:border-[#2c2c2c] dark:bg-[#0a0a0a]"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} className="mt-1.5" />
                )}
              </div>
            )}
          />

          <div>
            <span className="mb-1.5 block text-[12.5px] text-[#6b7280]">
              Email address
            </span>
            <Input
              value={email}
              disabled
              readOnly
              className="w-full cursor-not-allowed rounded-md border-[#e3e5e9] bg-[#fafbfc] px-2.5 py-2 text-[13.5px] text-[#6b7280] dark:border-[#2c2c2c] dark:bg-[#141414]"
            />
            <p className="mt-1.5 text-[11.5px] text-[#9ca3af]">
              Your email is used to sign in and cannot be changed here
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-[#e3e5e9] pt-3.5 dark:border-[#2c2c2c]">
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-[#1d4f9c] px-3.5 py-1.5 text-[12.5px] font-medium text-white"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-0.5">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </div>
            ) : (
              "Save changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileInfo;
