"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import type { IProduct } from "@/types/types";

type ProductCardProps = {
  product: IProduct;
  isDrafted: boolean;
  onAdd: (product: IProduct, quantity: number) => void;
};

export function ProductCard({
  product,
  isDrafted,
  onAdd,
}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>{product.name}</CardTitle>
          <Badge variant={isOutOfStock ? "secondary" : "default"}>
            Stock: {product.stock_quantity}
          </Badge>
        </div>
        <CardDescription>{product.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <span className="text-lg font-bold">{formatPrice(product.price)}</span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            disabled={quantity <= 1 || isOutOfStock}
            onClick={() => setQuantity((current) => Math.max(current - 1, 1))}
          >
            -
          </Button>
          <Input
            type="number"
            value={quantity}
            min={1}
            max={product.stock_quantity}
            disabled={isOutOfStock}
            onChange={(event) =>
              setQuantity(
                Math.min(
                  Math.max(Number(event.target.value) || 1, 1),
                  product.stock_quantity,
                ),
              )
            }
            className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <Button
            variant="outline"
            size="icon"
            disabled={quantity >= product.stock_quantity || isOutOfStock}
            onClick={() =>
              setQuantity((current) =>
                Math.min(current + 1, product.stock_quantity),
              )
            }
          >
            +
          </Button>
        </div>
        <Button
          className="w-full"
          disabled={isOutOfStock || isDrafted}
          onClick={() => {
            onAdd(product, quantity);
            toast.success(`${product.name} ditambahkan ke pesanan`);
          }}
        >
          {isOutOfStock
            ? "Stok Habis"
            : isDrafted
              ? "Sudah Dipilih"
              : "Tambah ke Pesanan"}
        </Button>
      </CardContent>
    </Card>
  );
}
