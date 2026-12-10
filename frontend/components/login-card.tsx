"use client"

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IUserLogin } from "@/types/user";
import {
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"


type LoginCardProps = {
  form: UseFormReturn<IUserLogin>;
  onLogin: SubmitHandler<IUserLogin>;
};

const users = [
    "user1@example.com",
    "user2@example.com",
    "user3@example.com"
];

export function LoginCard({ form, onLogin }: LoginCardProps) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>
        <CardAction>
          <Button variant="link" disabled>Sign Up</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form id="login-form" onSubmit={form.handleSubmit(onLogin)}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Combobox items={users}>
                <ComboboxInput placeholder="Email" autoComplete="new-password" {...form.register("email")} />
                <ComboboxContent>
                  <ComboboxEmpty>Tidak ditemukan.</ComboboxEmpty>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem key={item} value={item}>
                        {item}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button type="submit" form="login-form" className="w-full">
          Login
        </Button>
        <Button variant="outline" className="w-full" disabled>
          Other Login Options
        </Button>
      </CardFooter>
    </Card>
  );
}
