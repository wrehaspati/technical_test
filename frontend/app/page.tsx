import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Technical Test - JPT",
  description: "JPT Technical Test",
  keywords: ["Technical Test"],
  authors: [
    { name: "I Gede Reyna Febrian", url: "mailto:gedereyna@gmail.com" },
  ],
  robots: { index: true, follow: true, nocache: false },
};

// Card component with image, title, description, price, and add to cart button
function DisplayCard() {
  return (
    <Card className="relative w-full max-w-sm pt-0">
      <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
      <img
        src="https://avatar.vercel.sh/shadcn1"
        alt="Event cover"
        className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40"
      />
      <CardHeader>
        <CardAction>
          <Badge variant="secondary">Featured</Badge>
        </CardAction>
        <CardTitle>Nama Produk</CardTitle>
        <CardDescription>
          Deskripsi produk yang menarik dan informatif. Lorem ipsum dolor sit
          amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
          labore et dolore magna aliqua.
        </CardDescription>
      </CardHeader>
      <CardFooter className="flex flex-col gap-2">
        <div className="flex w-full items-center justify-between gap-2">
          <span className="flex-1 text-lg font-bold">Rp 100.000</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon">
              -
            </Button>
            <Input
              type="number"
              defaultValue="1"
              className={cn(
                "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                "w-12 text-center",
              )}
            />
            <Button variant="outline" size="icon">
              +
            </Button>
          </div>
        </div>
        <Button className="w-full">Tambah ke Keranjang</Button>
      </CardFooter>
    </Card>
  );
}

export default function Index() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <section className="flex w-full items-start justify-start gap-4">
        <DisplayCard />
        <DisplayCard />
      </section>
    </main>
  );
}
