"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { IOrder } from "@/types/types";

type OrderHistoryProps = {
  orders: IOrder[];
  isLoading: boolean;
  error: Error | undefined;
  cancellingOrderId: number | null;
  onCancel: (orderId: number) => void;
};

export function OrderHistory({
  orders,
  isLoading,
  error,
  cancellingOrderId,
  onCancel,
}: OrderHistoryProps) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-bold">Order History</h2>
        <p className="text-sm text-muted-foreground">
          Riwayat pesanan beserta detail item dan statusnya.
        </p>
      </div>

      {isLoading && <p>Memuat riwayat pesanan...</p>}
      {error && (
        <p className="text-sm text-red-500">
          Riwayat pesanan tidak dapat dimuat.
        </p>
      )}
      {!isLoading && orders.length === 0 && (
        <p className="text-sm text-muted-foreground">Belum ada pesanan.</p>
      )}

      <div className="grid gap-4">
        {orders.map((order) => (
          <Card key={order.order_id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>Pesanan #{order.order_id}</CardTitle>
                  <CardDescription>
                    {order.user?.name ?? `Customer #${order.user_id}`}
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    order.status === "cancelled" ? "secondary" : "default"
                  }
                >
                  {order.status === "cancelled" ? "CANCELLED" : "COMPLETED"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between text-sm">
                <span>
                  {order.items?.reduce(
                    (total, item) => total + item.quantity,
                    0,
                  ) ?? 0}{" "}
                  item
                </span>
                <span className="font-bold">
                  {formatPrice(order.total_price)}
                </span>
              </div>
              <details className="rounded-md border p-3">
                <summary className="cursor-pointer font-medium">
                  Lihat detail item
                </summary>
                <div className="mt-3 flex flex-col gap-2">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span>
                        {item.product?.name ?? `Produk #${item.product_id}`}
                      </span>
                      <span>
                        {item.quantity} x {formatPrice(item.unit_price)}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
              {order.status !== "cancelled" && (
                <Button
                  variant="destructive"
                  className="w-full"
                  disabled={cancellingOrderId === order.order_id}
                  onClick={() => onCancel(order.order_id)}
                >
                  {cancellingOrderId === order.order_id
                    ? "Memproses..."
                    : "Cancel Order"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
