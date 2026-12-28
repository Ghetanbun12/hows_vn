import { useQuery } from "@tanstack/react-query";
import { Search, Settings } from "lucide-react";
import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { storefrontApi } from "@/features/storefront/api";

export function StorefrontLayout() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");

    const categoriesQuery = useQuery({
        queryKey: ["storefront-categories"],
        queryFn: storefrontApi.getCategories,
    });

    const categories = categoriesQuery.data ?? [];

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        const trimmed = searchTerm.trim();
        navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products");
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#FAF7F4] text-[#1E1819]">
            <div className="bg-[#6B1D2F] px-4 py-1.5 text-center text-xs tracking-wide text-[#F4E6CE]">
                HOWS VN · Bộ sưu tập mới · Miễn phí giao hàng đơn từ 1.000.000đ
            </div>

            <header className="sticky top-0 z-30 border-b border-[#E6DCD5] bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
                    <Link to="/" className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6B1D2F] text-xs font-bold tracking-wider text-[#F4E6CE]">
                            HV
                        </span>
                        <span className="text-lg font-bold tracking-[0.15em] text-[#6B1D2F]">
                            HOWS VN
                        </span>
                    </Link>

                    <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
                        <Link
                            to="/products"
                            className="text-[#1E1819] transition hover:text-[#6B1D2F]"
                        >
                            Tất cả sản phẩm
                        </Link>
                        {categories.map((cat) => (
                            <div key={cat.categoryId} className="group relative">
                                <Link
                                    to={`/categories/${cat.slug}`}
                                    className="py-2 text-[#1E1819] transition hover:text-[#6B1D2F]"
                                >
                                    {cat.nameVi}
                                </Link>
                                {cat.subCategories.length > 0 && (
                                    <div className="invisible absolute left-0 top-full z-40 mt-1 min-w-48 rounded-xl border border-[#E6DCD5] bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                                        {cat.subCategories.map((sub) => (
                                            <Link
                                                key={sub.subCategoryId}
                                                to={`/categories/${cat.slug}/${sub.slug}`}
                                                className="block rounded-lg px-3 py-1.5 text-sm text-[#1E1819] hover:bg-[#F9EFF1] hover:text-[#6B1D2F]"
                                            >
                                                {sub.nameVi}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Tìm sản phẩm..."
                                className="w-44 rounded-full border border-[#E6DCD5] bg-[#FAF7F4] py-1.5 pl-3.5 pr-8 text-xs outline-none transition focus:w-56 focus:border-[#6B1D2F]"
                            />
                            <button
                                type="submit"
                                aria-label="Tìm kiếm"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6163] hover:text-[#6B1D2F]"
                            >
                                <Search className="h-3.5 w-3.5" />
                            </button>
                        </form>

                        <Link
                            to="/admin"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#6B1D2F]/30 bg-[#F9EFF1] px-3 py-1.5 text-xs font-medium text-[#6B1D2F] transition hover:bg-[#6B1D2F] hover:text-white"
                        >
                            <Settings className="h-3.5 w-3.5" />
                            Quản trị
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            <footer className="mt-16 border-t border-[#E6DCD5] bg-[#1E1819] text-[#F4E6CE]">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-xs">
                    <div>
                        <span className="font-bold tracking-widest text-white">HOWS VN</span>
                        <span className="ml-3 text-[#C59B5F]">Contemporary Fashion & Streetwear</span>
                    </div>
                    <div className="text-[#BDB0B2]">
                        © {new Date().getFullYear()} HOWS VN. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
