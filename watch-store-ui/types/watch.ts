// Khớp các bảng trong DB. DECIMAL của MySQL thường trả về string => cho phép number | string.
export type Money = number | string;

export interface Brand { id: string; name: string; slug: string; country?: string; logo?: string; description?: string; status: 'ACTIVE' | 'INACTIVE' }
export interface Collection { id: string; brand_id: string; name: string; slug: string; description?: string; image?: string; status: 'ACTIVE' | 'INACTIVE' }
export interface Category { id: string; name: string; slug: string; parent_id: string | null; description?: string; status: 'ACTIVE' | 'INACTIVE' }
export interface Movement {
  id: string; name: string;
  type: 'QUARTZ' | 'AUTOMATIC' | 'MANUAL' | 'SOLAR' | 'KINETIC' | 'SPRING_DRIVE';
  manufacturer?: string; power_reserve?: number | null; jewel_count?: number | null; frequency?: number | null; description?: string;
}
export interface ProductSpecification {
  product_id: string; case_material?: string; case_diameter_mm?: Money; case_thickness_mm?: Money;
  dial_color?: string; strap_material?: string; strap_color?: string; crystal?: string;
  water_resistance?: Money; water_resistance_unit?: 'METER' | 'BAR' | 'ATM'; clasp_type?: string;
}
export interface ProductImage { id: number; product_id: string; url: string; type: 'MAIN' | 'DETAIL' | 'THUMBNAIL'; sort_order: number }
export interface WarrantyPolicy { product_id: string; duration: number; unit: 'MONTH' | 'YEAR'; description?: string }

// MỚI: phiên bản màu sắc của sản phẩm. Màu đầu tiên trong mảng là màu mặc định.
export interface ProductColor {
  id: string;
  name: string;          // "Xanh navy"
  hex: string;           // "#0f1f3d"
  stock_quantity: number; // tồn kho riêng của màu này
  image_url?: string;    // ảnh đại diện cho màu (chọn từ thư viện ảnh)
}

export interface Product {
  id: string; sku: string; name: string; slug: string;
  brand_id: string; collection_id: string | null; movement_id: string | null;
  gender: 'MEN' | 'WOMEN' | 'UNISEX'; description?: string;
  original_price: Money; sale_price: Money | null;
  stock_quantity: number; reserved_quantity: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT' | 'OUT_OF_STOCK';
  created_at: string; updated_at: string;
  // dữ liệu join (API trả kèm)
  brand?: Brand; collection?: Collection | null; movement?: Movement | null;
  categories?: Category[]; specification?: ProductSpecification | null;
  images?: ProductImage[]; warranty?: WarrantyPolicy | null;
  colors?: ProductColor[]; // MỚI
}