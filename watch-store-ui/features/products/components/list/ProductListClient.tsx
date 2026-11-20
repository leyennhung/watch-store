"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutGrid, List, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import type { ViewMode, ProductSort, ProductListResponse, ProductFilters } from "../../types/product.type";
import ProductCard from "./ProductCard";
import FilterSidebar from "./FilterSidebar";

interface ProductListClientProps {
  initialData: ProductListResponse;
  initialFilters: ProductFilters;
}

/** Tạo URL trang sản phẩm, chỉ thêm các điều kiện thực sự được sử dụng. */
function buildProductUrl(filters: ProductFilters, page = 0): string {
  const query = new URLSearchParams();

  if (page > 0) query.set("page", String(page));

  if (filters.keyword?.trim()) query.set("keyword", filters.keyword.trim());
  if (filters.categoryId != null) query.set("categoryId", String(filters.categoryId));
  if (filters.brandId != null) query.set("brandId", String(filters.brandId));
  if (filters.movementType) query.set("movementType", filters.movementType);
  if (filters.minPrice != null) query.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice != null) query.set("maxPrice", String(filters.maxPrice));
  if (filters.discount) query.set("discount", "true");
  if (filters.inStock) query.set("inStock", "true");

  if (filters.sort !== "default" && filters.sort !== "newest") {
    query.set("sort", filters.sort);
  }

  const search = query.toString();
  return search ? `/products?${search}` : "/products";
}

/**
 * Trang danh sách sản phẩm.
 * - Server Component tải dữ liệu và xử lý phân trang.
 * - Client quản lý Grid/List, bộ lọc và điều hướng URL.
 */
export default function ProductListClient({ initialData, initialFilters }: ProductListClientProps) {
  const router = useRouter();
  const [view, setView] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [keyword, setKeyword] = useState(initialFilters.keyword ?? "");

  const { data: products, page, size, totalElements } = initialData;
  const totalPages = size > 0 ? Math.ceil(totalElements / size) : 0;
  const start = totalElements === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);

  // Cập nhật điều kiện lọc và quay về trang đầu.
  const update = (values: Partial<ProductFilters>) => {
    const next = { ...initialFilters, ...values };
    if (next.minPrice != null && next.maxPrice != null && next.minPrice > next.maxPrice) return;
     router.push(buildProductUrl(next), { scroll: false });
  };

  // Khi xóa bộ lọc: trở về /products.
  const reset = () => {
    setKeyword("");
    router.push("/products");
  };

  // Chuyển trang nhưng vẫn giữ các điều kiện lọc.
  const goToPage = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === page) return;
    router.push(buildProductUrl(initialFilters, nextPage), {scroll: false});
  };

  // Tìm kiếm sản phẩm và giữ lại các bộ lọc hiện tại.
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    update({ keyword: keyword.trim() });
  };

  return (
    <div>
      {/* HERO */}
      <section className="bg-gradient-to-b from-[#f7f2e8] to-[#fbf8f2]">
        <div className="mx-auto max-w-6xl px-6 pb-10 pt-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            ● HORLOGE · Đồng hồ chính hãng
          </p>
          <h1 className="mt-3 font-display text-4xl text-[#0f1f3d] md:text-5xl">Danh sách sản phẩm</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600">
            Khám phá những mẫu đồng hồ tại HORLOGE. Dễ dàng tìm chiếc đồng hồ phù hợp với sở thích và nhu cầu của bạn.
          </p>

          {/* Tìm kiếm sản phẩm */}
          <form onSubmit={handleSearch} className="mt-8 flex overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm kiếm đồng hồ..."
              className="min-w-0 flex-1 px-5 py-4 text-sm text-[#0f1f3d] outline-none" />
            <button type="submit" className="bg-[#0f1f3d] px-5 text-xs font-semibold text-white hover:bg-[#9a7b3c]">
              Tìm kiếm
            </button>
          </form>
        </div>
      </section>

      {/* SIDEBAR + DANH SÁCH SẢN PHẨM */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Sidebar trên desktop */}
        <div className="hidden lg:block">
          <FilterSidebar filters={initialFilters}  update={update} reset={reset} />
        </div>

        {/* Danh sách sản phẩm */}
        <div className="min-w-0">
          {/* Thanh thống kê và công cụ */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3">
            <p className="text-sm font-semibold text-[#0f1f3d]">
              <span className="font-display text-2xl">{totalElements}</span> mẫu đồng hồ
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Mở bộ lọc trên mobile */}
              <button type="button" onClick={() => setShowFilters((prev) => !prev)} aria-expanded={showFilters}
                className="flex h-9 items-center gap-2 rounded-lg border border-stone-200 px-3 lg:hidden">
                <SlidersHorizontal size={15} /> Bộ lọc
              </button>

              {/* Chuyển Grid/List */}
              <div className="flex overflow-hidden rounded-lg border border-stone-200">
                <button type="button" onClick={() => setView("grid")} aria-label="Dạng lưới" aria-pressed={view === "grid"}
                  className={`flex h-9 w-9 items-center justify-center ${view === "grid" ? "bg-[#0f1f3d] text-white" : "text-stone-500 hover:bg-stone-50"}`}>
                  <LayoutGrid size={16} />
                </button>
                <button type="button" onClick={() => setView("list")} aria-label="Dạng danh sách" aria-pressed={view === "list"}
                  className={`flex h-9 w-9 items-center justify-center ${view === "list" ? "bg-[#0f1f3d] text-white" : "text-stone-500 hover:bg-stone-50"}`}>
                  <List size={16} />
                </button>
              </div>

              {/* Sắp xếp sản phẩm */}
              <label className="flex h-9 items-center gap-2 rounded-lg border border-stone-200 px-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Sắp xếp:</span>
                <select value={initialFilters.sort} onChange={(e) => update({ sort: e.target.value as ProductSort })}
                  className="max-w-28 cursor-pointer bg-transparent text-xs text-[#0f1f3d] outline-none">
                  <option value="default">Mặc định</option>
                  <option value="newest">Mới nhất</option>
                  <option value="price-asc">Giá tăng dần</option>
                  <option value="price-desc">Giá giảm dần</option>
                  <option value="name-asc">Tên A-Z</option>
                </select>
              </label>
            </div>
          </div>

          {/* Sidebar trên mobile */}
          {showFilters && (
            <div className="mt-4 lg:hidden">
              <FilterSidebar filters={initialFilters} update={update} reset={reset} />
            </div>
          )}

          {/* Grid/List sản phẩm */}
          {products.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <h2 className="font-display text-xl text-[#0f1f3d]">Không tìm thấy sản phẩm</h2>
              <p className="mt-2 text-sm text-stone-500">Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
              <button type="button" onClick={reset}
                className="mt-5 rounded-lg bg-[#0f1f3d] px-5 py-3 text-xs font-semibold text-white">
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className={`mt-6 grid gap-5 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} variant={view} />
              ))}
            </div>
          )}

          {/* PHÂN TRANG BACKEND */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3">
              <span className="text-xs text-stone-500">
                Hiển thị {start}–{end} trong tổng số {totalElements} sản phẩm
              </span>

              <div className="flex items-center gap-1">
                <button type="button" disabled={page === 0} onClick={() => goToPage(page - 1)} aria-label="Trang trước"
                  className="flex h-8 w-8 items-center justify-center rounded hover:bg-stone-100 disabled:opacity-30">
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index).map((index) => (
                  <button key={index} type="button" onClick={() => goToPage(index)}
                    aria-current={index === page ? "page" : undefined}
                    className={`h-8 min-w-8 rounded px-2 text-xs font-medium ${
                      index === page ? "bg-[#0f1f3d] text-white" : "text-stone-600 hover:bg-stone-100"
                    }`}>
                    {index + 1}
                  </button>
                ))}

                <button type="button" disabled={page >= totalPages - 1} onClick={() => goToPage(page + 1)} aria-label="Trang sau"
                  className="flex h-8 w-8 items-center justify-center rounded hover:bg-stone-100 disabled:opacity-30">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}