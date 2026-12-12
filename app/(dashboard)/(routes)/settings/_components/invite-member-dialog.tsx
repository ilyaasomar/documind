import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { sendInvitation } from "@/lib/send-invitation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

const formSchema = z.object({
  email: z.email("Please enter a valid email address."),
});

export function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await sendInvitation(data.email);
      if (response?.error) {
        setError(response.error);
        return;
      }
      form.reset();
      onOpenChange?.(false); // close the dialog
      toast.add({
        type: "success",
        description: `Invitation sent to ${data.email}`,
      });
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form id="invite-member-form" onSubmit={form.handleSubmit(onSubmit)}>
        {/* <DialogTrigger
          render={<Button variant="outline">Invite Member</Button>}
        /> */}
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Member</DialogTitle>
            <DialogDescription>
              Enter the email address of the person you want to invite.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="invite-form-email">Email</FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id="invite-form-email"
                    aria-invalid={fieldState.invalid}
                    placeholder="member@company.com"
                    autoComplete="on"
                    disabled={loading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                  {error && (
                    <FieldError
                      errors={[{ message: error }]}
                      className="mt-1.5"
                    />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <DialogClose
              render={
                <Button variant="outline" className="cursor-pointer">
                  Cancel
                </Button>
              }
            />
            <Button
              type="submit"
              form="invite-member-form"
              className="cursor-pointer"
            >
              Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
