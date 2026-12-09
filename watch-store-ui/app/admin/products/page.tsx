import ProductsView from "@/features/products/components/admin/list/ProductsView";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
    const { saved } = await searchParams;

    const flash = saved === 'created' ? 'Đã thêm sản phẩm mới.' : saved === 'updated' ? 'Đã lưu thay đổi sản phẩm.' : saved === 'deleted' ? 'Đã xóa sản phẩm.' : '';
    return <ProductsView key={saved ?? 'default'} flash={flash} />;
}