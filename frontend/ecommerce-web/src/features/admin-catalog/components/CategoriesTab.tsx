import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getApiErrorMessage } from "@/shared/api/http";
import { adminCatalogApi } from "../api";
import type { Category, SubCategory } from "../types";

interface CategoriesTabProps {
    categories: Category[];
}

export function CategoriesTab({ categories }: CategoriesTabProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);

    const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
    const [catSlug, setCatSlug] = useState("");
    const [catNameVi, setCatNameVi] = useState("");
    const [catNameEn, setCatNameEn] = useState("");
    const [catSortOrder, setCatSortOrder] = useState(0);

    const [editingSubId, setEditingSubId] = useState<number | null>(null);
    const [subCategoryParentId, setSubCategoryParentId] = useState<number>(categories[0]?.categoryId ?? 0);
    const [subSlug, setSubSlug] = useState("");
    const [subNameVi, setSubNameVi] = useState("");
    const [subNameEn, setSubNameEn] = useState("");
    const [subSortOrder, setSubSortOrder] = useState(0);

    const saveCategoryMutation = useMutation({
        mutationFn: async () => {
            const payload = {
                slug: catSlug,
                sortOrder: Number(catSortOrder) || 0,
                nameVi: catNameVi,
                nameEn: catNameEn,
            };
            if (editingCategoryId) {
                return adminCatalogApi.updateCategory(editingCategoryId, payload);
            }
            return adminCatalogApi.createCategory(payload);
        },
        onSuccess: () => {
            setError(null);
            resetCategoryForm();
            queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const saveSubCategoryMutation = useMutation({
        mutationFn: async () => {
            const payload = {
                categoryId: Number(subCategoryParentId),
                slug: subSlug,
                nameVi: subNameVi,
                nameEn: subNameEn,
                sortOrder: Number(subSortOrder) || 0,
            };
            if (editingSubId) {
                return adminCatalogApi.updateSubCategory(editingSubId, payload);
            }
            return adminCatalogApi.createSubCategory(payload);
        },
        onSuccess: () => {
            setError(null);
            resetSubForm();
            queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    function resetCategoryForm() {
        setEditingCategoryId(null);
        setCatSlug("");
        setCatNameVi("");
        setCatNameEn("");
        setCatSortOrder(0);
    }

    function resetSubForm() {
        setEditingSubId(null);
        setSubSlug("");
        setSubNameVi("");
        setSubNameEn("");
        setSubSortOrder(0);
    }

    function startEditCategory(cat: Category) {
        setEditingCategoryId(cat.categoryId);
        setCatSlug(cat.slug);
        setCatNameVi(cat.nameVi);
        setCatNameEn(cat.nameEn);
        setCatSortOrder(cat.sortOrder);
    }

    function startEditSubCategory(sub: SubCategory) {
        setEditingSubId(sub.subCategoryId);
        setSubCategoryParentId(sub.categoryId);
        setSubSlug(sub.slug);
        setSubNameVi(sub.nameVi);
        setSubNameEn(sub.nameEn);
        setSubSortOrder(sub.sortOrder);
    }

    return (
        <div className="space-y-6">
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="admin-card p-5">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">
                        {editingCategoryId ? "Sửa danh mục cha" : "Thêm danh mục cha"}
                    </h2>
                    <form
                        className="mt-4 space-y-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveCategoryMutation.mutate();
                        }}
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên (VI)</label>
                                <input
                                    required
                                    value={catNameVi}
                                    onChange={(e) => setCatNameVi(e.target.value)}
                                    placeholder="Ví dụ: Áo"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên (EN)</label>
                                <input
                                    required
                                    value={catNameEn}
                                    onChange={(e) => setCatNameEn(e.target.value)}
                                    placeholder="Ví dụ: Tops"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Slug</label>
                                <input
                                    required
                                    value={catSlug}
                                    onChange={(e) => setCatSlug(e.target.value)}
                                    placeholder="tops"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Thứ tự</label>
                                <input
                                    type="number"
                                    value={catSortOrder}
                                    onChange={(e) => setCatSortOrder(Number(e.target.value))}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 pt-1">
                            <button
                                type="submit"
                                disabled={saveCategoryMutation.isPending}
                                className="btn-burgundy px-4 py-2 text-sm"
                            >
                                {editingCategoryId ? "Cập nhật danh mục" : "Thêm danh mục"}
                            </button>
                            {editingCategoryId && (
                                <button
                                    type="button"
                                    onClick={resetCategoryForm}
                                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                                >
                                    Hủy
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="admin-card p-5">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">
                        {editingSubId ? "Sửa danh mục con" : "Thêm danh mục con"}
                    </h2>
                    <form
                        className="mt-4 space-y-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveSubCategoryMutation.mutate();
                        }}
                    >
                        <div>
                            <label className="mb-1 block text-xs font-medium text-neutral-600">Thuộc danh mục cha</label>
                            <select
                                required
                                value={subCategoryParentId || ""}
                                onChange={(e) => setSubCategoryParentId(Number(e.target.value))}
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            >
                                <option value="" disabled>
                                    -- Chọn danh mục cha --
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat.categoryId} value={cat.categoryId}>
                                        {cat.nameVi} ({cat.nameEn})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên (VI)</label>
                                <input
                                    required
                                    value={subNameVi}
                                    onChange={(e) => setSubNameVi(e.target.value)}
                                    placeholder="Ví dụ: Áo thun"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên (EN)</label>
                                <input
                                    required
                                    value={subNameEn}
                                    onChange={(e) => setSubNameEn(e.target.value)}
                                    placeholder="Ví dụ: T-Shirts"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Slug</label>
                                <input
                                    required
                                    value={subSlug}
                                    onChange={(e) => setSubSlug(e.target.value)}
                                    placeholder="t-shirts"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Thứ tự</label>
                                <input
                                    type="number"
                                    value={subSortOrder}
                                    onChange={(e) => setSubSortOrder(Number(e.target.value))}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 pt-1">
                            <button
                                type="submit"
                                disabled={saveSubCategoryMutation.isPending || categories.length === 0}
                                className="btn-burgundy px-4 py-2 text-sm"
                            >
                                {editingSubId ? "Cập nhật danh mục con" : "Thêm danh mục con"}
                            </button>
                            {editingSubId && (
                                <button
                                    type="button"
                                    onClick={resetSubForm}
                                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                                >
                                    Hủy
                                </button>
                            )}
                        </div>
                    </form>
                </section>
            </div>

            <section className="admin-card p-5">
                <h2 className="text-base font-semibold text-[#6B1D2F]">Danh sách danh mục</h2>
                {categories.length === 0 ? (
                    <p className="mt-3 text-sm text-neutral-500">Chưa có danh mục nào.</p>
                ) : (
                    <div className="mt-4 space-y-4">
                        {categories.map((cat) => (
                            <div key={cat.categoryId} className="rounded-lg border border-neutral-200 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <span className="font-semibold text-neutral-900">{cat.nameVi}</span>
                                        <span className="ml-2 text-sm text-neutral-500">({cat.nameEn})</span>
                                        <span className="ml-2 rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                                            /{cat.slug} · thứ tự {cat.sortOrder}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => startEditCategory(cat)}
                                        className="rounded border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                                    >
                                        Sửa
                                    </button>
                                </div>
                                {cat.subCategories.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {cat.subCategories.map((sub) => (
                                            <button
                                                key={sub.subCategoryId}
                                                type="button"
                                                onClick={() => startEditSubCategory(sub)}
                                                className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-800 hover:border-neutral-400"
                                            >
                                                <span className="font-medium">{sub.nameVi}</span>
                                                <span className="text-neutral-500">({sub.slug})</span>
                                                <span className="font-medium text-[#6B1D2F]">Sửa</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
