"use client";

import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { IProduct } from "@/types/types";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Nama produk wajib diisi."),
  description: z.string().trim(),
  price: z.number().min(0, "Harga tidak boleh negatif."),
  stock_quantity: z
    .number()
    .int("Stock harus berupa bilangan bulat.")
    .min(0, "Stock tidak boleh negatif."),
});

type CreateProductValues = z.infer<typeof createProductSchema>;

const restockSchema = z.object({
  stock_quantity: z
    .number()
    .int("Stock harus berupa bilangan bulat.")
    .min(0, "Stock tidak boleh negatif."),
});

type RestockValues = z.infer<typeof restockSchema>;

type QuickProductFormProps = {
  products: IProduct[];
  onChanged: () => Promise<unknown>;
};

export function QuickProductForm({
  products,
  onChanged,
}: QuickProductFormProps) {
  const [mode, setMode] = useState<"create" | "restock">("create");
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);

  // Form for creating a new product.
  const createForm = useForm<CreateProductValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stock_quantity: 0,
    },
  });

  // Form for restocking an existing product.
  const restockForm = useForm<RestockValues>({
    resolver: zodResolver(restockSchema),
    defaultValues: {
      stock_quantity: 0,
    },
  });

  /**
   * Submits the create product form.
   * @param values 
   */
  const submitCreate = async (values: CreateProductValues) => {
    try {
      await axios.post("/api/products", values);
      createForm.reset();
      await onChanged();
      toast.success("Produk baru berhasil ditambahkan.");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (
          error.response?.data as { error?: string } | undefined
        )?.error;
        toast.error(message ?? "Produk gagal ditambahkan.");
      } else {
        toast.error("Produk gagal ditambahkan.");
      }
    }
  };

  /**
   * Submits the restock form.
   * @param values 
   */
  const submitRestock = async (values: RestockValues) => {
    if (!selectedProduct) {
      toast.error("Pilih produk yang ingin di-restock.");
      return;
    }

    try {
      await axios.patch(`/api/products/${selectedProduct.product_id}`, {
        stock_quantity: values.stock_quantity,
      });
      await onChanged();
      toast.success(`Stock ${selectedProduct.name} berhasil diperbarui.`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (
          error.response?.data as { error?: string } | undefined
        )?.error;
        toast.error(message ?? "Stock gagal diperbarui.");
      } else {
        toast.error("Stock gagal diperbarui.");
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Quick Product</CardTitle>
            <CardDescription>
              Tambah produk baru atau ubah stock yang tersedia.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "create" ? "default" : "outline"}
              onClick={() => setMode("create")}
            >
              Create
            </Button>
            <Button
              type="button"
              variant={mode === "restock" ? "default" : "outline"}
              onClick={() => setMode("restock")}
            >
              Restock
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {mode === "create" ? (
          <form
            className="grid gap-4 md:grid-cols-2"
            onSubmit={createForm.handleSubmit(submitCreate)}
          >
            <div className="grid gap-2">
              <Label htmlFor="product-name">Nama Produk</Label>
              <Input
                id="product-name"
                placeholder="Nama produk"
                {...createForm.register("name")}
              />
              {createForm.formState.errors.name && (
                <p className="text-sm text-red-500">
                  {createForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-price">Harga</Label>
              <Input
                id="product-price"
                type="number"
                min={0}
                step="100"
                {...createForm.register("price", { valueAsNumber: true })}
              />
              {createForm.formState.errors.price && (
                <p className="text-sm text-red-500">
                  {createForm.formState.errors.price.message}
                </p>
              )}
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="product-description">Deskripsi</Label>
              <Textarea
                id="product-description"
                placeholder="Deskripsi produk"
                {...createForm.register("description")}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-stock">Stock Awal</Label>
              <Input
                id="product-stock"
                type="number"
                min={0}
                {...createForm.register("stock_quantity", {
                  valueAsNumber: true,
                })}
              />
              {createForm.formState.errors.stock_quantity && (
                <p className="text-sm text-red-500">
                  {createForm.formState.errors.stock_quantity.message}
                </p>
              )}
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                className="w-full"
                disabled={createForm.formState.isSubmitting}
              >
                {createForm.formState.isSubmitting
                  ? "Menambahkan..."
                  : "Tambah Produk"}
              </Button>
            </div>
          </form>
        ) : (
          <form
            className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem_auto]"
            onSubmit={restockForm.handleSubmit(submitRestock)}
          >
            <div className="grid gap-2">
              <Label>Produk</Label>
              <Combobox
                items={products}
                value={selectedProduct}
                onValueChange={(product) => {
                  setSelectedProduct(product);
                  restockForm.setValue(
                    "stock_quantity",
                    product?.stock_quantity ?? 0,
                  );
                }}
                itemToStringLabel={(product) => product.name}
              >
                <ComboboxInput placeholder="Pilih produk" />
                <ComboboxContent>
                  <ComboboxEmpty>Produk tidak ditemukan.</ComboboxEmpty>
                  <ComboboxList>
                    {(product) => (
                      <ComboboxItem key={product.product_id} value={product}>
                        {product.name} - Stock {product.stock_quantity}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="restock-quantity">Stock Baru</Label>
              <Input
                id="restock-quantity"
                type="number"
                min={0}
                {...restockForm.register("stock_quantity", {
                  valueAsNumber: true,
                })}
              />
              {restockForm.formState.errors.stock_quantity && (
                <p className="text-sm text-red-500">
                  {restockForm.formState.errors.stock_quantity.message}
                </p>
              )}
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                disabled={
                  !selectedProduct || restockForm.formState.isSubmitting
                }
              >
                {restockForm.formState.isSubmitting
                  ? "Memproses..."
                  : "Update Stock"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
