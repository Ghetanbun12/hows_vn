import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { storefrontApi } from "@/features/storefront/api";
import { ProductCard } from "@/features/storefront/components/ProductCard";

export function HomePage() {
    const homeQuery = useQuery({
        queryKey: ["storefront-home"],
        queryFn: storefrontApi.getHome,
    });

    const data = homeQuery.data;
    const primaryBanner = data?.banners[0];

    return (
        <div className="space-y-12 pb-8">
            <section className="relative overflow-hidden bg-[#6B1D2F] text-white">
                {primaryBanner && primaryBanner.mediaType === "image" ? (
                    <div className="relative mx-auto max-w-7xl">
                        <img
                            src={primaryBanner.mediaUrl}
                            alt="HOWS VN Banner"
                            className="h-[420px] w-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#1E1819]/80 via-transparent to-transparent p-8 sm:p-12">
                            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C59B5F]">
                                New Collection
                            </span>
                            <h1 className="mt-2 text-3xl font-bold sm:text-5xl">HOWS VN</h1>
                            <div className="mt-5">
                                <Link
                                    to={primaryBanner.linkUrl || "/products"}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F4] px-6 py-2.5 text-sm font-semibold text-[#6B1D2F] transition hover:bg-[#F4E6CE]"
                                >
                                    Khám phá ngay
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-center px-6 py-20 sm:py-28">
                        <span className="rounded-full border border-[#C59B5F]/50 bg-[#531523] px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#F4E6CE]">
                            HOWS VN · New Season
                        </span>
                        <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
                            Tối giản, sắc nét và mang dấu ấn riêng của bạn.
                        </h1>
                        <p className="mt-3 max-w-xl text-sm text-[#F2D9DF] sm:text-base">
                            Khám phá các thiết kế mới nhất với nhiều lựa chọn màu sắc và kích cỡ chuẩn form.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                to="/products"
                                className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F4] px-6 py-2.5 text-sm font-semibold text-[#6B1D2F] transition hover:bg-[#F4E6CE]"
                            >
                                Xem tất cả sản phẩm
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                to="/admin"
                                className="inline-flex items-center gap-2 rounded-full border border-[#F4E6CE]/40 px-5 py-2.5 text-sm font-medium text-[#F4E6CE] transition hover:bg-[#531523]"
                            >
                                Quản lý sản phẩm
                            </Link>
                        </div>
                    </div>
                )}
            </section>

            {data && data.categories.length > 0 && (
                <section className="mx-auto max-w-7xl px-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-[#6B1D2F]">Danh mục sản phẩm</h2>
                        <Link
                            to="/products"
                            className="text-xs font-semibold uppercase tracking-wider text-[#6B1D2F] hover:underline"
                        >
                            Xem tất cả
                        </Link>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {data.categories.map((cat) => (
                            <Link
                                key={cat.categoryId}
                                to={`/categories/${cat.slug}`}
                                className="group rounded-2xl border border-[#E6DCD5] bg-white p-5 transition hover:border-[#6B1D2F] hover:bg-[#F9EFF1]"
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-bold text-[#1E1819] group-hover:text-[#6B1D2F]">
                                        {cat.nameVi}
                                    </h3>
                                    <ArrowRight className="h-4 w-4 text-[#C59B5F] transition group-hover:translate-x-1 group-hover:text-[#6B1D2F]" />
                                </div>
                                <p className="mt-1 text-xs text-[#6E6163]">
                                    {cat.subCategories.length > 0
                                        ? cat.subCategories.map((s) => s.nameVi).join(" · ")
                                        : cat.nameEn}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-[#6B1D2F]">Sản phẩm nổi bật</h2>
                        <p className="mt-0.5 text-xs text-[#6E6163]">
                            Các sản phẩm đang ở trạng thái Đang bán (active)
                        </p>
                    </div>
                    <Link
                        to="/products"
                        className="text-xs font-semibold uppercase tracking-wider text-[#6B1D2F] hover:underline"
                    >
                        Xem tất cả →
                    </Link>
                </div>

                {homeQuery.isLoading ? (
                    <p className="mt-6 text-sm text-[#6E6163]">Đang tải sản phẩm...</p>
                ) : (data?.featuredProducts.length ?? 0) === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#E6DCD5] bg-white p-10 text-center">
                        <p className="text-sm text-[#6E6163]">
                            Chưa có sản phẩm nào đang bán (`active`). Hãy vào trang{" "}
                            <Link to="/admin" className="font-semibold text-[#6B1D2F] underline">
                                Quản trị
                            </Link>{" "}
                            để thêm sản phẩm hoặc chuyển trạng thái sang `active`.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {data?.featuredProducts.map((product) => (
                            <ProductCard key={product.productId} product={product} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
