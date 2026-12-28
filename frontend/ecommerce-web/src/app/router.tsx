import { createBrowserRouter, Navigate } from "react-router-dom";
import { AdminCatalogPage } from "@/pages/AdminCatalogPage";
import { CategoryProductsPage } from "@/pages/CategoryProductsPage";
import { HomePage } from "@/pages/HomePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { StorefrontLayout } from "@/shared/components/StorefrontLayout";

export const appRouter = createBrowserRouter([
    {
        path: "/",
        element: <StorefrontLayout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: "products", element: <CategoryProductsPage /> },
            { path: "categories/:categorySlug", element: <CategoryProductsPage /> },
            { path: "categories/:categorySlug/:subCategorySlug", element: <CategoryProductsPage /> },
            { path: "products/:slug", element: <ProductDetailPage /> },
        ],
    },
    {
        path: "/admin",
        element: <AdminCatalogPage />,
    },
    {
        path: "*",
        element: <Navigate to="/" replace />,
    },
]);
