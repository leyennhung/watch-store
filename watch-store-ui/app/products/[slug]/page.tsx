import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { productServerService } from '@/features/products/services/products/product.server.service';
import { ApiError } from '@/lib/http/http-client';
import ProductDetailClient from '@/features/products/components/detail/ProductDetailClient';
import ProductDescription from '@/features/products/components/detail/ProductDescription';
import Related from '../../../features/products/components/detail/Related';
import Reviews from '@/features/products/components/detail/Reviews';

type PageProps = {
  params: Promise<{ slug: string }>;
};

// Lấy dữ liệu sản phẩm từ api json
async function getProduct(slug: string) {
  try {
    return await productServerService.getBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    if (error instanceof ApiError && error.status === 401) {
      const next = `/products/${encodeURIComponent(slug)}`;

      redirect(`/session/refresh?next=${encodeURIComponent(next)}`);
    }

    throw error;
  }
}

// SEO theo dữ liệu sản phẩm
export async function generateMetadata({params,}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let product;
  try {
    product = await getProduct(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const next = `/products/${encodeURIComponent(slug)}`;
      redirect(`/session/refresh?next=${encodeURIComponent(next)}`);
    }
    throw error;
  }

  if (!product) {notFound();}

  return {
    title: `${product.name} | WINNIEE`,
    description:
      product.shortDescription ??
      product.description ??
      `Khám phá ${product.name} tại WINNIEE.`,
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) { notFound();}

  return (
    <main className="bg-[#faf8f3] text-[#0f1f3d]">

      {/* 1. KHU VỰC SẢN PHẨM */}
      <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:py-12">
        {/* Breadcrumb */}
        <div className="mb-6 text-xs text-stone-500">
          <Link href="/" className="hover:text-[#9a7b3c]">
            Trang chủ
          </Link>
          <span className="mx-2">/</span>
          <span>{product.categories?.[0]?.name ?? 'Sản phẩm'}</span>
          <span className="mx-2">/</span>
          <span className="text-[#0f1f3d]">{product.name}</span>
        </div>

        {/* Infor */}
        <ProductDetailClient product={product} />
        
      </section>

      {/* 2. CHI TIẾT CẤU TẠO VÀ KÍCH THƯỚC */}
      <section className="bg-[#f3f0e9] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-8 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a7b3c]">
              Thông số sản phẩm
            </p>

            <h2 className="mt-2 font-display text-2xl md:text-3xl">
              Chi Tiết Cấu Tạo & Kích Thước
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Thông tin kỹ thuật chi tiết của {product.name}
            </p>
          </div>

          <div className="rounded-xl border border-stone-100 bg-white p-5 md:p-8">
            <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
              {(product.specifications ?? []).map((spec) => {
                const value = spec.valueText ??
                    (spec.valueNumber != null
                      ? `${spec.valueNumber}${spec.unit ? ` ${spec.unit}` : ''}`
                      : 'Đang cập nhật');

                return (
                  <div
                    key={spec.id}
                    className="flex items-start justify-between gap-4 border-b border-stone-100 py-3 text-xs md:text-sm"
                  >
                    <span className="text-stone-500">
                      {spec.name}
                    </span>

                    <span className="text-right font-medium text-[#0f1f3d]">
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>

           {product.warranty && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#e8dfce] bg-[#faf8f3] px-4 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efe7d6]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-5 w-5 text-[#9a7b3c]"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m9 12 2 2 4-4"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[#0f1f3d]">
                  Chính sách bảo hành:
                </span>
                <span className="text-sm font-bold text-[#9a7b3c]">
                  {product.warranty.duration}{' '}
                  {product.warranty.unit === 'YEAR'
                    ? 'năm'
                    : product.warranty.unit === 'MONTH'
                      ? 'tháng'
                      : ''}
                </span>
              </div>
            </div>
          )}
          </div>
        </div>
      </section>

      {/* 3. GIỚI THIỆU BỘ MÁY */}
      {/* <MovementSection p={product} /> */}

      {/* 4. DESCRIPTION */}
    <ProductDescription product={product} />

      {/* 5. ĐÁNH GIÁ SẢN PHẨM */}
      <Reviews key={slug} slug={slug} />

      {/* 6. SẢN PHẨM TƯƠNG TỰ */}
      {/*
        Tạm thời chưa render Related.
        Cần API danh sách sản phẩm tương tự và DTO riêng
        trước khi thay dữ liệu mock bằng dữ liệu thật.
      */}
      {/* <Related /> */}

    </main>
  );
}
