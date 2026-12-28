import { http } from "@/shared/api/http";
import type {
    StorefrontCategory,
    StorefrontHome,
    StorefrontProductCard,
    StorefrontProductDetail,
} from "./types";

export const storefrontApi = {
    getHome: async () => (await http.get<StorefrontHome>("/storefront/home")).data,
    getCategories: async () => (await http.get<StorefrontCategory[]>("/storefront/categories")).data,
    getProducts: async (params?: {
        categorySlug?: string;
        subCategorySlug?: string;
        search?: string;
        sort?: string;
    }) => (await http.get<StorefrontProductCard[]>("/storefront/products", { params })).data,
    getProductBySlug: async (slug: string) =>
        (await http.get<StorefrontProductDetail>(`/storefront/products/${slug}`)).data,
};
