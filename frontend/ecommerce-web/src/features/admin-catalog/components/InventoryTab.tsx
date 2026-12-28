import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getApiErrorMessage } from "@/shared/api/http";
import { adminCatalogApi } from "../api";
import type { Store } from "../types";

interface InventoryTabProps {
    stores: Store[];
}

export function InventoryTab({ stores }: InventoryTabProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);
    const [filterStoreId, setFilterStoreId] = useState<string>("");
    const [search, setSearch] = useState("");
    const [draftValues, setDraftValues] = useState<Record<string, string>>({});

    const inventoryQuery = useQuery({
        queryKey: ["admin-inventory", filterStoreId, search],
        queryFn: () =>
            adminCatalogApi.getInventory({
                storeId: filterStoreId ? Number(filterStoreId) : undefined,
                search: search || undefined,
            }),
    });

    const updateMutation = useMutation({
        mutationFn: ({ storeId, variantId, onHand }: { storeId: number; variantId: number; onHand: number }) =>
            adminCatalogApi.upsertInventory({ storeId, variantId, onHand }),
        onSuccess: () => {
            setError(null);
            queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
            queryClient.invalidateQueries({ queryKey: ["admin-products"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    return (
        <div className="space-y-4">
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <section className="admin-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">Tồn kho theo cửa hàng / kho</h2>
                    <div className="flex flex-wrap gap-2">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm SKU, StyleCode, tên..."
                            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
                        />
                        <select
                            value={filterStoreId}
                            onChange={(e) => setFilterStoreId(e.target.value)}
                            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
                        >
                            <option value="">Tất cả kho</option>
                            {stores.map((st) => (
                                <option key={st.storeId} value={st.storeId}>
                                    {st.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                    {inventoryQuery.isLoading ? (
                        <p className="text-sm text-neutral-500">Đang tải tồn kho...</p>
                    ) : (inventoryQuery.data?.length ?? 0) === 0 ? (
                        <p className="text-sm text-neutral-500">
                            Chưa có bản ghi tồn kho. Bạn có thể nhập tồn kho trực tiếp trong tab Sản phẩm → Biến thể Size & SKU.
                        </p>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                                    <th className="py-2 pr-3">Kho</th>
                                    <th className="py-2 pr-3">Sản phẩm</th>
                                    <th className="py-2 pr-3">Màu</th>
                                    <th className="py-2 pr-3">Size</th>
                                    <th className="py-2 pr-3">SKU</th>
                                    <th className="py-2 pr-3">Tồn (OnHand)</th>
                                    <th className="py-2 pr-3">Đang giữ</th>
                                    <th className="py-2 pr-3">Khả dụng</th>
                                    <th className="py-2 text-right">Cập nhật</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {inventoryQuery.data?.map((row) => {
                                    const key = `${row.storeId}-${row.variantId}`;
                                    const value = draftValues[key] ?? String(row.onHand);
                                    return (
                                        <tr key={key}>
                                            <td className="py-2 pr-3 font-medium">{row.storeName}</td>
                                            <td className="py-2 pr-3">
                                                <div>{row.productNameVi}</div>
                                                <div className="text-xs text-neutral-400">{row.styleCode}</div>
                                            </td>
                                            <td className="py-2 pr-3 text-neutral-600">{row.colorName ?? "-"}</td>
                                            <td className="py-2 pr-3 font-medium">{row.sizeCode}</td>
                                            <td className="py-2 pr-3 font-mono text-xs">{row.sku}</td>
                                            <td className="py-2 pr-3">
                                                <input
                                                    type="number"
                                                    min={row.reserved}
                                                    value={value}
                                                    onChange={(e) =>
                                                        setDraftValues((prev) => ({
                                                            ...prev,
                                                            [key]: e.target.value,
                                                        }))
                                                    }
                                                    className="w-20 rounded border border-neutral-300 px-2 py-1 text-xs"
                                                />
                                            </td>
                                            <td className="py-2 pr-3 text-neutral-600">{row.reserved}</td>
                                            <td className="py-2 pr-3 font-semibold text-emerald-700">{row.available}</td>
                                            <td className="py-2 text-right">
                                                <button
                                                    type="button"
                                                    disabled={updateMutation.isPending}
                                                    onClick={() =>
                                                        updateMutation.mutate({
                                                            storeId: row.storeId,
                                                            variantId: row.variantId,
                                                            onHand: Number(value) || 0,
                                                        })
                                                    }
                                                    className="btn-burgundy px-3 py-1 text-xs"
                                                >
                                                    Lưu
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>
        </div>
    );
}
