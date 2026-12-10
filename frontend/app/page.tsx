"use client";

import axios from "axios";
import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { toast } from "sonner";

import { CatalogSection } from "@/components/catalog-section";
import { OrderDraft } from "@/components/order-draft";
import { OrderHistory } from "@/components/order-history";
import { QuickProductForm } from "@/components/quick-product-form";
import { fetcher } from "@/lib/fetcher";
import type {
  IOrder,
  IOrderDraftItem,
  IProduct,
  IUser,
} from "@/types/types";

export default function Index() {
  const { mutate } = useSWRConfig();
  const {
    data: products,
    error: productsError,
    isLoading: productsLoading,
  } = useSWR<IProduct[]>("/api/products", fetcher);
  const {
    data: users,
    error: usersError,
    isLoading: usersLoading,
  } = useSWR<IUser[]>("/api/users", fetcher);
  const {
    data: orders,
    error: ordersError,
    isLoading: ordersLoading,
  } = useSWR<IOrder[]>("/api/orders", fetcher);

  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [draftItems, setDraftItems] = useState<IOrderDraftItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(
    null,
  );

  /**
   * Adds a product to the draft order.
   * @param product 
   * @param quantity 
   */
  const addToDraft = (product: IProduct, quantity: number) => {
    setDraftItems((currentItems) => {
      const existing = currentItems.find(
        (item) => item.product.product_id === product.product_id,
      );

      if (existing) {
        return currentItems.map((item) =>
          item.product.product_id === product.product_id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + quantity,
                  product.stock_quantity,
                ),
              }
            : item,
        );
      }

      return [
        ...currentItems,
        { product, quantity: Math.min(quantity, product.stock_quantity) },
      ];
    });
  };

  /**
   * Sets the quantity of a product in the draft order.
   * @param productId 
   * @param quantity 
   */
  const setDraftQuantity = (productId: number, quantity: number) => {
    setDraftItems((currentItems) =>
      currentItems.map((item) =>
        item.product.product_id === productId
          ? {
              ...item,
              quantity: Math.min(
                Math.max(quantity, 1),
                item.product.stock_quantity,
              ),
            }
          : item,
      ),
    );
  };

  /**
   * Removes a product from the draft order.
   * @param productId 
   */
  const removeDraftItem = (productId: number) => {
    setDraftItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.product_id !== productId,
      ),
    );
  };

  /**
   * Submits the draft order.
   * @returns 
   */
  const submitOrder = async () => {
    if (!selectedUser) {
      toast.error("Pilih customer terlebih dahulu.");
      return;
    }
    if (draftItems.length === 0) {
      toast.error("Tambahkan minimal satu produk.");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("/api/orders", {
        user_id: selectedUser.id,
        items: draftItems.map((item) => ({
          product_id: item.product.product_id,
          quantity: item.quantity,
        })),
      });

      setDraftItems([]);
      await Promise.all([
        mutate("/api/products"),
        mutate("/api/orders"),
      ]);
      toast.success("Pesanan berhasil dibuat.");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (
          error.response?.data as { error?: string } | undefined
        )?.error;
        toast.error(message ?? "Pesanan gagal dibuat.");
      } else {
        toast.error("Pesanan gagal dibuat.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Cancels an order.
   * @param orderId 
   */
  const cancelOrder = async (orderId: number) => {
    setCancellingOrderId(orderId);
    try {
      await axios.post(`/api/orders/${orderId}/cancel`);
      await Promise.all([
        mutate("/api/orders"),
        mutate("/api/products"),
      ]);
      toast.success(`Pesanan #${orderId} berhasil dibatalkan.`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (
          error.response?.data as { error?: string } | undefined
        )?.error;
        toast.error(message ?? "Pesanan gagal dibatalkan.");
      } else {
        toast.error("Pesanan gagal dibatalkan.");
      }
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Refreshes the product and order data.
  const refreshProductData = () =>
    Promise.all([
      mutate("/api/products"),
      mutate("/api/orders"),
    ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 p-8">
      <QuickProductForm
        products={products ?? []}
        onChanged={refreshProductData}
      />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <CatalogSection
          products={products ?? []}
          draftItems={draftItems}
          isLoading={productsLoading}
          error={productsError}
          onAdd={addToDraft}
        />

        <OrderDraft
          users={users ?? []}
          selectedUser={selectedUser}
          usersLoading={usersLoading}
          usersError={usersError}
          draftItems={draftItems}
          isSubmitting={isSubmitting}
          onUserChange={setSelectedUser}
          onQuantityChange={setDraftQuantity}
          onRemove={removeDraftItem}
          onSubmit={submitOrder}
        />
      </section>

      <OrderHistory
        orders={orders ?? []}
        isLoading={ordersLoading}
        error={ordersError}
        cancellingOrderId={cancellingOrderId}
        onCancel={cancelOrder}
      />
    </main>
  );
}
