import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { adminCatalogApi } from "@/features/admin-catalog/api";
import { CategoriesTab } from "@/features/admin-catalog/components/CategoriesTab";
import { InventoryTab } from "@/features/admin-catalog/components/InventoryTab";
import { ProductsTab } from "@/features/admin-catalog/components/ProductsTab";
import { SizesStoresTab } from "@/features/admin-catalog/components/SizesStoresTab";

type TabKey = "products" | "categories" | "inventory" | "sizes-stores";

const TABS: { key: TabKey; label: string }[] = [
    { key: "products", label: "Sản phẩm & Màu / Size / Ảnh" },
    { key: "categories", label: "Danh mục" },
    { key: "inventory", label: "Tồn kho" },
    { key: "sizes-stores", label: "Size & Kho" },
];

export function AdminCatalogPage() {
    const [activeTab, setActiveTab] = useState<TabKey>("products");

    const categoriesQuery = useQuery({
        queryKey: ["admin-categories"],
        queryFn: adminCatalogApi.getCategories,
    });

    const sizesQuery = useQuery({
        queryKey: ["admin-sizes"],
        queryFn: adminCatalogApi.getSizes,
    });

    const storesQuery = useQuery({
        queryKey: ["admin-stores"],
        queryFn: adminCatalogApi.getStores,
    });

    const productsCountQuery = useQuery({
        queryKey: ["admin-products", "", "", ""],
        queryFn: () => adminCatalogApi.getProducts(),
    });

    const categories = categoriesQuery.data ?? [];
    const sizes = sizesQuery.data ?? [];
    const stores = storesQuery.data ?? [];
    const totalProducts = productsCountQuery.data?.length ?? 0;
    const totalSubCategories = categories.reduce((sum, c) => sum + c.subCategories.length, 0);

    return (
        <div className="min-h-screen bg-[#FAF7F4] text-[#1E1819]">
            <header className="border-b border-[#531523] bg-[#6B1D2F] text-white shadow-sm">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C59B5F]/50 bg-[#531523] text-sm font-bold tracking-wider text-[#F4E6CE]">
                            HV
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg font-bold tracking-wide text-white">
                                    HOWS VN
                                </h1>
                                <span className="rounded-full border border-[#C59B5F]/50 bg-[#531523] px-2.5 py-0.5 text-[11px] font-medium text-[#F4E6CE]">
                                    Admin Studio
                                </span>
                            </div>
                            <p className="text-xs text-[#F2D9DF]">
                                Quản lý danh mục, sản phẩm theo màu, size/SKU, hình ảnh và tồn kho
                            </p>
                        </div>
                    </div>

                    <nav className="flex flex-wrap items-center gap-2">
                        <Link
                            to="/"
                            className="rounded-lg border border-[#F4E6CE]/40 px-3 py-2 text-xs font-medium text-[#F4E6CE] transition hover:bg-[#531523]"
                        >
                            ← Xem cửa hàng
                        </Link>
                        {TABS.map((tab) => {
                            const active = tab.key === activeTab;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                                        active
                                            ? "bg-[#FAF7F4] text-[#6B1D2F] shadow-sm"
                                            : "bg-[#531523]/60 text-[#F9E8EC] hover:bg-[#531523]"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-6 pt-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="admin-card px-4 py-3">
                        <div className="text-xs font-medium text-[#6E6163]">Sản phẩm (theo màu)</div>
                        <div className="mt-1 text-xl font-bold text-[#6B1D2F]">{totalProducts}</div>
                    </div>
                    <div className="admin-card px-4 py-3">
                        <div className="text-xs font-medium text-[#6E6163]">Danh mục cha / con</div>
                        <div className="mt-1 text-xl font-bold text-[#1E1819]">
                            {categories.length} <span className="text-sm font-normal text-[#6E6163]">/ {totalSubCategories}</span>
                        </div>
                    </div>
                    <div className="admin-card px-4 py-3">
                        <div className="text-xs font-medium text-[#6E6163]">Kích cỡ (Sizes)</div>
                        <div className="mt-1 text-xl font-bold text-[#1E1819]">{sizes.length}</div>
                    </div>
                    <div className="admin-card px-4 py-3">
                        <div className="text-xs font-medium text-[#6E6163]">Kho & Cửa hàng</div>
                        <div className="mt-1 text-xl font-bold text-[#1E1819]">{stores.length}</div>
                    </div>
                </div>
            </div>

            <main className="mx-auto max-w-7xl px-6 py-5">
                {activeTab === "products" && (
                    <ProductsTab categories={categories} sizes={sizes} stores={stores} />
                )}
                {activeTab === "categories" && <CategoriesTab categories={categories} />}
                {activeTab === "inventory" && <InventoryTab stores={stores} />}
                {activeTab === "sizes-stores" && <SizesStoresTab sizes={sizes} stores={stores} />}
            </main>
        </div>
    );
}
