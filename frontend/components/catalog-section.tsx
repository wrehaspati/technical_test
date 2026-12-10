import { ProductCard } from "@/components/product-card";
import type { IOrderDraftItem, IProduct } from "@/types/types";

type CatalogSectionProps = {
  products: IProduct[];
  draftItems: IOrderDraftItem[];
  isLoading: boolean;
  error: Error | undefined;
  onAdd: (product: IProduct, quantity: number) => void;
};

export function CatalogSection({
  products,
  draftItems,
  isLoading,
  error,
  onAdd,
}: CatalogSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">Catalog & Create Order</h1>
        <p className="text-sm text-muted-foreground">
          Pilih customer, tentukan jumlah produk, lalu buat pesanan.
        </p>
      </div>

      {isLoading && <p>Memuat produk...</p>}
      {error && (
        <p className="text-sm text-red-500">
          Produk tidak dapat dimuat. Pastikan backend berjalan.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product.product_id}
            product={product}
            isDrafted={draftItems.some(
              (item) => item.product.product_id === product.product_id,
            )}
            onAdd={onAdd}
          />
        ))}
      </div>
    </div>
  );
}
