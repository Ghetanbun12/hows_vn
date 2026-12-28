export interface StorefrontBanner {
    bannerId: number;
    mediaUrl: string;
    mediaType: "image" | "video";
    linkUrl: string | null;
}

export interface StorefrontSubCategory {
    subCategoryId: number;
    slug: string;
    nameVi: string;
    nameEn: string;
}

export interface StorefrontCategory {
    categoryId: number;
    slug: string;
    nameVi: string;
    nameEn: string;
    subCategories: StorefrontSubCategory[];
}

export interface StorefrontProductCard {
    productId: number;
    styleCode: string;
    slug: string;
    colorName: string | null;
    price: number;
    salePrice: number | null;
    nameVi: string;
    nameEn: string;
    categorySlug: string;
    subCategorySlug: string;
    subCategoryNameVi: string;
    primaryImageUrl: string | null;
    hoverImageUrl: string | null;
    totalAvailable: number;
}

export interface StorefrontHome {
    banners: StorefrontBanner[];
    categories: StorefrontCategory[];
    featuredProducts: StorefrontProductCard[];
}

export interface StorefrontColorOption {
    productId: number;
    slug: string;
    colorName: string | null;
    primaryImageUrl: string | null;
}

export interface StorefrontSizeOption {
    variantId: number;
    sizeId: number;
    sizeCode: string;
    sku: string;
    available: number;
}

export interface StorefrontProductDetail {
    productId: number;
    styleCode: string;
    slug: string;
    colorName: string | null;
    price: number;
    salePrice: number | null;
    nameVi: string;
    descriptionVi: string | null;
    nameEn: string;
    descriptionEn: string | null;
    categorySlug: string;
    categoryNameVi: string;
    subCategorySlug: string;
    subCategoryNameVi: string;
    images: string[];
    colors: StorefrontColorOption[];
    sizes: StorefrontSizeOption[];
}
