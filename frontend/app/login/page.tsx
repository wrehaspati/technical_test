"use client";

import { LoginCard } from "@/components/login-card";
import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import z from "zod";
import useSWR from "swr";

const FormSchema = z.object({
  email: z.email().min(2, {
    message: "Email must be at least 2 characters.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
});


const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function LoginPage() {
  const { data, error, isLoading } = useSWR(`localhost:8080/api/users/`, fetcher);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "password",
    },
  });

  console.log("Fetched data:", data);

  const handleLogin: SubmitHandler<z.infer<typeof FormSchema>> = (values) => {
    console.log("Login submitted:", values);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <section className="flex w-full items-start justify-start gap-4">
        <LoginCard form={form} onLogin={handleLogin} />
      </section>
    </main>
  );
}
