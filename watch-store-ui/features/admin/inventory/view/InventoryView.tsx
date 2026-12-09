
// 'use client';
// import { useCallback, useEffect, useState } from 'react';
// import InventoryStats from '@/components/admin/inventory/InventoryStats';
// import InventoryProductsTable from '@/features/admin/inventory/components/InventoryProductsTable';
// import { getInventoryProducts } from '@/features/admin/inventory/service/inventory.service';
// import type { InventoryProduct } from '@/features/admin/inventory/type/inventory.type';

// type Props = {
//   onView: (product: InventoryProduct) => void;
//   onReceive: (product: InventoryProduct) => void;
// };

// export default function InventoryView({
//   onView,
//   onReceive,
// }: Props) {
//   const [products, setProducts] = useState<InventoryProduct[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   const [page, setPage] = useState(0);
//   const [size] = useState(20);
//   const [totalElements, setTotalElements] = useState(0);

//   const loadProducts = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError('');

//       const response = await getInventoryProducts(page, size);

//       setProducts(response.data);
//       setTotalElements(response.totalElements);
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : 'Không thể tải dữ liệu kho hàng.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [page, size]);

// //   useEffect(() => {
// //     loadProducts();
// //   }, [loadProducts]);

//   const totalPages = Math.ceil(totalElements / size);

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <h2 className="font-serif text-2xl text-[#0f1f3d]">
//             Tồn kho hiện tại
//           </h2>
//           <p className="mt-1 text-xs text-stone-500">
//             Theo dõi số lượng tồn kho theo sản phẩm và biến thể.
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={loadProducts}
//           disabled={loading}
//           className="rounded-md border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
//         >
//           ↻ Đồng bộ
//         </button>
//       </div>

//       {/* Error */}
//       {error && (
//         <div className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-600">
//           <span>{error}</span>

//           <button
//             type="button"
//             onClick={() => setError('')}
//             className="text-lg"
//           >
//             ×
//           </button>
//         </div>
//       )}

//       {/* Statistics */}
//       <InventoryStats products={products} />

//       {/* Product table */}
//       <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
//         <div className="border-b border-stone-200 px-4 py-4">
//           <h3 className="text-sm font-semibold text-[#0f1f3d]">
//             Danh sách sản phẩm trong kho
//           </h3>

//           <p className="mt-1 text-[11px] text-stone-500">
//             Tổng cộng {totalElements} sản phẩm
//           </p>
//         </div>

//         {loading && products.length === 0 ? (
//           <div className="py-16 text-center text-sm text-stone-400">
//             Đang tải dữ liệu kho hàng...
//           </div>
//         ) : (
//           <InventoryProductsTable
//             products={products}
//             busy={loading}
//             onView={onView}
//             onReceive={onReceive}
//           />
//         )}

//         {/* Pagination */}
//         <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-4 py-3">
//           <span className="text-xs text-stone-500">
//             Trang {totalPages === 0 ? 0 : page + 1} / {totalPages}
//           </span>

//           <div className="flex gap-2">
//             <button
//               type="button"
//               disabled={page === 0 || loading}
//               onClick={() => setPage((current) => current - 1)}
//               className="rounded-md border border-stone-300 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Trước
//             </button>

//             <button
//               type="button"
//               disabled={
//                 loading ||
//                 totalPages === 0 ||
//                 page >= totalPages - 1
//               }
//               onClick={() => setPage((current) => current + 1)}
//               className="rounded-md border border-stone-300 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Sau
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
