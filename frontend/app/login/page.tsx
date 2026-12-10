import { LoginCard } from "@/components/login-card";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <section className="flex w-full items-start justify-start gap-4">
        <LoginCard />
      </section>
    </main>
  );
}