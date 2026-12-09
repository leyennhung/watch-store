"use client";

import { useMemo, useState, useTransition } from "react";
import {
    canCancel,
    fmtTime,
    levelOf,
    nextActionLabel,
    REASON_LABEL,
    statusInfo,
    TYPE_LABEL,
    WAREHOUSES,
    whName,
    type ItemSettings,
    type ProductOption,
    type Receipt,
    type ReceiptInput,
    type ReceiptType,
    type StockRow,
} from "@/lib/admin-inventory";

type Props = {
    rows: StockRow[];
    options: ProductOption[];
    receipts: Receipt[];
    month: string;
};

type ApiResult<T = unknown> =
    | { ok: true; data: T }
    | { ok: false; message: string; errors?: Record<string, string> };

async function apiCall<T>(
    url: string,
    method: string,
    body?: unknown,
): Promise<ApiResult<T>> {
    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = await response.json().catch(() => ({}));
        return response.ok
            ? { ok: true, data }
            : {
                ok: false,
                message: data.message ?? "Thao tác không thành công.",
                errors: data.errors,
            };
    } catch {
        return { ok: false, message: "Không thể kết nối máy chủ." };
    }
}

const money = (value: number) =>
    new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);

const number = (value: number) =>
    new Intl.NumberFormat("vi-VN").format(value);

const shortDate = (value: string) =>
    value ? `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}` : "—";

const statusTone = (status: Receipt["status"]) => {
    if (status === "COMPLETED") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    if (status === "IN_TRANSIT") return "bg-sky-50 text-sky-700 ring-sky-200";
    if (status === "CANCELLED") return "bg-stone-100 text-stone-500 ring-stone-200";
    return "bg-amber-50 text-amber-800 ring-amber-200";
};

const levelTone = (level: ReturnType<typeof levelOf>) => {
    if (level === "out") return "bg-rose-50 text-rose-700";
    if (level === "low") return "bg-amber-50 text-amber-800";
    return "bg-emerald-50 text-emerald-700";
};

const initialReceipt = (): ReceiptInput => ({
    type: "IN",
    warehouse_id: "hn",
    to_warehouse_id: "hcm",
    partner: "",
    reason: undefined,
    reference: "",
    note: "",
    lines: [{ product_id: "", qty: 1, unit_cost: 0 }],
});

export default function InventoryView({ rows, options, receipts, month }: Props) {
    const [query, setQuery] = useState("");
    const [warehouse, setWarehouse] = useState("all");
    const [stockFilter, setStockFilter] = useState("all");
    const [collection, setCollection] = useState("all");
    const [movement, setMovement] = useState("all");
    const [activeTab, setActiveTab] = useState<"stock" | "receipts" | "settings">("stock");
    const [receiptTypeFilter, setReceiptTypeFilter] = useState("all");
    const [page, setPage] = useState(1);
    const pageSize = 5;
    const [notice, setNotice] = useState("");
    const [busy, startTransition] = useTransition();
    const [showReceiptForm, setShowReceiptForm] = useState(false);
    const [receiptForm, setReceiptForm] = useState<ReceiptInput>(initialReceipt);
    const [showSettings, setShowSettings] = useState<StockRow | null>(null);
    const [settingsForm, setSettingsForm] = useState<ItemSettings>({
        min_stock: 5,
        cost_price: 0,
        locations: {},
    });
    const [settingsErrors, setSettingsErrors] = useState<Record<string, string>>({});
    const [receiptErrors, setReceiptErrors] = useState<Record<string, string>>({});

    const collections = useMemo(
        () => [...new Set(rows.map((row) => row.collection).filter((v) => v && v !== "—"))].sort(),
        [rows],
    );
    const movements = useMemo(
        () => [...new Set(rows.map((row) => row.movement).filter((v) => v && v !== "—"))].sort(),
        [rows],
    );

    const filteredRows = useMemo(() => {
        const needle = query.trim().toLocaleLowerCase("vi");
        return rows.filter((row) => {
            const matchesText =
                !needle ||
                `${row.name} ${row.sku} ${row.collection} ${row.movement}`
                    .toLocaleLowerCase("vi")
                    .includes(needle);
            const level = levelOf(row);
            const matchesLevel =
                stockFilter === "all" ||
                (stockFilter === "low" && level === "low") ||
                (stockFilter === "out" && level === "out") ||
                (stockFilter === "ok" && level === "ok");
            const matchesWarehouse =
                warehouse === "all" ||
                (warehouse === "transit"
                    ? row.transit > 0
                    : (row.byWh[warehouse]?.qty ?? 0) > 0 || Boolean(row.byWh[warehouse]?.loc));
            return (
                matchesText &&
                matchesLevel &&
                matchesWarehouse &&
                (collection === "all" || row.collection === collection) &&
                (movement === "all" || row.movement === movement)
            );
        });
    }, [rows, query, stockFilter, warehouse, collection, movement]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const pageRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const stats = useMemo(() => {
        const units = rows.reduce((sum, row) => sum + row.total, 0);
        const low = rows.filter((row) => levelOf(row) === "low").length;
        const out = rows.filter((row) => levelOf(row) === "out").length;
        const transit = rows.reduce((sum, row) => sum + row.transit, 0);
        const value = rows.reduce((sum, row) => sum + row.cost * row.total, 0);
        return { units, low, out, transit, value };
    }, [rows]);

    const filteredReceipts = useMemo(
        () =>
            receipts.filter(
                (receipt) =>
                    receiptTypeFilter === "all" || receipt.type === receiptTypeFilter,
            ),
        [receipts, receiptTypeFilter],
    );

    const notify = (message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 4500);
    };

    const refreshPage = () => window.location.reload();

    const openSettings = (row: StockRow) => {
        setShowSettings(row);
        setSettingsErrors({});
        setSettingsForm({
            min_stock: row.min,
            cost_price: row.cost,
            locations: Object.fromEntries(
                WAREHOUSES.map((item) => [item.id, row.byWh[item.id]?.loc ?? ""]),
            ),
        });
    };

    const submitSettings = () => {
        if (!showSettings) return;
        startTransition(async () => {
            const result = await apiCall(
                `/api/admin/inventory/items/${encodeURIComponent(showSettings.id)}`,
                "PUT",
                settingsForm,
            );
            if (!result.ok) {
                setSettingsErrors(result.errors ?? {});
                notify(result.message);
                return;
            }
            notify("Đã cập nhật thiết lập mặt hàng.");
            setShowSettings(null);
            refreshPage();
        });
    };

    const submitReceipt = () => {
        const payload: ReceiptInput = {
            ...receiptForm,
            partner: receiptForm.partner.trim(),
            reference: receiptForm.reference.trim(),
            note: receiptForm.note.trim(),
            lines: receiptForm.lines
    .filter((line) => line.product_id && line.qty > 0)
    .map((line) => ({
        ...line,
        serials:
            receiptForm.type === "IN"
                ? (line.serials ?? []).map((serial) => serial.trim())
                : undefined,
    })),
        };
        startTransition(async () => {
            const result = await apiCall<{ id: string }>(
                "/api/admin/inventory/receipts",
                "POST",
                payload,
            );
            if (!result.ok) {
                setReceiptErrors(result.errors ?? {});
                notify(result.message);
                return;
            }
            notify(`Đã tạo phiếu ${result.data.id}.`);
            setShowReceiptForm(false);
            setReceiptForm(initialReceipt());
            setReceiptErrors({});
            refreshPage();
        });
    };

    const actOnReceipt = (receipt: Receipt, action: "advance" | "cancel") => {
        const label = action === "cancel" ? "hủy phiếu này" : "xác nhận bước tiếp theo của phiếu này";
        if (!window.confirm(`Bạn có chắc muốn ${label}?`)) return;
        startTransition(async () => {
            const result = await apiCall<{ id: string; status: string }>(
                `/api/admin/inventory/receipts/${encodeURIComponent(receipt.id)}`,
                "PATCH",
                { action },
            );
            if (!result.ok) {
                notify(result.message);
                return;
            }
            notify(action === "cancel" ? "Đã hủy phiếu." : "Đã cập nhật trạng thái phiếu.");
            refreshPage();
        });
    };

    const setLine = (index: number, patch: Partial<ReceiptInput["lines"][number]>) => {
        setReceiptForm((old) => ({
            ...old,
            lines: old.lines.map((line, i) => (i === index ? { ...line, ...patch } : line)),
        }));
    };

const setLineQty = (index: number, qty: number) => {
    const safeQty = Math.max(1, Math.min(9999, Math.floor(qty || 1)));

    setReceiptForm((old) => ({
        ...old,
        lines: old.lines.map((line, i) => {
            if (i !== index) return line;

            const serials = line.serials ?? [];

            return {
                ...line,
                qty: safeQty,
                serials: Array.from(
                    { length: safeQty },
                    (_, serialIndex) => serials[serialIndex] ?? ""
                ),
            };
        }),
    }));
};

const setLineSerial = (
    lineIndex: number,
    serialIndex: number,
    value: string
) => {
    setReceiptForm((old) => ({
        ...old,
        lines: old.lines.map((line, i) => {
            if (i !== lineIndex) return line;

            const serials = [...(line.serials ?? [])];
            serials[serialIndex] = value;

            return { ...line, serials };
        }),
    }));
};


    return (
        <main className="min-h-screen bg-[#f7f5f0] text-slate-800">
            <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
                <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div>
                        <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-stone-500">
                            Admin / Sản phẩm & kho hàng / <span className="text-[#8a6a2d]">Quản lý kho hàng</span>
                        </div>
                        <h1 className="font-serif text-3xl leading-tight text-[#242424] sm:text-4xl">
                            Quản lý kho hàng
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-500">
                            Theo dõi tồn kho theo từng kho, kiểm soát luân chuyển và quản lý
                            phiếu nhập xuất của cửa hàng đồng hồ.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => { setReceiptForm({ ...initialReceipt(), type: "IN" }); setShowReceiptForm(true); }} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-sm hover:bg-stone-50">
                            ＋ Tạo phiếu nhập
                        </button>
                        <button onClick={() => { setReceiptForm({ ...initialReceipt(), type: "OUT" }); setShowReceiptForm(true); }} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-sm hover:bg-stone-50">
                            ↗ Tạo phiếu xuất
                        </button>

                        <button onClick={refreshPage} className="rounded-md bg-[#8a6a2d] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#745722]">
                            ↻ Làm mới
                        </button>
                    </div>
                </div>

                {notice && (
                    <div role="status" className="mb-4 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm shadow-sm">
                        {notice}
                    </div>
                )}

                <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard title="Tổng sản phẩm" value={number(rows.length)} detail={`${number(stats.units)} sản phẩm trong kho`} icon="▤" />
                    <StatCard title="Cần kiểm tra tồn" value={number(stats.low + stats.out)} detail={`${stats.low} mặt hàng sắp hết · ${stats.out} hết hàng`} icon="△" alert={stats.low + stats.out > 0} />
                    {/* <StatCard title="Hàng đang luân chuyển" value={number(stats.transit)} detail="Số lượng đang vận chuyển giữa kho" icon="⇄" /> */}
                    <StatCard title="Giá trị tồn kho (giá vốn)" value={money(stats.value)} detail={`Kỳ báo cáo: ${month}`} icon="◇" />
                </section>

                <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-[0_2px_10px_rgba(30,25,15,0.03)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 sm:px-5">
                        <div className="flex flex-wrap gap-2">
                            <TabButton active={activeTab === "stock"} onClick={() => setActiveTab("stock")}>◈ Tổng quan tồn kho</TabButton>
                            <TabButton active={activeTab === "receipts"} onClick={() => setActiveTab("receipts")}>▤ Phiếu nhập / xuất / điều chuyển</TabButton>
                            <TabButton active={activeTab === "settings"} onClick={() => setActiveTab("settings")}>⚙ Thiết lập tồn kho</TabButton>
                        </div>
                        <span className="text-[11px] text-stone-400">Dữ liệu kho · cập nhật theo máy chủ</span>
                    </div>

                    {activeTab === "stock" && (
                        <>
                            <div className="border-b border-stone-100 bg-[#fdfcf9] px-4 py-3 sm:px-5">
                                <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a6a2d]">◆ Bộ lọc tồn kho</div>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.6fr)_repeat(4,minmax(135px,1fr))_auto]">
                                    <label className="relative block">
                                        <span className="sr-only">Tìm sản phẩm</span>
                                        <span className="pointer-events-none absolute left-3 top-2.5 text-stone-400">⌕</span>
                                        <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Tìm tên sản phẩm / SKU..." className="w-full rounded-md border border-stone-200 bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#a58a53]" />
                                    </label>
                                    {/* <select value={warehouse} onChange={(e) => { setWarehouse(e.target.value); setPage(1); }} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#a58a53]">
                                        <option value="all">Tất cả kho</option>
                                        {WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.full}</option>)}
                                        <option value="transit">Đang luân chuyển</option>
                                    </select> */}
                                    <select value={stockFilter} onChange={(e) => { setStockFilter(e.target.value); setPage(1); }} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#a58a53]">
                                        <option value="all">Mọi trạng thái</option><option value="ok">Đủ hàng</option><option value="low">Sắp hết</option><option value="out">Hết hàng</option>
                                    </select>
                                    <select value={collection} onChange={(e) => { setCollection(e.target.value); setPage(1); }} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#a58a53]">
                                        <option value="all">Tất cả bộ sưu tập</option>{collections.map((v) => <option key={v}>{v}</option>)}
                                    </select>
                                    <select value={movement} onChange={(e) => { setMovement(e.target.value); setPage(1); }} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#a58a53]">
                                        <option value="all">Tất cả bộ máy</option>{movements.map((v) => <option key={v}>{v}</option>)}
                                    </select>
                                    <button onClick={() => { setQuery(""); setWarehouse("all"); setStockFilter("all"); setCollection("all"); setMovement("all"); setPage(1); }} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs text-stone-600 hover:bg-stone-50">↻ Đặt lại</button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1000px] border-collapse text-left">
                                    <thead className="bg-[#f7f5f0] text-[10px] uppercase tracking-wide text-stone-500">
                                        <tr>
                                            <th className="w-10 px-4 py-3 font-semibold"><input aria-label="Chọn tất cả" type="checkbox" disabled className="accent-[#8a6a2d]" /></th>
                                            <th className="px-3 py-3 font-semibold">Sản phẩm / mã SKU</th>
                                            <th className="px-3 py-3 font-semibold">Bộ sưu tập / bộ máy</th>
                                            <th className="px-3 py-3 font-semibold">Tồn tại kho</th>
                                            <th className="px-3 py-3 text-right font-semibold">Giá vốn</th>
                                            <th className="px-3 py-3 text-center font-semibold">Tổng / khả dụng</th>
                                            <th className="px-3 py-3 text-center font-semibold">Đang chuyển</th>
                                            <th className="px-3 py-3 font-semibold">Tình trạng</th>
                                            <th className="px-3 py-3 text-right font-semibold">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100">
                                        {pageRows.map((row) => {
                                            const level = levelOf(row);
                                            return (
                                                <tr key={row.id} className="align-middle hover:bg-[#fdfcf9]">
                                                    <td className="px-4 py-4"><input aria-label={`Chọn ${row.name}`} type="checkbox" className="accent-[#8a6a2d]" /></td>
                                                    <td className="px-3 py-4">
                                                        <div className="flex min-w-[210px] items-center gap-3">
                                                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-[#f7f5f0]">
                                                                {row.image ? <img src={row.image} alt={row.name} className="h-full w-full object-contain mix-blend-multiply" /> : <div className="grid h-full place-items-center text-xl text-stone-400">◈</div>}
                                                            </div>
                                                            <div>
                                                                <div className="max-w-[230px] text-xs font-semibold leading-5 text-stone-800">{row.name}</div>
                                                                <div className="mt-0.5 text-[10px] tracking-wide text-stone-400">{row.sku || row.id}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-3 py-4">
                                                        <div className="text-[11px] text-stone-700">{row.collection}</div>
                                                        <div className="mt-1 text-[10px] text-stone-400">{row.movement}</div>
                                                    </td>
                                                    <td className="px-3 py-4">
                                                        <div className="flex max-w-[230px] flex-wrap gap-1">
                                                            {WAREHOUSES.filter((w) => row.byWh[w.id] && (row.byWh[w.id].qty > 0 || row.byWh[w.id].loc)).map((w) => (
                                                                <span key={w.id} title={row.byWh[w.id]?.loc} className="rounded border border-stone-200 bg-white px-2 py-1 text-[10px] text-stone-600">
                                                                    <span className="font-semibold">{w.name}</span> · {row.byWh[w.id]?.qty ?? 0}
                                                                </span>
                                                            ))}
                                                            {!WAREHOUSES.some((w) => row.byWh[w.id] && (row.byWh[w.id].qty > 0 || row.byWh[w.id].loc)) && <span className="text-xs text-stone-400">Chưa phân kho</span>}
                                                        </div>
                                                        {row.colors.length > 0 && <div className="mt-1.5 flex flex-wrap gap-1">{row.colors.slice(0, 4).map((c) => <span key={c.id} title={`${c.name}: ${c.stock}`} className="inline-flex items-center gap-1 text-[9px] text-stone-400"><i className="h-2 w-2 rounded-full border border-stone-300" style={{ backgroundColor: c.hex }} />{c.stock}</span>)}</div>}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-right text-xs font-medium text-stone-700">{money(row.cost)}</td>
                                                    <td className="px-3 py-4 text-center">
                                                        <div className="text-xs font-semibold text-stone-800">{number(row.total)} chiếc</div>
                                                        <div className="mt-1 text-[10px] text-stone-400">Khả dụng: <span className="font-semibold text-stone-600">{number(row.available)}</span></div>
                                                        {row.reserved > 0 && <div className="mt-1 text-[10px] text-amber-700">Giữ chỗ: {number(row.reserved)}</div>}
                                                    </td>
                                                    <td className="px-3 py-4 text-center">
                                                        <span className={`inline-flex rounded-md px-2 py-1 text-[10px] ${row.transit > 0 ? "bg-sky-50 text-sky-700" : "bg-stone-50 text-stone-400"}`}>{number(row.transit)} chiếc</span>
                                                    </td>
                                                    <td className="px-3 py-4">
                                                        <span className={`inline-flex rounded-md px-2 py-1.5 text-[10px] font-semibold ${levelTone(level)}`}>{level === "out" ? "Hết hàng" : level === "low" ? "Sắp hết" : "Đủ hàng"}</span>
                                                        <div className="mt-1 text-[10px] text-stone-400">Ngưỡng: {row.min}</div>
                                                    </td>
                                                    <td className="px-3 py-4 text-right">
                                                        <button onClick={() => openSettings(row)} className="rounded-md border border-stone-200 px-2.5 py-1.5 text-[10px] font-semibold text-stone-600 hover:border-[#a58a53] hover:text-[#806125]">⚙ Thiết lập</button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {pageRows.length === 0 && <tr><td colSpan={9} className="px-4 py-12 text-center text-sm text-stone-400">Không tìm thấy sản phẩm phù hợp.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex flex-col gap-3 border-t border-stone-100 px-4 py-3 text-[11px] text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                <span>Hiển thị {filteredRows.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredRows.length)} trong tổng số {filteredRows.length} sản phẩm</span>
                                <div className="flex items-center gap-1">
                                    <button disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded border border-stone-200 px-2.5 py-1.5 disabled:opacity-30">‹</button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, currentPage - 3), Math.max(3, currentPage + 2)).map((p) => <button key={p} onClick={() => setPage(p)} className={`rounded border px-2.5 py-1.5 ${p === currentPage ? "border-[#17283d] bg-[#17283d] text-white" : "border-stone-200 hover:bg-stone-50"}`}>{p}</button>)}
                                    <button disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded border border-stone-200 px-2.5 py-1.5 disabled:opacity-30">›</button>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === "receipts" && (
                        <div className="p-4 sm:p-5">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div><h2 className="font-serif text-xl text-stone-800">Phiếu nhập xuất &amp; điều chuyển</h2><p className="mt-1 text-xs text-stone-500">Theo dõi tiến trình và xác nhận từng phiếu.</p></div>
                                <select value={receiptTypeFilter} onChange={(e) => setReceiptTypeFilter(e.target.value)} className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs"><option value="all">Tất cả loại phiếu</option><option value="IN">Phiếu nhập kho</option><option value="OUT">Phiếu xuất kho</option><option value="TRANSFER">Điều chuyển kho</option></select>
                            </div>
                            <div className="grid gap-3 lg:grid-cols-2">
                                {filteredReceipts.map((receipt) => {
                                    const status = statusInfo(receipt);
                                    const next = nextActionLabel(receipt);
                                    return (
                                        <article key={receipt.id} className="rounded-lg border border-stone-200 bg-[#fdfcf9] p-4">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div><div className="text-[10px] font-semibold uppercase tracking-wide text-[#8a6a2d]">{TYPE_LABEL[receipt.type]}</div><h3 className="mt-1 text-sm font-bold text-stone-800">{receipt.id}</h3><p className="mt-1 text-[11px] text-stone-500">{shortDate(receipt.created_at)} · {fmtTime(receipt.created_at)} · {receipt.created_by}</p></div>
                                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusTone(receipt.status)}`}>{status.label}</span>
                                            </div>
                                            <div className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-white p-3 text-xs">
                                                {/* <div><div className="text-[10px] text-stone-400">Kho thực hiện</div><div className="mt-1 font-semibold">{whName(receipt.warehouse_id)}</div></div> */}
                                                <div><div className="text-[10px] text-stone-400">{receipt.type === "TRANSFER" ? "Kho đích" : "Đối tác"}</div><div className="mt-1 font-semibold">{receipt.type === "TRANSFER" ? whName(receipt.to_warehouse_id ?? "") : receipt.partner || "—"}</div></div>
                                                <div><div className="text-[10px] text-stone-400">Số dòng sản phẩm</div><div className="mt-1 font-semibold">{receipt.lines.length} mặt hàng</div></div>
                                                <div><div className="text-[10px] text-stone-400">Tổng số lượng</div><div className="mt-1 font-semibold">{number(receipt.lines.reduce((sum, line) => sum + line.qty, 0))} chiếc</div></div>
                                            </div>
                                            <div className="mt-3 space-y-1.5">{receipt.lines.map((line, index) => { const product = options.find((p) => p.id === line.product_id); return <div key={`${line.product_id}-${index}`} className="flex items-center justify-between gap-3 text-xs"><span className="truncate text-stone-600">{product?.name ?? line.product_id}</span><span className="shrink-0 font-semibold text-stone-700">× {line.qty}</span></div>; })}</div>
                                            {receipt.reference && <p className="mt-2 text-[10px] text-stone-400">Tham chiếu: {receipt.reference}</p>}
                                            <div className="mt-4 flex flex-wrap justify-end gap-2">
                                                {canCancel(receipt) && <button disabled={busy} onClick={() => actOnReceipt(receipt, "cancel")} className="rounded-md border border-rose-200 bg-white px-3 py-2 text-[10px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Hủy phiếu</button>}
                                                {next && <button disabled={busy} onClick={() => actOnReceipt(receipt, "advance")} className="rounded-md bg-[#17283d] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#263d56] disabled:opacity-50">{next}</button>}
                                            </div>
                                        </article>
                                    );
                                })}
                                {filteredReceipts.length === 0 && <div className="rounded-lg border border-dashed border-stone-300 p-10 text-center text-sm text-stone-400 lg:col-span-2">Chưa có phiếu phù hợp bộ lọc.</div>}
                            </div>
                        </div>
                    )}

                    {activeTab === "settings" && (
                        <div className="p-4 sm:p-5">
                            <h2 className="font-serif text-xl text-stone-800">Quản lý kho hàng</h2>
                            <p className="mb-4 mt-1 text-xs text-stone-500">Chỉnh ngưỡng cảnh báo, giá vốn và vị trí lưu trữ của từng mặt hàng.</p>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {rows.map((row) => <button key={row.id} onClick={() => openSettings(row)} className="flex items-center gap-3 rounded-lg border border-stone-200 p-3 text-left hover:border-[#b6a06f] hover:bg-[#fdfcf9]"><div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-[#f7f5f0]">{row.image && <img src={row.image} alt="" className="h-full w-full object-contain" />}</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{row.name}</div><div className="mt-1 text-[10px] text-stone-400">{row.sku} · Ngưỡng {row.min}</div></div><span className="text-xs text-[#8a6a2d]">Sửa ↗</span></button>)}
                            </div>
                        </div>
                    )}
                </section>

                <section className="mt-5 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-[0_2px_10px_rgba(30,25,15,0.03)] sm:p-5">
                        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-sans text-lg font-semibold text-stone-800">▤ Phiếu nhập/xuất gần đây</h2><button onClick={() => setActiveTab("receipts")} className="text-[10px] font-semibold uppercase tracking-wide text-[#8a6a2d] hover:underline">Xem tất cả phiếu →</button></div>
                        <div className="space-y-2">
                            {receipts.slice(0, 4).map((receipt) => {
                                const status = statusInfo(receipt);
                                return <div key={receipt.id} className="flex flex-col gap-3 rounded-lg border border-stone-100 bg-[#fdfcf9] p-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex min-w-0 items-start gap-3"><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${receipt.type === "IN" ? "bg-amber-100 text-amber-800" : receipt.type === "OUT" ? "bg-slate-200 text-slate-700" : "bg-sky-100 text-sky-700"}`}>{receipt.type === "IN" ? "↓" : receipt.type === "OUT" ? "↑" : "⇄"}</div><div className="min-w-0"><div className="text-xs font-semibold text-stone-800">{receipt.id} <span className="ml-1 font-normal text-stone-400">{TYPE_LABEL[receipt.type]}</span></div><div className="mt-1 truncate text-[11px] text-stone-500">{receipt.lines.length} mặt hàng · {receipt.lines.reduce((sum, line) => sum + line.qty, 0)} chiếc · {shortDate(receipt.created_at)}</div></div></div>
                                    <div className="flex shrink-0 items-center gap-2"><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusTone(receipt.status)}`}>{status.label}</span>{nextActionLabel(receipt) && <button onClick={() => actOnReceipt(receipt, "advance")} className="rounded bg-[#17283d] px-2.5 py-1.5 text-[10px] font-semibold text-white">Xử lý</button>}</div>
                                </div>;
                            })}
                            {receipts.length === 0 && <p className="rounded-lg bg-[#fdfcf9] p-6 text-center text-xs text-stone-400">Chưa có phiếu nhập xuất nào.</p>}
                        </div>
                    </div>
                    <aside className="space-y-3">
                        <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5"><h2 className="font-serif text-lg text-stone-800">◉ Quy trình kho &amp; hướng dẫn</h2><div className="mt-3 space-y-3"><Guide title="Đồng bộ tồn kho tự động" text="Khi xác nhận phiếu, hệ thống cập nhật số lượng tồn và trạng thái sản phẩm. Hãy kiểm tra kho nguồn trước khi xuất hoặc điều chuyển." /><Guide title="Phiếu xuất & mã giao hàng" text="Nên điền mã tham chiếu hoặc mã đơn hàng để dễ đối soát khi bàn giao và kiểm kê." /><Guide title="Cảnh báo tồn kho" text="Mặt hàng có số lượng khả dụng bằng hoặc thấp hơn ngưỡng thiết lập sẽ được đánh dấu để kiểm tra." /></div></div>
                        <div className="rounded-xl border border-[#e7dcc3] bg-[#fbf5e8] p-4"><div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a6a2d]">✧ Mẹo quản lý kho</div><p className="mt-2 text-xs leading-5 text-stone-600">Thiết lập vị trí kệ cho từng kho giúp nhân viên tìm sản phẩm nhanh hơn và giảm sai sót khi kiểm kê.</p><button onClick={() => setActiveTab("settings")} className="mt-3 rounded-md border border-[#d8c49a] bg-white px-3 py-2 text-[10px] font-semibold text-[#765820] hover:bg-[#fffdf8]">Thiết lập vị trí kho ↗</button></div>
                    </aside>
                </section>
            </div>

            {showReceiptForm && (
                <Modal title="Nhập kho hàng" subtitle="Điền thông tin phiếu và danh sách mặt hàng." onClose={() => setShowReceiptForm(false)}>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Loại phiếu"><select value={receiptForm.type} onChange={(e) => setReceiptForm((old) => ({ ...old, type: e.target.value as ReceiptType, reason: undefined }))} className="field"><option value="IN">Phiếu nhập kho</option><option value="OUT">Phiếu xuất kho</option><option value="TRANSFER">Điều chuyển kho</option></select></Field>
                        {/* <Field label="Kho nguồn / kho thực hiện"><select value={receiptForm.warehouse_id} onChange={(e) => setReceiptForm((old) => ({ ...old, warehouse_id: e.target.value }))} className="field">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.full}</option>)}</select></Field> */}
                        {receiptForm.type === "TRANSFER" ? <Field label="Kho đích"><select value={receiptForm.to_warehouse_id ?? "hcm"} onChange={(e) => setReceiptForm((old) => ({ ...old, to_warehouse_id: e.target.value }))} className="field">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.full}</option>)}</select>{receiptErrors.to_warehouse_id && <ErrorText>{receiptErrors.to_warehouse_id}</ErrorText>}</Field> : <Field label={receiptForm.type === "IN" ? "Nhà cung cấp / nguồn nhập" : "Người nhận / khách hàng"}><input value={receiptForm.partner} onChange={(e) => setReceiptForm((old) => ({ ...old, partner: e.target.value }))} className="field" placeholder="Nhập tên đối tác" />{receiptErrors.partner && <ErrorText>{receiptErrors.partner}</ErrorText>}</Field>}
                        {receiptForm.type === "OUT" && <Field label="Lý do xuất"><select value={receiptForm.reason ?? ""} onChange={(e) => setReceiptForm((old) => ({ ...old, reason: (e.target.value || undefined) as ReceiptInput["reason"] }))} className="field"><option value="">Chọn lý do</option><option value="SALE">{REASON_LABEL.SALE}</option><option value="RETURN">{REASON_LABEL.RETURN}</option><option value="ADJUST">{REASON_LABEL.ADJUST}</option></select>{receiptErrors.reason && <ErrorText>{receiptErrors.reason}</ErrorText>}</Field>}
                        <Field label="Mã tham chiếu"><input value={receiptForm.reference} onChange={(e) => setReceiptForm((old) => ({ ...old, reference: e.target.value }))} className="field" placeholder="VD: PO-2026-001" /></Field>
                        <Field label="Ghi chú"><input value={receiptForm.note} onChange={(e) => setReceiptForm((old) => ({ ...old, note: e.target.value }))} className="field" placeholder="Ghi chú thêm (nếu có)" /></Field>
                    </div>
                    
<div className="mt-5 border-t border-stone-100 pt-4">
    <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Danh sách sản phẩm</h3>

        <button
            onClick={() =>
                setReceiptForm((old) => ({
                    ...old,
                    lines: [
                        ...old.lines,
                        {
                            product_id: "",
                            qty: 1,
                            unit_cost: 0,
                            serials: [""],
                        },
                    ],
                }))
            }
            className="rounded-md border border-stone-200 px-2.5 py-1.5 text-[11px] font-semibold text-stone-600"
        >
            ＋ Thêm dòng
        </button>
    </div>

    <div className="space-y-3">
        {receiptForm.lines.map((line, index) => {
            const chosen = options.find(
                (item) => item.id === line.product_id
            );

            return (
                <div
                    key={index}
                    className="rounded-lg bg-[#fdfcf9] p-3"
                >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_90px_140px_auto] sm:items-end">
                        <Field label={`Sản phẩm ${index + 1}`}>
                            <select
                                value={line.product_id}
                                onChange={(e) =>
                                    setLine(index, {
                                        product_id: e.target.value,
                                        unit_cost:
                                            options.find(
                                                (item) =>
                                                    item.id === e.target.value
                                            )?.cost ?? 0,
                                    })
                                }
                                className="field"
                            >
                                <option value="">Chọn sản phẩm</option>

                                {options.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name} · {item.sku}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Số lượng">
                            <input
                                type="number"
                                min={1}
                                max={9999}
                                step={1}
                                value={line.qty}
                                onChange={(e) =>
                                    setLineQty(index, Number(e.target.value))
                                }
                                className="field"
                            />
                        </Field>

                        {receiptForm.type === "IN" ? (
                            <Field label="Giá nhập / chiếc">
                                <input
                                    type="number"
                                    min={0}
                                    value={line.unit_cost ?? chosen?.cost ?? 0}
                                    onChange={(e) =>
                                        setLine(index, {
                                            unit_cost: Number(e.target.value),
                                        })
                                    }
                                    className="field"
                                />
                            </Field>
                        ) : (
                            <div className="pb-2 text-[10px] text-stone-400">
                                {chosen
                                    ? `Tồn kho: ${number(chosen.stock[receiptForm.warehouse_id] ?? 0)}`
                                    : "Chọn sản phẩm"}
                            </div>
                        )}

                        <button
                            disabled={receiptForm.lines.length <= 1}
                            onClick={() =>
                                setReceiptForm((old) => ({
                                    ...old,
                                    lines: old.lines.filter(
                                        (_, i) => i !== index
                                    ),
                                }))
                            }
                            className="mb-1 rounded border border-stone-200 px-2 py-2 text-xs text-stone-500 disabled:opacity-30"
                        >
                            ×
                        </button>
                    </div>

                    {/* Nhập serial cho từng sản phẩm */}
                    {receiptForm.type === "IN" && (
                        <div className="mt-4 rounded-md border border-stone-200 bg-white p-3">
                            <div className="mb-3 flex items-center justify-between">
                                <label className="text-xs font-semibold text-stone-700">
                                    Serial sản phẩm
                                </label>

                                <span className="text-[10px] text-stone-400">
                                    {(line.serials ?? []).filter(
                                        (serial) => serial.trim()
                                    ).length} / {line.qty} serial
                                </span>
                            </div>

                            <div className="grid gap-2 sm:grid-cols-2">
                                {Array.from(
                                    { length: line.qty },
                                    (_, serialIndex) => (
                                        <Field
                                            key={serialIndex}
                                            label={`Serial ${serialIndex + 1}`}
                                        >
                                            <input
                                                type="text"
                                                value={
                                                    line.serials?.[serialIndex] ?? ""
                                                }
                                                onChange={(e) =>
                                                    setLineSerial(
                                                        index,
                                                        serialIndex,
                                                        e.target.value
                                                    )
                                                }
                                                className="field"
                                                placeholder={`Nhập serial ${serialIndex + 1}`}
                                            />
                                        </Field>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            );
        })}
    </div>

    {receiptErrors.lines && (
        <ErrorText>{receiptErrors.lines}</ErrorText>
    )}

    {Object.entries(receiptErrors)
        .filter(([key]) => key.startsWith("line:"))
        .map(([key, message]) => (
            <ErrorText key={key}>{message}</ErrorText>
        ))}
</div>

                    <div className="mt-5 flex justify-end gap-2 border-t border-stone-100 pt-4"><button onClick={() => setShowReceiptForm(false)} className="rounded-md border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600">Đóng</button><button disabled={busy} onClick={submitReceipt} className="rounded-md bg-[#17283d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Đang lưu..." : "Tạo phiếu"}</button></div>
                </Modal>
            )}

            {showSettings && (
                <Modal title="Thiết lập tồn kho" subtitle={showSettings.name} onClose={() => setShowSettings(null)}>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Ngưỡng cảnh báo tồn"><input type="number" min={0} step={1} value={settingsForm.min_stock} onChange={(e) => setSettingsForm((old) => ({ ...old, min_stock: Number(e.target.value) }))} className="field" />{settingsErrors.min_stock && <ErrorText>{settingsErrors.min_stock}</ErrorText>}</Field>
                        <Field label="Giá vốn (VND)"><input type="number" min={0} value={settingsForm.cost_price} onChange={(e) => setSettingsForm((old) => ({ ...old, cost_price: Number(e.target.value) }))} className="field" />{settingsErrors.cost_price && <ErrorText>{settingsErrors.cost_price}</ErrorText>}</Field>
                    </div>
                    <div className="mt-4"><h3 className="mb-3 text-sm font-semibold">Vị trí theo kho</h3><div className="grid gap-3 sm:grid-cols-2">{WAREHOUSES.map((w) => <Field key={w.id} label={w.full}><input value={settingsForm.locations[w.id] ?? ""} onChange={(e) => setSettingsForm((old) => ({ ...old, locations: { ...old.locations, [w.id]: e.target.value } }))} className="field" placeholder="VD: Kệ B1-01" /></Field>)}</div></div>
                    <div className="mt-5 flex justify-end gap-2 border-t border-stone-100 pt-4"><button onClick={() => setShowSettings(null)} className="rounded-md border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600">Hủy</button><button disabled={busy} onClick={submitSettings} className="rounded-md bg-[#17283d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Đang lưu..." : "Lưu thiết lập"}</button></div>
                </Modal>
            )}
        </main>
    );
}

function StatCard({ title, value, detail, icon, alert = false }: { title: string; value: string; detail: string; icon: string; alert?: boolean }) {
    return <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-[0_2px_10px_rgba(30,25,15,0.03)]"><div className="flex items-start justify-between gap-3"><div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">{title}</div><span className={`grid h-8 w-8 place-items-center rounded-md text-sm ${alert ? "bg-rose-50 text-rose-600" : "bg-[#f8f3e8] text-[#8a6a2d]"}`}>{icon}</span></div><div className={`mt-3 font-serif text-3xl ${alert ? "text-rose-600" : "text-stone-800"}`}>{value}</div><div className="mt-2 text-[11px] text-stone-500">{detail}</div></div>;
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return <button onClick={onClick} className={`rounded-md px-3 py-2 text-[11px] font-semibold transition ${active ? "bg-[#f8f3e8] text-[#765820]" : "text-stone-500 hover:bg-stone-50 hover:text-stone-800"}`}>{children}</button>;
}

function Guide({ title, text }: { title: string; text: string }) {
    return <div className="rounded-lg border border-stone-100 bg-[#fdfcf9] p-3"><h3 className="text-xs font-semibold text-stone-800">{title}</h3><p className="mt-1.5 text-[11px] leading-5 text-stone-500">{text}</p></div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return <label className="block min-w-0"><span className="mb-1.5 block text-[11px] font-semibold text-stone-600">{label}</span>{children}</label>;
}

function ErrorText({ children }: { children: React.ReactNode }) {
    return <span className="mt-1 block text-[10px] text-rose-600">{children}</span>;
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }) {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={title}><div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl"><div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4"><div><h2 className="font-serif text-xl text-stone-800">{title}</h2>{subtitle && <p className="mt-1 text-xs text-stone-500">{subtitle}</p>}</div><button onClick={onClose} aria-label="Đóng" className="rounded-md px-2 py-1 text-xl text-stone-400 hover:bg-stone-100">×</button></div><div className="p-5">{children}</div></div></div>;
}
