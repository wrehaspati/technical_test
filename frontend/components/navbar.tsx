"use client";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ShoppingCart, TriangleExclamationPoint, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import { useSWRConfig } from "swr";
import { useCart } from "@/lib/cart-context";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { mutate } = useSWRConfig();
  const { items, setQuantity, removeItem, clearCart } = useCart();
  const [orderMessage, setOrderMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [auth, setAuth] = useState<string | null>(null);

  useEffect(() => {
    setAuth(localStorage.getItem("loggedInUser"));
  }, [pathname]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);

  const submitOrder = async () => {
    setOrderMessage("");

    if (!auth) {
      router.push("/login");
      return;
    }

    if (items.length === 0) {
      setOrderMessage("Keranjang masih kosong.");
      return;
    }

    let user: { id: number };
    try {
      user = JSON.parse(auth);
    } catch {
      localStorage.removeItem("loggedInUser");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("/api/orders", {
        user_id: user.id,
        items: items.map((item) => ({
          product_id: item.product.product_id,
          quantity: item.quantity,
        })),
      });
      clearCart();
      await mutate("/api/products");
      setOrderMessage("Pesanan berhasil dibuat.");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (
          error.response?.data as { error?: string } | undefined
        )?.error;
        setOrderMessage(message ?? "Pesanan gagal dibuat.");
      } else {
        setOrderMessage("Pesanan gagal dibuat.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  return (
    <nav className="bg-sky-800 text-white p-4 px-24 flex items-center justify-between">
      <Link href="/">
        <h1 className="text-2xl font-bold">JPT Technical Test</h1>
      </Link>
      <div className="flex items-center gap-4">
        <Drawer swipeDirection="right">
          <DrawerTrigger render={<Button variant="outline" size="icon" />}>
            <ShoppingCart color="black" />
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="flex items-start gap-8">
              <div className="flex items-center gap-2 justify-between w-full">
                <DrawerClose render={<Button variant="outline" />}>
                  <X data-icon="inline-start" /> Tutup
                </DrawerClose>
                <DrawerClose render={<Button variant="destructive" />}>
                  <TriangleExclamationPoint data-icon="inline-start" /> Laporkan
                  Masalah
                </DrawerClose>
              </div>
              <div className="pt-4">
                <DrawerTitle>Keranjang</DrawerTitle>
                <DrawerDescription>
                  Pastikan semua item yang ingin dibeli sudah ada di keranjang
                  sebelum melanjutkan ke pembayaran.
                </DrawerDescription>
              </div>
            </DrawerHeader>
              <div className="p-4">
                {items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Keranjang masih kosong.
                  </p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {items.map((item) => (
                      <div
                        key={item.product.product_id}
                        className="flex items-center justify-between gap-4 border-b pb-4"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">{item.product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.product.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              setQuantity(
                                item.product.product_id,
                                item.quantity - 1,
                              )
                            }
                            disabled={item.quantity <= 1}
                          >
                            -
                          </Button>
                          <span className="w-6 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              setQuantity(
                                item.product.product_id,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              item.quantity >= item.product.stock_quantity
                            }
                          >
                            +
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.product.product_id)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </div>
                    ))}
                    <p className="text-right text-lg font-bold">
                      Total: {formatPrice(total)}
                    </p>
                  </div>
                )}
                {orderMessage && (
                  <p className="mt-4 text-sm">{orderMessage}</p>
                )}
              </div>
            <DrawerFooter>
                <Button
                  onClick={submitOrder}
                  disabled={isSubmitting || items.length === 0}
                >
                  {isSubmitting ? "Memproses..." : "Submit"}
                </Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        {auth ? (
          <Button
            variant="outline"
            className="text-black border-white hover:bg-white hover:text-sky-800"
            onClick={() => {
              localStorage.removeItem("loggedInUser");
              setAuth(null);
              router.push("/");
            }}
          >
            Keluar
          </Button>
        ) : (
          <Button
            variant="outline"
            className="text-black border-white hover:bg-white hover:text-sky-800"
            onClick={() => router.push("/login")}
          >
            Masuk / Buat Akun
          </Button>
        )}
      </div>
    </nav>
  );    
}
