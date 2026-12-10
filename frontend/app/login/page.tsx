"use client";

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
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import useSWR from "swr";
import { z } from "zod";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { fetcher } from "@/lib/fetcher";
import { useRouter } from "next/navigation";
import type { IUser } from "@/types/types";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [authMessage, setAuthMessage] = useState("");
  const [authStatus, setAuthStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const {
    data: users,
    error,
    isLoading,
  } = useSWR<IUser[], Error>("/api/users", fetcher);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "password",
    },
  });

  const handleLogin = async (values: LoginValues) => {
    setAuthStatus("idle");
    setAuthMessage("");
    try {
      const response = await axios.post<IUser>("/api/login", {
        email: values.email,
        password: values.password,
      });
      localStorage.setItem("loggedInUser", JSON.stringify(response.data));
      window.dispatchEvent(new Event("auth-change"));
      setAuthStatus("success");
      setAuthMessage(`Welcome, ${response.data.name}!`);
      router.push("/");
    } catch (loginError) {
      setAuthStatus("error");
      if (axios.isAxiosError(loginError)) {
        const message = (
          loginError.response?.data as { error?: string } | undefined
        )?.error;
        setAuthMessage(message ?? "Email or password is incorrect.");
      } else {
        setAuthMessage("Unable to log in. Please try again.");
      }
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <section className="flex w-full items-start justify-start gap-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Login to your account</CardTitle>
            <CardDescription>
              Enter your email below to login to your account
            </CardDescription>
            <CardAction>
              <Button variant="link" disabled>
                Sign Up
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form id="login-form" onSubmit={form.handleSubmit(handleLogin)}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Combobox items={users}>
                    <ComboboxInput
                      placeholder="Email"
                      autoComplete="new-password"
                      {...form.register("email")}
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>Tidak ditemukan.</ComboboxEmpty>
                      <ComboboxList>
                        {(users) => (
                          <ComboboxItem key={users.email} value={users.email}>
                            {users.email}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.email.message}
                    </p>
                  )}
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
                {error && (
                  <p className="text-sm text-red-500">
                    Unable to load users. Check that the backend is running.
                  </p>
                )}
                {authMessage && (
                  <p
                    className={
                      authStatus === "success"
                        ? "text-sm text-green-600"
                        : "text-sm text-red-500"
                    }
                  >
                    {authMessage}
                  </p>
                )}
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button
              type="submit"
              form="login-form"
              className="w-full"
              disabled={
                isLoading || Boolean(error) || form.formState.isSubmitting
              }
            >
              {isLoading
                ? "Loading..."
                : form.formState.isSubmitting
                  ? "Logging in..."
                  : "Login"}
            </Button>
            <Button variant="outline" className="w-full" disabled>
              Other Login Options
            </Button>
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
