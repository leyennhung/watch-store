"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { formatVND } from "@/lib/format";
import { categoryService } from "@/features/products/services/category/category.service";
import { brandService } from "@/features/products/services/brand/brand.service";
import { movementCategory } from "@/features/products/services/movement/movement.service";
import type { Category, Brand, Movement } from "@/features/products/types/product.type";
import type { ProductFilters } from "../../types/product.type";
import PriceRangeSlider from "./PriceRangeSlider";

interface Props {
  filters: ProductFilters;
  update: (values: Partial<ProductFilters>) => void;
  reset: () => void;
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-stone-200 py-5 first:border-t-0 first:pt-0">
    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">{title}</p>
    {children}
  </div>
);

const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) => (
  <label className="flex min-h-8 cursor-pointer items-center gap-2 py-1.5 text-xs text-stone-700">
    <input type="checkbox" checked={checked} onChange={onChange} className="h-3.5 w-3.5 accent-[#9a7b3c]" />
    <span className="flex-1">{label}</span>
  </label>
);

/** Sidebar load danh mục, thương hiệu và bộ máy . */
export default function FilterSidebar({ filters: f, update, reset }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Tải dữ liệu bộ lọc một lần khi component được mount.
  useEffect(() => {
    let active = true;

    const loadFilters = async () => {
      try {
        setLoading(true);
        setError(false);

        const [categoryData, brandData, movementData] = await Promise.all([
          categoryService.getCategories(),
          brandService.getBrands(),
          movementCategory.getMovements(),
        ]);

        if (!active) return;
        setCategories(categoryData);
        setBrands(brandData);
        setMovements(movementData);
      } catch (err) {
        console.error("Không thể tải bộ lọc sản phẩm:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFilters();
    return () => { active = false; };
  }, []);

  // Lấy các loại bộ máy duy nhất từ danh sách API.
  const movementTypes = useMemo(
    () => [...new Set(movements.map((m) => m.type).filter(Boolean))],
    [movements],
  );

  return (
    <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:self-start">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg text-[#0f1f3d]">Bộ lọc sản phẩm</h2>
        <button type="button" onClick={reset}
          className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c] hover:underline">
          Xóa bộ lọc
        </button>
      </div>

      {loading && <p className="py-4 text-xs text-stone-400">Đang tải bộ lọc...</p>}
      {error && <p className="py-4 text-xs text-red-500">Không thể tải danh sách bộ lọc.</p>}

      {!loading && !error && (
        <>
          {/* Danh mục */}
          <Group title="Danh mục">
            <div className="max-h-40 overflow-y-auto pr-1">
            <Check label="Tất cả danh mục" checked={f.categoryId == null}
              onChange={() => update({ categoryId: undefined })} />
            {categories.map((category) => (
              <Check key={category.id} label={category.name} checked={f.categoryId === category.id}
                onChange={() => update({ categoryId: f.categoryId === category.id ? undefined : category.id })} />
            ))}
            </div>
          </Group>

          {/* Thương hiệu */}
          <Group title="Thương hiệu">
            <div className="max-h-40 overflow-y-auto pr-1">
              <Check label="Tất cả thương hiệu" checked={f.brandId == null}
                onChange={() => update({ brandId: undefined })} />
              {brands.map((brand) => (
                <Check key={brand.id} label={brand.name} checked={f.brandId === brand.id}
                  onChange={() => update({ brandId: f.brandId === brand.id ? undefined : brand.id })} />
              ))}
            </div>
          </Group>

          {/* Loại bộ máy */}
          <Group title="Loại bộ máy">
            <div className="max-h-40 overflow-y-auto pr-1">
            <Check label="Tất cả bộ máy" checked={!f.movementType}
              onChange={() => update({ movementType: undefined })} />
            {movementTypes.map((type) => (
              <Check key={type} label={type} checked={f.movementType === type}
                onChange={() => update({ movementType: f.movementType === type ? undefined : type })} />
            ))}
            </div>
          </Group>
        </>
      )}

      {/* Khoảng giá */}
        <Group title="Khoảng giá">
        <PriceRangeSlider
            key={`${f.minPrice ?? "min"}-${f.maxPrice ?? "max"}`}
            minPrice={f.minPrice}
            maxPrice={f.maxPrice}
            onChange={(minPrice, maxPrice) =>
            update({ minPrice, maxPrice })
            }
        />
        </Group>

      {/* Khuyến mãi và tồn kho */}
      <Group title="Khuyến mãi">
        <Check label="Đang giảm giá" checked={f.discount} onChange={() => update({ discount: !f.discount })} />
      </Group>
      <Group title="Tình trạng hàng">
        <Check label="Chỉ hiển thị còn hàng" checked={f.inStock} onChange={() => update({ inStock: !f.inStock })} />
      </Group>
    </aside>
  );
}