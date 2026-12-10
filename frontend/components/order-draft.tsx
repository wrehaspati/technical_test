"use client";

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
import { formatPrice } from "@/lib/format";
import type { IOrderDraftItem, IUser } from "@/types/types";

type OrderDraftProps = {
  users: IUser[];
  selectedUser: IUser | null;
  usersLoading: boolean;
  usersError: Error | undefined;
  draftItems: IOrderDraftItem[];
  isSubmitting: boolean;
  onUserChange: (user: IUser | null) => void;
  onQuantityChange: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onSubmit: () => void;
};

export function OrderDraft({
  users,
  selectedUser,
  usersLoading,
  usersError,
  draftItems,
  isSubmitting,
  onUserChange,
  onQuantityChange,
  onRemove,
  onSubmit,
}: OrderDraftProps) {
  // Calculate the total price of the draft order.
  const total = draftItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Pesanan Baru</CardTitle>
        <CardDescription>
          Pilih customer dan tinjau produk sebelum submit.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-2">
          <span className="text-sm font-medium">Customer</span>
          {usersLoading && <p className="text-sm">Memuat customer...</p>}
          {usersError && (
            <p className="text-sm text-red-500">
              Daftar customer tidak dapat dimuat.
            </p>
          )}
          <Combobox
            items={users}
            value={selectedUser}
            onValueChange={onUserChange}
            itemToStringLabel={(user) => user.name}
          >
            <ComboboxInput placeholder="Pilih customer" />
            <ComboboxContent>
              <ComboboxEmpty>Customer tidak ditemukan.</ComboboxEmpty>
              <ComboboxList>
                {(user) => (
                  <ComboboxItem key={user.id} value={user}>
                    {user.name} - {user.email}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        {draftItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada produk dipilih.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {draftItems.map((item) => (
              <div
                key={item.product.product_id}
                className="flex items-start justify-between gap-3 border-b pb-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.product.price)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      onQuantityChange(
                        item.product.product_id,
                        item.quantity - 1,
                      )
                    }
                  >
                    -
                  </Button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={item.quantity >= item.product.stock_quantity}
                    onClick={() =>
                      onQuantityChange(
                        item.product.product_id,
                        item.quantity + 1,
                      )
                    }
                  >
                    +
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(item.product.product_id)}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t pt-4">
          <span className="font-bold">Total</span>
          <span className="text-lg font-bold">{formatPrice(total)}</span>
        </div>
        <Button
          className="w-full"
          onClick={onSubmit}
          disabled={isSubmitting || !selectedUser || draftItems.length === 0}
        >
          {isSubmitting ? "Memproses..." : "Buat Pesanan"}
        </Button>
      </CardContent>
    </Card>
  );
}
