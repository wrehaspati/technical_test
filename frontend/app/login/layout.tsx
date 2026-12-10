import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SIKOMPLIT - Halaman Login",
  description: "Masuk ke akun SIKOMPLIT",
};

export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
