export type ProductStatus = "draft" | "coming_soon" | "active" | "archived";
export type StoreType = "store" | "stockist" | "warehouse";

export interface SubCategory {
    subCategoryId: number;
    categoryId: number;
    slug: string;
    nameVi: string;
    nameEn: string;
    sortOrder: number;
}

export interface Category {
    categoryId: number;
    slug: string;
    sortOrder: number;
    nameVi: string;
    nameEn: string;
    subCategories: SubCategory[];
}

export interface SaveCategoryRequest {
    slug: string;
    sortOrder: number;
    nameVi: string;
    nameEn: string;
}

export interface SaveSubCategoryRequest {
    categoryId: number;
    slug: string;
    nameVi: string;
    nameEn: string;
    sortOrder: number;
}

export interface Size {
    sizeId: number;
    code: string;
    sortOrder: number;
}

export interface SaveSizeRequest {
    code: string;
    sortOrder: number;
}

export interface Store {
    storeId: number;
    name: string;
    address: string;
    countryCode: string;
    type: StoreType;
}

export interface SaveStoreRequest {
    name: string;
    address: string;
    countryCode: string;
    type: StoreType;
}

export interface ProductImage {
    imageId: number;
    productId: number;
    url: string;
    sortOrder: number;
}

export interface SaveProductImageRequest {
    url: string;
    sortOrder: number;
}

export interface ProductVariantInventory {
    storeId: number;
    storeName: string;
    onHand: number;
    reserved: number;
}

export interface ProductVariant {
    variantId: number;
    productId: number;
    sizeId: number;
    sizeCode: string;
    sku: string;
    totalOnHand: number;
    totalReserved: number;
    inventories: ProductVariantInventory[];
}

export interface SaveProductVariantRequest {
    sizeId: number;
    sku: string;
}

export interface ProductListItem {
    productId: number;
    subCategoryId: number;
    subCategoryNameVi: string;
    styleCode: string;
    slug: string;
    colorName: string | null;
    price: number;
    salePrice: number | null;
    status: ProductStatus;
    publishedAt: string | null;
    nameVi: string;
    nameEn: string;
    primaryImageUrl: string | null;
    variantCount: number;
    totalOnHand: number;
}

export interface ProductDetail {
    productId: number;
    subCategoryId: number;
    styleCode: string;
    slug: string;
    colorName: string | null;
    price: number;
    salePrice: number | null;
    status: ProductStatus;
    publishedAt: string | null;
    nameVi: string;
    descriptionVi: string | null;
    nameEn: string;
    descriptionEn: string | null;
    variants: ProductVariant[];
    images: ProductImage[];
}

export interface SaveProductRequest {
    subCategoryId: number;
    styleCode: string;
    slug: string;
    colorName: string | null;
    price: number;
    salePrice: number | null;
    status: ProductStatus;
    publishedAt: string | null;
    nameVi: string;
    descriptionVi: string | null;
    nameEn: string;
    descriptionEn: string | null;
}

export interface InventoryItem {
    storeId: number;
    storeName: string;
    storeType: StoreType;
    variantId: number;
    sku: string;
    productId: number;
    productNameVi: string;
    styleCode: string;
    colorName: string | null;
    sizeCode: string;
    onHand: number;
    reserved: number;
    available: number;
}

export interface UpsertInventoryRequest {
    storeId: number;
    variantId: number;
    onHand: number;
    note?: string;
}
