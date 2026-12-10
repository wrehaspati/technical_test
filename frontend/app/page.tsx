"use client";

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
import { fetcher } from "@/lib/fetcher";
import { useCart } from "@/lib/cart-context";
import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import type { IProduct } from "@/types/types";

function DisplayCard({ product }: { product: IProduct }) {
  const { items, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const isInCart = items.some(
    (item) => item.product.product_id === product.product_id,
  );

  const changeQuantity = (amount: number) => {
    setQuantity((current) =>
      Math.min(Math.max(current + amount, 1), product.stock_quantity),
    );
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);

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
        <CardTitle>{product.name}</CardTitle>
        <CardDescription>{product.description}</CardDescription>
      </CardHeader>
      <CardFooter className="flex flex-col gap-2">
        <div className="flex w-full items-center justify-between gap-2">
          <span className="flex-1 text-lg font-bold">
            {formatPrice(product.price)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => changeQuantity(-1)}
              disabled={quantity <= 1}
            >
              -
            </Button>
            <Input
              type="number"
              value={quantity}
              min={1}
              max={product.stock_quantity}
              onChange={(event) =>
                setQuantity(
                  Math.min(
                    Math.max(Number(event.target.value) || 1, 1),
                    product.stock_quantity,
                  ),
                )
              }
              className={cn(
                "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                "w-12 text-center",
              )}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => changeQuantity(1)}
              disabled={quantity >= product.stock_quantity}
            >
              +
            </Button>
          </div>
        </div>
        <Button
          className="w-full"
          disabled={product.stock_quantity < 1 || isInCart}
          onClick={() => {
            addItem(product, quantity);
            toast.success(`${product.name} ditambahkan ke keranjang`);
          }}
        >
          {isInCart
            ? "Sudah di Keranjang"
            : product.stock_quantity < 1
            ? "Stok Habis"
            : "Tambah ke Keranjang"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function Index() {
  const { data: products, error, isLoading } =
    useSWR<IProduct[]>("/api/products", fetcher);

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <section className="flex w-full flex-wrap items-start justify-start gap-4">
        {isLoading && <p>Memuat produk...</p>}
        {error && (
          <p className="text-sm text-red-500">
            Produk tidak dapat dimuat. Pastikan backend berjalan.
          </p>
        )}
        {products?.map((product) => (
          <DisplayCard key={product.product_id} product={product} />
        ))}
      </section>
    </main>
  );
}
