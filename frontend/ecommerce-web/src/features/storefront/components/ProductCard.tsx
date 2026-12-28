import { Link } from "react-router-dom";
import type { StorefrontProductCard } from "../types";

interface ProductCardProps {
    product: StorefrontProductCard;
}

export function ProductCard({ product }: ProductCardProps) {
    const hasSale = product.salePrice !== null && product.salePrice < product.price;

    return (
        <Link
            to={`/products/${product.slug}`}
            className="group block overflow-hidden rounded-2xl border border-[#E6DCD5] bg-white transition hover:border-[#C59B5F] hover:shadow-md"
        >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F4EEEA]">
                {product.primaryImageUrl ? (
                    <>
                        <img
                            src={product.primaryImageUrl}
                            alt={product.nameVi}
                            className={`h-full w-full object-cover transition duration-500 ${
                                product.hoverImageUrl
                                    ? "group-hover:opacity-0"
                                    : "group-hover:scale-105"
                            }`}
                        />
                        {product.hoverImageUrl && (
                            <img
                                src={product.hoverImageUrl}
                                alt={`${product.nameVi} alternate`}
                                className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                            />
                        )}
                    </>
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-[#6E6163]">
                        Chưa có ảnh
                    </div>
                )}

                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {hasSale && (
                        <span className="rounded-full bg-[#6B1D2F] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            SALE
                        </span>
                    )}
                    {product.totalAvailable <= 0 && (
                        <span className="rounded-full bg-[#1E1819]/80 px-2.5 py-0.5 text-[11px] font-medium text-white">
                            Hết hàng
                        </span>
                    )}
                </div>
            </div>

            <div className="p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E6163]">
                    <span className="truncate">{product.subCategoryNameVi}</span>
                    {product.colorName && (
                        <span className="shrink-0 rounded bg-[#F9EFF1] px-1.5 py-0.5 text-[10px] font-medium text-[#6B1D2F]">
                            {product.colorName}
                        </span>
                    )}
                </div>
                <h3 className="mt-1 truncate text-sm font-semibold text-[#1E1819] group-hover:text-[#6B1D2F]">
                    {product.nameVi}
                </h3>
                <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-sm font-bold text-[#6B1D2F]">
                        {(hasSale ? product.salePrice! : product.price).toLocaleString("vi-VN")}đ
                    </span>
                    {hasSale && (
                        <span className="text-xs text-[#6E6163] line-through">
                            {product.price.toLocaleString("vi-VN")}đ
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
