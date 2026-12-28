import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/http";
import { adminCatalogApi } from "../api";
import type { Category, ProductDetail, ProductStatus, Size, Store } from "../types";

interface ProductsTabProps {
    categories: Category[];
    sizes: Size[];
    stores: Store[];
}

const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
    { value: "draft", label: "Nháp (draft)" },
    { value: "coming_soon", label: "Sắp ra mắt (coming_soon)" },
    { value: "active", label: "Đang bán (active)" },
    { value: "archived", label: "Lưu trữ (archived)" },
];

export function ProductsTab({ categories, sizes, stores }: ProductsTabProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [filterSubCategoryId, setFilterSubCategoryId] = useState<string>("");
    const [filterStatus, setFilterStatus] = useState<string>("");
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    const allSubCategories = useMemo(
        () =>
            categories.flatMap((cat) =>
                cat.subCategories.map((sub) => ({
                    ...sub,
                    parentName: cat.nameVi,
                }))
            ),
        [categories]
    );

    const [subCategoryId, setSubCategoryId] = useState<number>(0);
    const [styleCode, setStyleCode] = useState("");
    const [slug, setSlug] = useState("");
    const [colorName, setColorName] = useState("");
    const [price, setPrice] = useState("");
    const [salePrice, setSalePrice] = useState("");
    const [status, setStatus] = useState<ProductStatus>("draft");
    const [nameVi, setNameVi] = useState("");
    const [descriptionVi, setDescriptionVi] = useState("");
    const [nameEn, setNameEn] = useState("");
    const [descriptionEn, setDescriptionEn] = useState("");

    const [newSizeId, setNewSizeId] = useState<number>(0);
    const [newSku, setNewSku] = useState("");

    const [newImageUrl, setNewImageUrl] = useState("");
    const [newImageSortOrder, setNewImageSortOrder] = useState(0);
    const [pendingImages, setPendingImages] = useState<{ url: string; sortOrder: number }[]>([]);

    const [stockStoreId, setStockStoreId] = useState<number>(0);
    const [stockInputs, setStockInputs] = useState<Record<number, string>>({});

    useEffect(() => {
        if (!subCategoryId && allSubCategories.length > 0) {
            setSubCategoryId(allSubCategories[0].subCategoryId);
        }
    }, [allSubCategories, subCategoryId]);

    useEffect(() => {
        if (!newSizeId && sizes.length > 0) {
            setNewSizeId(sizes[0].sizeId);
        }
    }, [sizes, newSizeId]);

    useEffect(() => {
        if (!stockStoreId && stores.length > 0) {
            setStockStoreId(stores[0].storeId);
        }
    }, [stores, stockStoreId]);

    const productsQuery = useQuery({
        queryKey: ["admin-products", search, filterSubCategoryId, filterStatus],
        queryFn: () =>
            adminCatalogApi.getProducts({
                search: search || undefined,
                subCategoryId: filterSubCategoryId ? Number(filterSubCategoryId) : undefined,
                status: filterStatus || undefined,
            }),
    });

    const productDetailQuery = useQuery({
        queryKey: ["admin-product-detail", selectedProductId],
        queryFn: () => adminCatalogApi.getProduct(selectedProductId as number),
        enabled: selectedProductId !== null,
    });

    useEffect(() => {
        if (productDetailQuery.data) {
            populateForm(productDetailQuery.data);
        }
    }, [productDetailQuery.data]);

    function populateForm(detail: ProductDetail) {
        setSubCategoryId(detail.subCategoryId);
        setStyleCode(detail.styleCode);
        setSlug(detail.slug);
        setColorName(detail.colorName ?? "");
        setPrice(String(detail.price));
        setSalePrice(detail.salePrice !== null ? String(detail.salePrice) : "");
        setStatus(detail.status);
        setNameVi(detail.nameVi);
        setDescriptionVi(detail.descriptionVi ?? "");
        setNameEn(detail.nameEn);
        setDescriptionEn(detail.descriptionEn ?? "");
    }

    function resetToCreateNew() {
        setSelectedProductId(null);
        setError(null);
        setSuccess(null);
        setSubCategoryId(allSubCategories[0]?.subCategoryId ?? 0);
        setStyleCode("");
        setSlug("");
        setColorName("");
        setPrice("");
        setSalePrice("");
        setStatus("draft");
        setNameVi("");
        setDescriptionVi("");
        setNameEn("");
        setDescriptionEn("");
        setStockInputs({});
        setPendingImages([]);
    }

    const saveProductMutation = useMutation({
        mutationFn: async () => {
            const payload = {
                subCategoryId: Number(subCategoryId),
                styleCode,
                slug,
                colorName: colorName.trim() ? colorName.trim() : null,
                price: Number(price),
                salePrice: salePrice.trim() ? Number(salePrice) : null,
                status,
                publishedAt: status === "active" ? new Date().toISOString() : null,
                nameVi,
                descriptionVi: descriptionVi.trim() ? descriptionVi.trim() : null,
                nameEn,
                descriptionEn: descriptionEn.trim() ? descriptionEn.trim() : null,
            };
            if (selectedProductId) {
                return adminCatalogApi.updateProduct(selectedProductId, payload);
            }
            const created = await adminCatalogApi.createProduct(payload);
            for (const img of pendingImages) {
                await adminCatalogApi.addImage(created.productId, img);
            }
            return adminCatalogApi.getProduct(created.productId);
        },
        onSuccess: (saved) => {
            setError(null);
            setPendingImages([]);
            setSuccess(selectedProductId ? "Đã cập nhật sản phẩm." : "Đã tạo sản phẩm mới. Bạn có thể thêm size và tồn kho bên dưới.");
            setSelectedProductId(saved.productId);
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", saved.productId] });
        },
        onError: (err) => {
            setSuccess(null);
            setError(getApiErrorMessage(err));
        },
    });

    const addVariantMutation = useMutation({
        mutationFn: () =>
            adminCatalogApi.addVariant(selectedProductId as number, {
                sizeId: Number(newSizeId),
                sku: newSku,
            }),
        onSuccess: () => {
            setError(null);
            setNewSku("");
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const deleteVariantMutation = useMutation({
        mutationFn: (variantId: number) => adminCatalogApi.deleteVariant(variantId),
        onSuccess: () => {
            setError(null);
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const addImageMutation = useMutation({
        mutationFn: () =>
            adminCatalogApi.addImage(selectedProductId as number, {
                url: newImageUrl,
                sortOrder: Number(newImageSortOrder) || 0,
            }),
        onSuccess: () => {
            setError(null);
            setNewImageUrl("");
            setNewImageSortOrder((prev) => prev + 1);
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const uploadImageMutation = useMutation({
        mutationFn: async (file: File) => {
            const uploaded = await adminCatalogApi.uploadImageFile(file);
            if (!selectedProductId) {
                setPendingImages((prev) => [
                    ...prev,
                    { url: uploaded.url, sortOrder: Number(newImageSortOrder) || 0 },
                ]);
                return null;
            }
            return adminCatalogApi.addImage(selectedProductId, {
                url: uploaded.url,
                sortOrder: Number(newImageSortOrder) || 0,
            });
        },
        onSuccess: () => {
            setError(null);
            setNewImageSortOrder((prev) => prev + 1);
            if (selectedProductId) {
                queryClient.invalidateQueries({ queryKey: ["admin-products"] });
                queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
            }
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const updateImageOrderMutation = useMutation({
        mutationFn: ({ imageId, url, sortOrder }: { imageId: number; url: string; sortOrder: number }) =>
            adminCatalogApi.updateImage(imageId, { url, sortOrder }),
        onSuccess: () => {
            setError(null);
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const deleteImageMutation = useMutation({
        mutationFn: (imageId: number) => adminCatalogApi.deleteImage(imageId),
        onSuccess: () => {
            setError(null);
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const saveInventoryMutation = useMutation({
        mutationFn: ({ variantId, onHand }: { variantId: number; onHand: number }) =>
            adminCatalogApi.upsertInventory({
                storeId: Number(stockStoreId),
                variantId,
                onHand,
            }),
        onSuccess: () => {
            setError(null);
            setSuccess("Đã cập nhật tồn kho.");
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            queryClient.invalidateQueries({ queryKey: ["admin-product-detail", selectedProductId] });
            queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const detail = productDetailQuery.data;

    return (
        <div className="grid gap-6 xl:grid-cols-12">
            <section className="admin-card xl:col-span-5 p-5">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">Danh sách sản phẩm</h2>
                    <button
                        type="button"
                        onClick={resetToCreateNew}
                        className="btn-burgundy px-3 py-1.5 text-xs"
                    >
                        + Thêm sản phẩm
                    </button>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm tên, StyleCode, màu..."
                        className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
                    />
                    <select
                        value={filterSubCategoryId}
                        onChange={(e) => setFilterSubCategoryId(e.target.value)}
                        className="rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                    >
                        <option value="">Tất cả danh mục</option>
                        {allSubCategories.map((sub) => (
                            <option key={sub.subCategoryId} value={sub.subCategoryId}>
                                {sub.parentName} / {sub.nameVi}
                            </option>
                        ))}
                    </select>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                    >
                        <option value="">Mọi trạng thái</option>
                        {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.value}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mt-4 max-h-[680px] space-y-2 overflow-y-auto pr-1">
                    {productsQuery.isLoading ? (
                        <p className="text-sm text-neutral-500">Đang tải sản phẩm...</p>
                    ) : (productsQuery.data?.length ?? 0) === 0 ? (
                        <p className="text-sm text-neutral-500">Chưa có sản phẩm nào.</p>
                    ) : (
                        productsQuery.data?.map((item) => {
                            const isSelected = item.productId === selectedProductId;
                            return (
                                <button
                                    key={item.productId}
                                    type="button"
                                    onClick={() => {
                                        setError(null);
                                        setSuccess(null);
                                        setSelectedProductId(item.productId);
                                    }}
                                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                        isSelected
                                            ? "border-[#6B1D2F] bg-[#F9EFF1] shadow-sm"
                                            : "border-[#E6DCD5] hover:border-[#C59B5F]"
                                    }`}
                                >
                                    {item.primaryImageUrl ? (
                                        <img
                                            src={item.primaryImageUrl}
                                            alt={item.nameVi}
                                            className="h-14 w-12 rounded object-cover bg-neutral-100"
                                        />
                                    ) : (
                                        <div className="flex h-14 w-12 items-center justify-center rounded bg-neutral-100 text-[10px] text-neutral-400">
                                            No img
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-semibold text-neutral-900">
                                            {item.nameVi}
                                            {item.colorName ? ` · ${item.colorName}` : ""}
                                        </div>
                                        <div className="text-xs text-neutral-500">
                                            {item.styleCode} · {item.subCategoryNameVi}
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                                            <span className="font-semibold text-[#6B1D2F]">
                                                {item.price.toLocaleString("vi-VN")}đ
                                            </span>
                                            {item.salePrice !== null && (
                                                <span className="text-rose-600">
                                                    Sale: {item.salePrice.toLocaleString("vi-VN")}đ
                                                </span>
                                            )}
                                            <span className="rounded bg-neutral-200 px-1.5 py-0.5 text-[11px] text-neutral-700">
                                                {item.status}
                                            </span>
                                            <span className="text-neutral-500">
                                                {item.variantCount} size · tồn {item.totalOnHand}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </section>

            <section className="xl:col-span-7 space-y-6">
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {success}
                    </div>
                )}

                <div className="admin-card p-5">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">
                        {selectedProductId ? `Chỉnh sửa sản phẩm #${selectedProductId}` : "Thêm sản phẩm mới (theo màu)"}
                    </h2>
                    <form
                        className="mt-4 space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveProductMutation.mutate();
                        }}
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Danh mục con</label>
                                <select
                                    required
                                    value={subCategoryId || ""}
                                    onChange={(e) => setSubCategoryId(Number(e.target.value))}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                >
                                    <option value="" disabled>
                                        -- Chọn danh mục con --
                                    </option>
                                    {allSubCategories.map((sub) => (
                                        <option key={sub.subCategoryId} value={sub.subCategoryId}>
                                            {sub.parentName} / {sub.nameVi}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Trạng thái</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">
                                    StyleCode (gom màu cùng mẫu)
                                </label>
                                <input
                                    required
                                    value={styleCode}
                                    onChange={(e) => setStyleCode(e.target.value)}
                                    placeholder="TEE-BOX-01"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Màu sắc (ColorName)</label>
                                <input
                                    value={colorName}
                                    onChange={(e) => setColorName(e.target.value)}
                                    placeholder="Đen / Washed Charcoal"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Slug (duy nhất)</label>
                                <input
                                    required
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    placeholder="ao-thun-boxy-den"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Giá gốc (VND)</label>
                                <input
                                    required
                                    type="number"
                                    min={0}
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="490000"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Giá khuyến mãi (VND)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={salePrice}
                                    onChange={(e) => setSalePrice(e.target.value)}
                                    placeholder="Để trống nếu không giảm"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên sản phẩm (VI)</label>
                                <input
                                    required
                                    value={nameVi}
                                    onChange={(e) => setNameVi(e.target.value)}
                                    placeholder="Áo thun Boxy Logo"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên sản phẩm (EN)</label>
                                <input
                                    required
                                    value={nameEn}
                                    onChange={(e) => setNameEn(e.target.value)}
                                    placeholder="Boxy Logo T-Shirt"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Mô tả (VI)</label>
                                <textarea
                                    rows={3}
                                    value={descriptionVi}
                                    onChange={(e) => setDescriptionVi(e.target.value)}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Mô tả (EN)</label>
                                <textarea
                                    rows={3}
                                    value={descriptionEn}
                                    onChange={(e) => setDescriptionEn(e.target.value)}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saveProductMutation.isPending || allSubCategories.length === 0}
                            className="btn-burgundy px-5 py-2 text-sm"
                        >
                            {selectedProductId ? "Lưu thay đổi sản phẩm" : "Tạo sản phẩm"}
                        </button>
                    </form>
                </div>

                <div className="admin-card p-5">
                    <h3 className="text-base font-semibold text-[#6B1D2F]">
                        Hình ảnh sản phẩm <span className="text-xs font-normal text-neutral-500">(0: ảnh chính, 1: ảnh hover)</span>
                    </h3>
                    <form
                        className="mt-3 flex flex-wrap items-end gap-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!selectedProductId) {
                                if (!newImageUrl.trim()) return;
                                setPendingImages((prev) => [
                                    ...prev,
                                    { url: newImageUrl.trim(), sortOrder: Number(newImageSortOrder) || 0 },
                                ]);
                                setNewImageUrl("");
                                setNewImageSortOrder((prev) => prev + 1);
                                return;
                            }
                            addImageMutation.mutate();
                        }}
                    >
                        <div className="flex-1 min-w-52">
                            <label className="mb-1 block text-xs font-medium text-neutral-600">URL ảnh</label>
                            <input
                                required
                                value={newImageUrl}
                                onChange={(e) => setNewImageUrl(e.target.value)}
                                placeholder="https://... hoặc /uploads/..."
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="w-24">
                            <label className="mb-1 block text-xs font-medium text-neutral-600">Thứ tự</label>
                            <input
                                type="number"
                                value={newImageSortOrder}
                                onChange={(e) => setNewImageSortOrder(Number(e.target.value))}
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={addImageMutation.isPending}
                            className="btn-burgundy px-4 py-2 text-sm"
                        >
                            + Thêm URL
                        </button>
                        <label className="cursor-pointer rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50">
                            {uploadImageMutation.isPending ? "Đang tải..." : "Upload file"}
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.gif"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        uploadImageMutation.mutate(file);
                                        e.target.value = "";
                                    }
                                }}
                            />
                        </label>
                    </form>

                    {!selectedProductId && pendingImages.length > 0 && (
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                            {pendingImages.map((img, idx) => (
                                <div key={`${img.url}-${idx}`} className="rounded-lg border border-[#E6DCD5] p-2">
                                    <img
                                        src={img.url}
                                        alt={`Preview ${idx + 1}`}
                                        className="h-36 w-full rounded object-cover bg-neutral-100"
                                    />
                                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                                        <span className="text-neutral-500">Thứ tự: {img.sortOrder}</span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPendingImages((prev) => prev.filter((_, i) => i !== idx))
                                            }
                                            className="text-red-600 hover:underline"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {selectedProductId && detail && detail.images.length > 0 && (
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                            {detail.images.map((img) => (
                                <div key={img.imageId} className="rounded-lg border border-neutral-200 p-2">
                                    <img
                                        src={img.url}
                                        alt={`Product ${detail.productId}`}
                                        className="h-36 w-full rounded object-cover bg-neutral-100"
                                    />
                                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-1">
                                            <span className="text-neutral-500">Thứ tự:</span>
                                            <input
                                                type="number"
                                                defaultValue={img.sortOrder}
                                                onBlur={(e) => {
                                                    const next = Number(e.target.value);
                                                    if (next !== img.sortOrder) {
                                                        updateImageOrderMutation.mutate({
                                                            imageId: img.imageId,
                                                            url: img.url,
                                                            sortOrder: next,
                                                        });
                                                    }
                                                }}
                                                className="w-14 rounded border border-neutral-300 px-1.5 py-0.5 text-xs"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => deleteImageMutation.mutate(img.imageId)}
                                            className="text-red-600 hover:underline"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedProductId && detail && (
                    <>
                        <div className="admin-card p-5">
                            <h3 className="text-base font-semibold text-[#6B1D2F]">Biến thể Size & SKU</h3>
                            <form
                                className="mt-3 flex flex-wrap items-end gap-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    addVariantMutation.mutate();
                                }}
                            >
                                <div className="w-32">
                                    <label className="mb-1 block text-xs font-medium text-neutral-600">Size</label>
                                    <select
                                        required
                                        value={newSizeId || ""}
                                        onChange={(e) => setNewSizeId(Number(e.target.value))}
                                        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                    >
                                        {sizes.map((s) => (
                                            <option key={s.sizeId} value={s.sizeId}>
                                                {s.code}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1 min-w-44">
                                    <label className="mb-1 block text-xs font-medium text-neutral-600">SKU</label>
                                    <input
                                        required
                                        value={newSku}
                                        onChange={(e) => setNewSku(e.target.value)}
                                        placeholder="TEE-BOX-01-BLK-M"
                                        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={addVariantMutation.isPending || sizes.length === 0}
                                    className="btn-burgundy px-4 py-2 text-sm"
                                >
                                    + Thêm size
                                </button>
                            </form>

                            {detail.variants.length > 0 && (
                                <div className="mt-4 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-medium text-neutral-600">Cập nhật nhanh tồn kho theo kho:</span>
                                        <select
                                            value={stockStoreId || ""}
                                            onChange={(e) => setStockStoreId(Number(e.target.value))}
                                            className="rounded-lg border border-neutral-300 px-2.5 py-1 text-xs"
                                        >
                                            {stores.length === 0 && <option value="">Chưa có kho (thêm ở tab Size & Kho)</option>}
                                            {stores.map((st) => (
                                                <option key={st.storeId} value={st.storeId}>
                                                    {st.name} ({st.type})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                                                    <th className="py-2 pr-3">Size</th>
                                                    <th className="py-2 pr-3">SKU</th>
                                                    <th className="py-2 pr-3">Tổng tồn / Giữ</th>
                                                    <th className="py-2 pr-3">Nhập tồn kho</th>
                                                    <th className="py-2 text-right">Xóa</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100">
                                                {detail.variants.map((v) => {
                                                    const currentStoreInv = v.inventories.find((i) => i.storeId === stockStoreId);
                                                    const inputValue =
                                                        stockInputs[v.variantId] ??
                                                        String(currentStoreInv?.onHand ?? 0);

                                                    return (
                                                        <tr key={v.variantId}>
                                                            <td className="py-2 pr-3 font-medium">{v.sizeCode}</td>
                                                            <td className="py-2 pr-3 font-mono text-xs">{v.sku}</td>
                                                            <td className="py-2 pr-3 text-xs text-neutral-600">
                                                                {v.totalOnHand} / {v.totalReserved}
                                                            </td>
                                                            <td className="py-2 pr-3">
                                                                {stores.length > 0 && (
                                                                    <div className="flex items-center gap-1.5">
                                                                        <input
                                                                            type="number"
                                                                            min={0}
                                                                            value={inputValue}
                                                                            onChange={(e) =>
                                                                                setStockInputs((prev) => ({
                                                                                    ...prev,
                                                                                    [v.variantId]: e.target.value,
                                                                                }))
                                                                            }
                                                                            className="w-20 rounded border border-neutral-300 px-2 py-1 text-xs"
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                saveInventoryMutation.mutate({
                                                                                    variantId: v.variantId,
                                                                                    onHand: Number(inputValue) || 0,
                                                                                })
                                                                            }
                                                                            className="btn-burgundy px-2.5 py-1 text-xs"
                                                                        >
                                                                            Lưu
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="py-2 text-right">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => deleteVariantMutation.mutate(v.variantId)}
                                                                    className="text-xs text-red-600 hover:underline"
                                                                >
                                                                    Xóa
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>

                    </>
                )}
            </section>
        </div>
    );
}
