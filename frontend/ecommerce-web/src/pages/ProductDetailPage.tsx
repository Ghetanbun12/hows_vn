import { useQuery } from "@tanstack/react-query";
import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { storefrontApi } from "@/features/storefront/api";

export function ProductDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
    const [cartNotice, setCartNotice] = useState<string | null>(null);

    const productQuery = useQuery({
        queryKey: ["storefront-product", slug],
        queryFn: () => storefrontApi.getProductBySlug(slug as string),
        enabled: Boolean(slug),
    });

    const product = productQuery.data;

    useEffect(() => {
        setActiveImageIndex(0);
        setCartNotice(null);
        if (product) {
            const firstAvailable = product.sizes.find((s) => s.available > 0) ?? product.sizes[0];
            setSelectedVariantId(firstAvailable?.variantId ?? null);
        }
    }, [slug, product?.productId]);

    if (productQuery.isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-6 py-12 text-sm text-[#6E6163]">
                Đang tải chi tiết sản phẩm...
            </div>
        );
    }

    if (productQuery.isError || !product) {
        return (
            <div className="mx-auto max-w-7xl px-6 py-16 text-center">
                <h1 className="text-xl font-bold text-[#6B1D2F]">Không tìm thấy sản phẩm</h1>
                <p className="mt-2 text-sm text-[#6E6163]">
                    Sản phẩm không tồn tại hoặc chưa được mở bán (`active`).
                </p>
                <Link
                    to="/products"
                    className="mt-5 inline-block rounded-full bg-[#6B1D2F] px-6 py-2.5 text-sm font-medium text-white"
                >
                    Quay lại danh sách sản phẩm
                </Link>
            </div>
        );
    }

    const hasSale = product.salePrice !== null && product.salePrice < product.price;
    const activeImage = product.images[activeImageIndex] ?? product.images[0];
    const selectedSize = product.sizes.find((s) => s.variantId === selectedVariantId);

    return (
        <div className="mx-auto max-w-7xl px-6 py-8">
            <nav className="flex flex-wrap items-center gap-2 text-xs text-[#6E6163]">
                <Link to="/" className="hover:text-[#6B1D2F]">
                    Trang chủ
                </Link>
                <span>/</span>
                <Link to={`/categories/${product.categorySlug}`} className="hover:text-[#6B1D2F]">
                    {product.categoryNameVi}
                </Link>
                <span>/</span>
                <Link
                    to={`/categories/${product.categorySlug}/${product.subCategorySlug}`}
                    className="hover:text-[#6B1D2F]"
                >
                    {product.subCategoryNameVi}
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#6B1D2F]">{product.nameVi}</span>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-3">
                    <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#E6DCD5] bg-[#F4EEEA]">
                        {activeImage ? (
                            <img
                                src={activeImage}
                                alt={product.nameVi}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-sm text-[#6E6163]">
                                Chưa có hình ảnh
                            </div>
                        )}
                    </div>

                    {product.images.length > 1 && (
                        <div className="grid grid-cols-5 gap-3">
                            {product.images.map((url, idx) => (
                                <button
                                    key={`${url}-${idx}`}
                                    type="button"
                                    onClick={() => setActiveImageIndex(idx)}
                                    className={`aspect-[3/4] overflow-hidden rounded-xl border-2 transition ${
                                        idx === activeImageIndex
                                            ? "border-[#6B1D2F]"
                                            : "border-transparent opacity-75 hover:opacity-100"
                                    }`}
                                >
                                    <img
                                        src={url}
                                        alt={`${product.nameVi} ${idx + 1}`}
                                        className="h-full w-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="border-b border-[#E6DCD5] pb-5">
                        <div className="flex items-center gap-2 text-xs text-[#6E6163]">
                            <span className="font-mono">{product.styleCode}</span>
                            <span>·</span>
                            <span>{product.subCategoryNameVi}</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold text-[#1E1819] sm:text-3xl">
                            {product.nameVi}
                        </h1>
                        <div className="mt-3 flex items-baseline gap-3">
                            <span className="text-2xl font-bold text-[#6B1D2F]">
                                {(hasSale ? product.salePrice! : product.price).toLocaleString("vi-VN")}đ
                            </span>
                            {hasSale && (
                                <span className="text-base text-[#6E6163] line-through">
                                    {product.price.toLocaleString("vi-VN")}đ
                                </span>
                            )}
                        </div>
                    </div>

                    {product.colors.length > 0 && (
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-wider text-[#6E6163]">
                                Màu sắc:{" "}
                                <span className="text-[#1E1819]">
                                    {product.colorName ?? "Mặc định"}
                                </span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2.5">
                                {product.colors.map((color) => {
                                    const active = color.productId === product.productId;
                                    return (
                                        <Link
                                            key={color.productId}
                                            to={`/products/${color.slug}`}
                                            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                                active
                                                    ? "border-[#6B1D2F] bg-[#F9EFF1] text-[#6B1D2F] shadow-sm"
                                                    : "border-[#E6DCD5] bg-white text-[#1E1819] hover:border-[#C59B5F]"
                                            }`}
                                        >
                                            {color.primaryImageUrl && (
                                                <img
                                                    src={color.primaryImageUrl}
                                                    alt={color.colorName ?? "Color"}
                                                    className="h-6 w-5 rounded object-cover"
                                                />
                                            )}
                                            <span>{color.colorName ?? "Mặc định"}</span>
                                            {active && <Check className="h-3.5 w-3.5 text-[#6B1D2F]" />}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold uppercase tracking-wider text-[#6E6163]">
                                Kích cỡ (Size)
                            </span>
                            {selectedSize && (
                                <span className="text-[#6E6163]">
                                    SKU: <span className="font-mono text-[#1E1819]">{selectedSize.sku}</span> · Còn{" "}
                                    <span className="font-semibold text-[#6B1D2F]">{selectedSize.available}</span>
                                </span>
                            )}
                        </div>

                        {product.sizes.length === 0 ? (
                            <p className="mt-2 text-sm text-[#6E6163]">Sản phẩm chưa cấu hình size.</p>
                        ) : (
                            <div className="mt-2.5 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                                {product.sizes.map((s) => {
                                    const isSelected = s.variantId === selectedVariantId;
                                    const outOfStock = s.available <= 0;
                                    return (
                                        <button
                                            key={s.variantId}
                                            type="button"
                                            disabled={outOfStock}
                                            onClick={() => {
                                                setSelectedVariantId(s.variantId);
                                                setCartNotice(null);
                                            }}
                                            className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                                                outOfStock
                                                    ? "cursor-not-allowed border-[#E6DCD5] bg-[#F4EEEA] text-[#BDB0B2] line-through"
                                                    : isSelected
                                                      ? "border-[#6B1D2F] bg-[#6B1D2F] text-white shadow-sm"
                                                      : "border-[#E6DCD5] bg-white text-[#1E1819] hover:border-[#6B1D2F]"
                                            }`}
                                        >
                                            {s.sizeCode}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2.5 pt-2">
                        <button
                            type="button"
                            disabled={!selectedSize || selectedSize.available <= 0}
                            onClick={() => {
                                if (!selectedSize) return;
                                setCartNotice(
                                    `Đã chọn: ${product.nameVi} (${product.colorName ?? "Mặc định"} · Size ${selectedSize.sizeCode} · SKU ${selectedSize.sku})`
                                );
                            }}
                            className="btn-burgundy flex w-full items-center justify-center gap-2 py-3.5 text-sm font-semibold disabled:opacity-45"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            {!selectedSize || selectedSize.available <= 0 ? "Tạm hết hàng" : "Chọn mua sản phẩm"}
                        </button>
                        {cartNotice && (
                            <div className="rounded-xl border border-[#C59B5F]/50 bg-[#F9EFF1] px-4 py-2.5 text-xs font-medium text-[#6B1D2F]">
                                {cartNotice}
                            </div>
                        )}
                    </div>

                    {(product.descriptionVi || product.descriptionEn) && (
                        <div className="border-t border-[#E6DCD5] pt-5">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6163]">
                                Mô tả sản phẩm
                            </h2>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1E1819]">
                                {product.descriptionVi ?? product.descriptionEn}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
