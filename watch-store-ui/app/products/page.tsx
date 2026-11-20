import type { Metadata } from "next";
import ProductListClient from "@/features/products/components/list/ProductListClient";
import { getProducts } from "@/features/products/services/products/product.server.service";
import {DEFAULT_FILTERS, type ProductFilters, type ProductSort} from "@/features/products/types/product.type";
export const metadata: Metadata = {
  title: "Bộ sưu tập đồng hồ — HORLOGE",
  description: "Khám phá bộ sưu tập đồng hồ chính hãng tại HORLOGE.",
};

interface PageProps {
  searchParams: Promise<{
    page?: string;
    keyword?: string;
    categoryId?: string;
    brandId?: string;
    movementType?: string;
    minPrice?: string;
    maxPrice?: string;
    discount?: string;
    inStock?: string;
    sort?: string;
  }>;
}

/** Chuyển tham số URL thành số không âm hợp lệ. */
function parseNumber(value?: string): number | undefined {
  if (!value?.trim()) return undefined;

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

/** Kiểm tra kiểu sắp xếp hợp lệ. */
function parseSort(value?: string): ProductSort {
  const sorts: ProductSort[] = [
    "default",
    "newest",
    "price-asc",
    "price-desc",
    "name-asc",
  ];

  return sorts.includes(value as ProductSort)
    ? (value as ProductSort)
    : DEFAULT_FILTERS.sort;
}

/**
 * Trang danh sách sản phẩm.
 *
 * - Lấy dữ liệu trực tiếp từ Spring Boot.
 * - Nhận bộ lọc, sắp xếp và phân trang qua URL.
 * - Truyền điều kiện lọc cho ProductListClient.
 * - Không sử dụng mock data.
 */
export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  // Phân trang bắt đầu từ 0.
  const parsedPage = Number(params.page ?? "0");
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 0
      ? parsedPage
      : 0;

  const size = 15;

  // Chuyển query params thành bộ lọc sản phẩm.
  const filters: ProductFilters = {
    keyword: params.keyword?.trim() ?? "",
    categoryId: parseNumber(params.categoryId),
    brandId: parseNumber(params.brandId),
    movementType: params.movementType || undefined,
    minPrice: parseNumber(params.minPrice),
    maxPrice: parseNumber(params.maxPrice),
    discount: params.discount === "true",
    inStock: params.inStock === "true",
    sort: parseSort(params.sort),
  };

  // Backend lọc và phân trang trước khi trả dữ liệu.
  const products = await getProducts({
    page,
    size,
    ...filters,
  });

  return (
    <main className="min-h-screen bg-[#faf8f3]">
      <ProductListClient
        initialData={products}
        initialFilters={filters}
      />
    </main>
  );
}