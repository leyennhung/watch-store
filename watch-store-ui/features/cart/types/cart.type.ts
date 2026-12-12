export type CartUnavailableReason =
  | 'PRODUCT_UNAVAILABLE'
  | 'VARIANT_UNAVAILABLE'
  | 'OUT_OF_STOCK'
  | 'INSUFFICIENT_STOCK';

// Thuộc tính của phiên bản
export interface CartAttribute {
  attributeId: number;
  attributeName: string;
  attributeValueId: number;
  value: string;
  colorCode: string | null;
}

// Một dòng sản phẩm trong giỏ hàng
export interface CartItem {
  id: number;
  productId: number;
  variantId: number;
  productName: string;
  productSlug: string;
  sku: string;
  imageUrl: string | null;
  attributes: CartAttribute[];
  originalPrice: number;
  salePrice: number | null;
  unitPrice: number;
  quantity: number;
  availableQuantity: number;
  subtotal: number;
  purchasable: boolean;
  unavailableReason: CartUnavailableReason | null;
}

// Toàn bộ giỏ hàng
export interface CartResponse {
  id: number | null;

  items: CartItem[];

  totalItems: number;
  totalQuantity: number;
  subtotal: number;
}

// POST /cart/items
export interface AddCartItemRequest {
  variantId: number;
  quantity: number;
}

// PATCH /cart/items/{itemId}
export interface UpdateCartItemRequest {
  quantity: number;
}