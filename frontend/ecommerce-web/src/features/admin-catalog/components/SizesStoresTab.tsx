import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getApiErrorMessage } from "@/shared/api/http";
import { adminCatalogApi } from "../api";
import type { Size, Store, StoreType } from "../types";

interface SizesStoresTabProps {
    sizes: Size[];
    stores: Store[];
}

export function SizesStoresTab({ sizes, stores }: SizesStoresTabProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);

    const [editingSizeId, setEditingSizeId] = useState<number | null>(null);
    const [sizeCode, setSizeCode] = useState("");
    const [sizeSortOrder, setSizeSortOrder] = useState(0);

    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [storeType, setStoreType] = useState<StoreType>("warehouse");

    const saveSizeMutation = useMutation({
        mutationFn: async () => {
            const payload = { code: sizeCode, sortOrder: Number(sizeSortOrder) || 0 };
            if (editingSizeId) {
                return adminCatalogApi.updateSize(editingSizeId, payload);
            }
            return adminCatalogApi.createSize(payload);
        },
        onSuccess: () => {
            setError(null);
            setEditingSizeId(null);
            setSizeCode("");
            setSizeSortOrder(0);
            queryClient.invalidateQueries({ queryKey: ["admin-sizes"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

    const createStoreMutation = useMutation({
        mutationFn: () =>
            adminCatalogApi.createStore({
                name: storeName,
                address: storeAddress,
                countryCode: "VN",
                type: storeType,
            }),
        onSuccess: () => {
            setError(null);
            setStoreName("");
            setStoreAddress("");
            setStoreType("warehouse");
            queryClient.invalidateQueries({ queryKey: ["admin-stores"] });
        },
        onError: (err) => setError(getApiErrorMessage(err)),
    });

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
                        {editingSizeId ? "Sửa Size" : "Thêm Size"}
                    </h2>
                    <form
                        className="mt-4 flex flex-wrap items-end gap-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveSizeMutation.mutate();
                        }}
                    >
                        <div className="flex-1 min-w-32">
                            <label className="mb-1 block text-xs font-medium text-neutral-600">Mã Size</label>
                            <input
                                required
                                maxLength={10}
                                value={sizeCode}
                                onChange={(e) => setSizeCode(e.target.value)}
                                placeholder="S, M, L, XL, FREE..."
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="w-28">
                            <label className="mb-1 block text-xs font-medium text-neutral-600">Thứ tự</label>
                            <input
                                type="number"
                                value={sizeSortOrder}
                                onChange={(e) => setSizeSortOrder(Number(e.target.value))}
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={saveSizeMutation.isPending}
                            className="btn-burgundy px-4 py-2 text-sm"
                        >
                            {editingSizeId ? "Cập nhật" : "Thêm Size"}
                        </button>
                        {editingSizeId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingSizeId(null);
                                    setSizeCode("");
                                    setSizeSortOrder(0);
                                }}
                                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-700"
                            >
                                Hủy
                            </button>
                        )}
                    </form>

                    <div className="mt-4 flex flex-wrap gap-2">
                        {sizes.length === 0 ? (
                            <p className="text-sm text-neutral-500">Chưa có size nào.</p>
                        ) : (
                            sizes.map((s) => (
                                <button
                                    key={s.sizeId}
                                    type="button"
                                    onClick={() => {
                                        setEditingSizeId(s.sizeId);
                                        setSizeCode(s.code);
                                        setSizeSortOrder(s.sortOrder);
                                    }}
                                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm font-medium text-neutral-800 hover:border-neutral-400"
                                >
                                    {s.code} <span className="text-xs text-neutral-400">#{s.sortOrder}</span>
                                </button>
                            ))
                        )}
                    </div>
                </section>

                <section className="admin-card p-5">
                    <h2 className="text-base font-semibold text-[#6B1D2F]">Thêm Kho / Cửa hàng</h2>
                    <form
                        className="mt-4 space-y-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            createStoreMutation.mutate();
                        }}
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Tên kho / cửa hàng</label>
                                <input
                                    required
                                    value={storeName}
                                    onChange={(e) => setStoreName(e.target.value)}
                                    placeholder="Kho tổng HCM"
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-600">Loại</label>
                                <select
                                    value={storeType}
                                    onChange={(e) => setStoreType(e.target.value as StoreType)}
                                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                                >
                                    <option value="warehouse">warehouse (Kho)</option>
                                    <option value="store">store (Cửa hàng)</option>
                                    <option value="stockist">stockist (Đại lý)</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-neutral-600">Địa chỉ</label>
                            <input
                                required
                                value={storeAddress}
                                onChange={(e) => setStoreAddress(e.target.value)}
                                placeholder="Quận 1, TP.HCM"
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={createStoreMutation.isPending}
                            className="btn-burgundy px-4 py-2 text-sm"
                        >
                            Thêm kho / cửa hàng
                        </button>
                    </form>

                    <div className="mt-4 space-y-2">
                        {stores.length === 0 ? (
                            <p className="text-sm text-neutral-500">Chưa có kho hoặc cửa hàng nào.</p>
                        ) : (
                            stores.map((st) => (
                                <div key={st.storeId} className="rounded-lg border border-neutral-200 px-3 py-2 text-sm">
                                    <div className="font-medium text-neutral-900">
                                        {st.name}{" "}
                                        <span className="ml-1 rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                                            {st.type}
                                        </span>
                                    </div>
                                    <div className="text-xs text-neutral-500">{st.address}</div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
