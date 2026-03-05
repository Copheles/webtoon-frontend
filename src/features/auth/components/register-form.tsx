import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegisterMutation } from "@/features/auth/auth.hooks";
import {
  type RegisterFormValues,
  registerFormSchema,
} from "@/features/auth/auth.schemas";
import { toApiClientError } from "@/lib/api-client";

type RegisterFormProps = {
  redirectTo: string;
};

export function RegisterForm({ redirectTo }: RegisterFormProps) {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      email: "",
      name: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await registerMutation.mutateAsync({
      email: values.email,
      name: values.name?.trim() ? values.name.trim() : undefined,
      password: values.password,
    });
    navigate(redirectTo, { replace: true });
  });

  const formError = registerMutation.isError
    ? toApiClientError(registerMutation.error).message
    : null;

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {formError && (
        <Alert className="border-destructive/50 bg-destructive/5">
          <AlertTitle>Registration failed</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          {...form.register("email")}
        />
        <p className="text-xs text-destructive">{form.formState.errors.email?.message}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-name">Display name (optional)</Label>
        <Input id="register-name" type="text" autoComplete="name" {...form.register("name")} />
        <p className="text-xs text-destructive">{form.formState.errors.name?.message}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-password">Password</Label>
        <Input
          id="register-password"
          type="password"
          autoComplete="new-password"
          {...form.register("password")}
        />
        <p className="text-xs text-destructive">{form.formState.errors.password?.message}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-confirm-password">Confirm password</Label>
        <Input
          id="register-confirm-password"
          type="password"
          autoComplete="new-password"
          {...form.register("confirmPassword")}
        />
        <p className="text-xs text-destructive">
          {form.formState.errors.confirmPassword?.message}
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
