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
import { useRouter } from "next/navigation";

export function Navbar() {
const router = useRouter();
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
            <div className="p-4">{/* Content here */}</div>
            <DrawerFooter>
              <Button>Submit</Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Button
          variant="outline"
          className="text-black border-white hover:bg-white hover:text-sky-800"
          onClick={()=>{router.push("/login")}}
        >
          Masuk / Buat Akun
        </Button>
      </div>
    </nav>
  );
}
