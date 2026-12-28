import { http } from "@/shared/api/http";
import type {
    Category,
    InventoryItem,
    ProductDetail,
    ProductImage,
    ProductListItem,
    ProductVariant,
    SaveCategoryRequest,
    SaveProductImageRequest,
    SaveProductRequest,
    SaveProductVariantRequest,
    SaveSizeRequest,
    SaveStoreRequest,
    SaveSubCategoryRequest,
    Size,
    Store,
    SubCategory,
    UpsertInventoryRequest,
} from "./types";

export const adminCatalogApi = {
    getCategories: async () => (await http.get<Category[]>("/admin/categories")).data,
    createCategory: async (payload: SaveCategoryRequest) =>
        (await http.post<Category>("/admin/categories", payload)).data,
    updateCategory: async (categoryId: number, payload: SaveCategoryRequest) =>
        (await http.put<Category>(`/admin/categories/${categoryId}`, payload)).data,

    createSubCategory: async (payload: SaveSubCategoryRequest) =>
        (await http.post<SubCategory>("/admin/subcategories", payload)).data,
    updateSubCategory: async (subCategoryId: number, payload: SaveSubCategoryRequest) =>
        (await http.put<SubCategory>(`/admin/subcategories/${subCategoryId}`, payload)).data,

    getSizes: async () => (await http.get<Size[]>("/admin/sizes")).data,
    createSize: async (payload: SaveSizeRequest) =>
        (await http.post<Size>("/admin/sizes", payload)).data,
    updateSize: async (sizeId: number, payload: SaveSizeRequest) =>
        (await http.put<Size>(`/admin/sizes/${sizeId}`, payload)).data,

    getStores: async () => (await http.get<Store[]>("/admin/stores")).data,
    createStore: async (payload: SaveStoreRequest) =>
        (await http.post<Store>("/admin/stores", payload)).data,

    getProducts: async (params?: { search?: string; subCategoryId?: number; status?: string }) =>
        (await http.get<ProductListItem[]>("/admin/products", { params })).data,
    getProduct: async (productId: number) =>
        (await http.get<ProductDetail>(`/admin/products/${productId}`)).data,
    createProduct: async (payload: SaveProductRequest) =>
        (await http.post<ProductDetail>("/admin/products", payload)).data,
    updateProduct: async (productId: number, payload: SaveProductRequest) =>
        (await http.put<ProductDetail>(`/admin/products/${productId}`, payload)).data,

    addVariant: async (productId: number, payload: SaveProductVariantRequest) =>
        (await http.post<ProductVariant>(`/admin/products/${productId}/variants`, payload)).data,
    updateVariant: async (variantId: number, payload: SaveProductVariantRequest) =>
        (await http.put<ProductVariant>(`/admin/variants/${variantId}`, payload)).data,
    deleteVariant: async (variantId: number) => {
        await http.delete(`/admin/variants/${variantId}`);
    },

    addImage: async (productId: number, payload: SaveProductImageRequest) =>
        (await http.post<ProductImage>(`/admin/products/${productId}/images`, payload)).data,
    updateImage: async (imageId: number, payload: SaveProductImageRequest) =>
        (await http.put<ProductImage>(`/admin/images/${imageId}`, payload)).data,
    deleteImage: async (imageId: number) => {
        await http.delete(`/admin/images/${imageId}`);
    },
    uploadImageFile: async (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        const res = await http.post<{ url: string }>("/admin/uploads", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
    },

    getInventory: async (params?: { storeId?: number; productId?: number; search?: string }) =>
        (await http.get<InventoryItem[]>("/admin/inventory", { params })).data,
    upsertInventory: async (payload: UpsertInventoryRequest) =>
        (await http.put<InventoryItem>("/admin/inventory", payload)).data,
};
