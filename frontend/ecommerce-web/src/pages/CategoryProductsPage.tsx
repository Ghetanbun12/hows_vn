import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { storefrontApi } from "@/features/storefront/api";
import { ProductCard } from "@/features/storefront/components/ProductCard";

export function CategoryProductsPage() {
    const { categorySlug, subCategorySlug } = useParams<{
        categorySlug?: string;
        subCategorySlug?: string;
    }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search") ?? "";
    const [sort, setSort] = useState("newest");

    const categoriesQuery = useQuery({
        queryKey: ["storefront-categories"],
        queryFn: storefrontApi.getCategories,
    });

    const productsQuery = useQuery({
        queryKey: ["storefront-products", categorySlug ?? "", subCategorySlug ?? "", search, sort],
        queryFn: () =>
            storefrontApi.getProducts({
                categorySlug,
                subCategorySlug,
                search: search || undefined,
                sort,
            }),
    });

    const currentCategory = useMemo(
        () => categoriesQuery.data?.find((c) => c.slug === categorySlug),
        [categoriesQuery.data, categorySlug]
    );

    const currentSubCategory = useMemo(
        () => currentCategory?.subCategories.find((sc) => sc.slug === subCategorySlug),
        [currentCategory, subCategorySlug]
    );

    const pageTitle = currentSubCategory
        ? currentSubCategory.nameVi
        : currentCategory
          ? currentCategory.nameVi
          : search
            ? `Kết quả tìm kiếm: "${search}"`
            : "Tất cả sản phẩm";

    return (
        <div className="mx-auto max-w-7xl px-6 py-8">
            <nav className="flex flex-wrap items-center gap-2 text-xs text-[#6E6163]">
                <Link to="/" className="hover:text-[#6B1D2F]">
                    Trang chủ
                </Link>
                <span>/</span>
                {currentCategory ? (
                    <>
                        <Link
                            to={`/categories/${currentCategory.slug}`}
                            className={!currentSubCategory ? "font-semibold text-[#6B1D2F]" : "hover:text-[#6B1D2F]"}
                        >
                            {currentCategory.nameVi}
                        </Link>
                        {currentSubCategory && (
                            <>
                                <span>/</span>
                                <span className="font-semibold text-[#6B1D2F]">{currentSubCategory.nameVi}</span>
                            </>
                        )}
                    </>
                ) : (
                    <span className="font-semibold text-[#6B1D2F]">Sản phẩm</span>
                )}
            </nav>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DCD5] pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-[#6B1D2F]">{pageTitle}</h1>
                    <p className="mt-1 text-xs text-[#6E6163]">
                        {productsQuery.data?.length ?? 0} sản phẩm
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {search && (
                        <button
                            type="button"
                            onClick={() => {
                                searchParams.delete("search");
                                setSearchParams(searchParams);
                            }}
                            className="rounded-full border border-[#E6DCD5] bg-white px-3 py-1.5 text-xs text-[#6E6163] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                        >
                            Xóa từ khóa "{search}" ×
                        </button>
                    )}
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        className="rounded-lg border border-[#E6DCD5] bg-white px-3 py-1.5 text-sm text-[#1E1819] outline-none focus:border-[#6B1D2F]"
                    >
                        <option value="newest">Mới nhất</option>
                        <option value="price_asc">Giá: Thấp đến cao</option>
                        <option value="price_desc">Giá: Cao đến thấp</option>
                    </select>
                </div>
            </div>

            {currentCategory && currentCategory.subCategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                        to={`/categories/${currentCategory.slug}`}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                            !subCategorySlug
                                ? "bg-[#6B1D2F] text-white"
                                : "border border-[#E6DCD5] bg-white text-[#1E1819] hover:border-[#6B1D2F]"
                        }`}
                    >
                        Tất cả {currentCategory.nameVi}
                    </Link>
                    {currentCategory.subCategories.map((sub) => (
                        <Link
                            key={sub.subCategoryId}
                            to={`/categories/${currentCategory.slug}/${sub.slug}`}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                subCategorySlug === sub.slug
                                    ? "bg-[#6B1D2F] text-white"
                                    : "border border-[#E6DCD5] bg-white text-[#1E1819] hover:border-[#6B1D2F]"
                            }`}
                        >
                            {sub.nameVi}
                        </Link>
                    ))}
                </div>
            )}

            <div className="mt-6">
                {productsQuery.isLoading ? (
                    <p className="text-sm text-[#6E6163]">Đang tải danh sách sản phẩm...</p>
                ) : (productsQuery.data?.length ?? 0) === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#E6DCD5] bg-white p-12 text-center">
                        <p className="text-sm text-[#6E6163]">
                            Không có sản phẩm nào phù hợp trong danh mục này.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {productsQuery.data?.map((product) => (
                            <ProductCard key={product.productId} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
