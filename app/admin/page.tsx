"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrency } from "@/app/context/CurrencyContext";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Users,
  AlertTriangle,
  CalendarPlus,
  Trash2,
  Eye,
  Mail,
  Download,
  ArrowLeft,
  X,
  Tag,
  CreditCard,
} from "lucide-react";

const ADMIN_EMAILS = ["getsurefixedgames@gmail.com", "smootyefects@gmail.com"];

type OrderItem = {
  id: string;
  name: string;
  price?: number;
  quantity?: number;
};

type AdminOrder = {
  id: string;
  user_id?: string;
  user_email: string;
  client_name?: string;
  client_avatar?: string | null;
  items: OrderItem[];
  total_price: number;
  status: string;
  payment_method?: string;
  promo_code?: string | null;
  receipt_url?: string | null;
  proof_url?: string | null;
  payment_proof_url?: string | null;
  created_at: string;
  expires_at?: string | null;
};

type FilterType = "all" | "pending" | "active" | "expiring" | "expired" | "rejected";

export default function AdminPanel() {
  const { isLoaded, isSignedIn, user } = useUser();
  const router = useRouter();
  const { convert } = useCurrency();

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedDuration, setSelectedDuration] = useState<Record<string, number>>({});
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const isAdmin =
    isLoaded &&
    isSignedIn &&
    ADMIN_EMAILS.includes(user?.primaryEmailAddress?.emailAddress || "");

  useEffect(() => {
    if (isLoaded && (!isSignedIn || !isAdmin)) {
      router.push("/");
    }
  }, [isLoaded, isSignedIn, isAdmin, router]);

  async function loadOrders(showSpinner = false) {
    if (showSpinner) setRefreshing(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/orders");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load orders");
      setOrders(json.orders || []);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to load orders");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      void loadOrders();
    }
  }, [isAdmin]);

  function getSubscriptionState(order: AdminOrder) {
    if (order.status.startsWith("pending")) {
      return { key: "pending", label: "Pending Verification", daysLeft: null };
    }
    if (order.status === "rejected") {
      return { key: "rejected", label: "Rejected / Revoked", daysLeft: null };
    }
    if (order.status === "completed") {
      if (!order.expires_at) {
        return { key: "active", label: "Active (Lifetime)", daysLeft: null };
      }
      const diffMs = new Date(order.expires_at).getTime() - Date.now();
      const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (daysLeft <= 0) {
        return { key: "expired", label: "Expired", daysLeft: 0 };
      }
      if (daysLeft <= 14) {
        return { key: "expiring", label: `Expiring in ${daysLeft}d`, daysLeft };
      }
      return { key: "active", label: `Active • ${daysLeft}d left`, daysLeft };
    }
    return { key: "other", label: order.status, daysLeft: null };
  }

  function getProgressPercent(order: AdminOrder): number {
    if (order.status !== "completed" || !order.expires_at) return 0;
    const start = new Date(order.created_at).getTime();
    const end = new Date(order.expires_at).getTime();
    const now = Date.now();
    if (end <= start) return 100;
    const remaining = Math.max(0, Math.min(100, ((end - now) / (end - start)) * 100));
    return Math.round(remaining);
  }

  function formatDate(dateStr?: string | null) {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  async function handleOrderAction(
    orderId: string,
    action: "approve" | "extend" | "reject" | "pending",
    extra?: { durationMonths?: number; extendDays?: number }
  ) {
    setActionLoadingId(orderId);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action, ...extra }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      await loadOrders();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update order");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDeleteOrder(orderId: string) {
    if (!window.confirm("Are you sure you want to permanently delete this order?")) return;
    setActionLoadingId(orderId);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/orders?id=${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed");
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to delete order");
    } finally {
      setActionLoadingId(null);
    }
  }

  function handleExportCSV() {
    const headers = [
      "Client Name",
      "Email",
      "Programs",
      "Status",
      "Amount (USD)",
      "Payment Method",
      "Promo Code",
      "Start Date",
      "Expires At",
    ];
    const rows = filteredOrders.map((o) => {
      const st = getSubscriptionState(o);
      const programs = (o.items || []).map((i) => i.name).join(" | ");
      return [
        o.client_name || "",
        o.user_email || "",
        programs,
        st.label,
        String(o.total_price ?? 0),
        o.payment_method || "",
        o.promo_code || "",
        formatDate(o.created_at),
        formatDate(o.expires_at),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evolution-body-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const stats = useMemo(() => {
    let totalRevenue = 0;
    let pendingCount = 0;
    let activeCount = 0;
    let expiringOrExpiredCount = 0;

    for (const o of orders) {
      const st = getSubscriptionState(o);
      if (o.status === "completed") totalRevenue += Number(o.total_price || 0);
      if (st.key === "pending") pendingCount++;
      if (st.key === "active" || st.key === "expiring") activeCount++;
      if (st.key === "expiring" || st.key === "expired") expiringOrExpiredCount++;
    }

    return { totalRevenue, pendingCount, activeCount, expiringOrExpiredCount };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const st = getSubscriptionState(order);
      if (filter === "pending" && st.key !== "pending") return false;
      if (filter === "active" && st.key !== "active" && st.key !== "expiring") return false;
      if (filter === "expiring" && st.key !== "expiring") return false;
      if (filter === "expired" && st.key !== "expired") return false;
      if (filter === "rejected" && st.key !== "rejected") return false;

      if (!q) return true;
      const programsText = (order.items || []).map((i) => i.name).join(" ").toLowerCase();
      return (
        (order.user_email || "").toLowerCase().includes(q) ||
        (order.client_name || "").toLowerCase().includes(q) ||
        programsText.includes(q) ||
        String(order.id).toLowerCase().includes(q) ||
        (order.promo_code || "").toLowerCase().includes(q)
      );
    });
  }, [orders, filter, searchQuery]);

  if (!isLoaded || !isSignedIn || !isAdmin || loading) {
    return (
      <div className="min-h-screen bg-evo-surface flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-stone-200 border-t-red-800 rounded-full animate-spin mb-4" />
        <p className="text-stone-500 font-bold uppercase tracking-widest text-xs">
          Loading Admin Panel...
        </p>
      </div>
    );
  }

  const filterTabs: { id: FilterType; label: string }[] = [
    { id: "all", label: `All (${orders.length})` },
    { id: "pending", label: `Pending (${stats.pendingCount})` },
    { id: "active", label: `Active (${stats.activeCount})` },
    { id: "expiring", label: "Expiring Soon" },
    { id: "expired", label: "Expired" },
    { id: "rejected", label: "Rejected" },
  ];

  return (
    <main className="min-h-screen bg-evo-surface text-stone-950 py-8 md:py-12 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* TOP HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-stone-500 hover:text-red-800 mb-2"
            >
              <ArrowLeft size={14} /> Back to My Profile
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-stone-950 text-white flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tighter leading-none">
                  Admin <span className="text-red-800">Command Center</span>
                </h1>
                <p className="text-xs font-bold text-stone-500 mt-1">
                  Manage client subscriptions, expiration periods, and payment approvals
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadOrders(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-stone-950 text-stone-800 text-[11px] font-black uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 bg-stone-950 hover:bg-red-800 text-white text-[11px] font-black uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* KPI OVERVIEW CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-stone-950 text-white rounded-3xl p-5 shadow-lg border border-stone-800">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">
                Total Revenue
              </p>
              <DollarSign size={16} className="text-emerald-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-black mt-2">
              {convert(stats.totalRevenue)}
            </p>
            <p className="text-[10px] text-stone-400 mt-1">Confirmed orders</p>
          </div>

          <div
            onClick={() => setFilter("pending")}
            className={`rounded-3xl p-5 border-2 transition-all cursor-pointer ${
              stats.pendingCount > 0
                ? "bg-amber-50 border-amber-400 shadow-md"
                : "bg-white border-stone-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-800">
                Pending Review
              </p>
              <Clock
                size={16}
                className={stats.pendingCount > 0 ? "text-amber-600 animate-pulse" : "text-stone-400"}
              />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-amber-950 mt-2">
              {stats.pendingCount}
            </p>
            <p className="text-[10px] font-bold text-amber-700 mt-1">
              Click to filter pending
            </p>
          </div>

          <div
            onClick={() => setFilter("active")}
            className="bg-white border border-stone-200 hover:border-emerald-400 rounded-3xl p-5 shadow-sm transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                Active Subscriptions
              </p>
              <Users size={16} className="text-emerald-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-950 mt-2">
              {stats.activeCount}
            </p>
            <p className="text-[10px] text-stone-500 mt-1">Currently unlocked</p>
          </div>

          <div
            onClick={() => setFilter("expiring")}
            className="bg-white border border-stone-200 hover:border-red-400 rounded-3xl p-5 shadow-sm transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-red-700">
                Expiring / Expired
              </p>
              <AlertTriangle size={16} className="text-red-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-950 mt-2">
              {stats.expiringOrExpiredCount}
            </p>
            <p className="text-[10px] text-stone-500 mt-1">Needs renewal follow-up</p>
          </div>
        </div>

        {/* SEARCH & FILTER BAR */}
        <div className="bg-white border border-stone-200 rounded-3xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, email, program, promo code, or order ID..."
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm font-medium focus:outline-none focus:border-red-800 focus:bg-white transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  filter === tab.id
                    ? "bg-stone-950 text-white shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-bold rounded-2xl p-4">
            {errorMsg}
          </div>
        )}

        {/* CLIENTS & SUBSCRIPTIONS LIST */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-stone-200 rounded-3xl p-12 text-center text-xs font-bold text-stone-400">
              No client orders match this filter.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const st = getSubscriptionState(order);
              const receiptLink =
                order.receipt_url || order.proof_url || order.payment_proof_url || null;
              const isBusy = actionLoadingId === order.id;
              const durationChoice = selectedDuration[order.id] ?? 3;
              const remainingPct = getProgressPercent(order);

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-3xl border-2 p-5 sm:p-6 shadow-sm transition-all ${
                    st.key === "pending"
                      ? "border-amber-300 bg-amber-50/20"
                      : st.key === "expiring"
                      ? "border-orange-300"
                      : st.key === "expired"
                      ? "border-red-200"
                      : "border-stone-200/90"
                  }`}
                >
                  {/* ROW 1: CLIENT IDENTITY + STATUS + AMOUNT */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-stone-900 text-white overflow-hidden flex items-center justify-center font-black text-sm flex-shrink-0">
                        {order.client_avatar ? (
                          <img
                            src={order.client_avatar}
                            alt={order.client_name || "Client"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (order.client_name || order.user_email || "C")[0].toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-black text-stone-950 truncate">
                            {order.client_name || "Registered Client"}
                          </h2>
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              st.key === "pending"
                                ? "bg-amber-100 text-amber-900"
                                : st.key === "active"
                                ? "bg-emerald-100 text-emerald-800"
                                : st.key === "expiring"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {st.label}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-stone-500 truncate mt-0.5">
                          {order.user_email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-4">
                      <div className="text-left lg:text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">
                          Paid Amount
                        </p>
                        <p className="text-xl font-black text-stone-950">
                          {convert(order.total_price)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 text-[10px] font-bold text-stone-500">
                        <span className="inline-flex items-center gap-1 bg-stone-100 px-2.5 py-1 rounded-lg uppercase">
                          <CreditCard size={11} /> {order.payment_method || "Transfer"}
                        </span>
                        {order.promo_code && (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-lg uppercase">
                            <Tag size={10} /> {order.promo_code}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ROW 2: SUBSCRIBED PROGRAMS + VALIDITY PERIOD */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 py-4 border-b border-stone-100">
                    <div className="lg:col-span-7 space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">
                        Subscribed Program(s)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(order.items || []).map((item, idx) => (
                          <span
                            key={`${item.id}-${idx}`}
                            className="inline-flex items-center gap-2 bg-stone-100 border border-stone-200 text-stone-900 text-xs font-black px-3 py-1.5 rounded-xl"
                          >
                            <span>{item.name}</span>
                            {item.price !== undefined && (
                              <span className="text-[10px] font-bold text-stone-500">
                                {convert(item.price)}
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-stone-50 border border-stone-200/80 rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-stone-500">Order Date:</span>
                        <span className="font-black text-stone-900">
                          {formatDate(order.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-stone-500">Active Until:</span>
                        <span
                          className={`font-black ${
                            st.key === "expired"
                              ? "text-red-700"
                              : st.key === "expiring"
                              ? "text-orange-700"
                              : "text-emerald-700"
                          }`}
                        >
                          {order.status === "completed"
                            ? formatDate(order.expires_at)
                            : "Starts on approval"}
                        </span>
                      </div>

                      {order.status === "completed" && order.expires_at && (
                        <div className="pt-1">
                          <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                st.key === "expired"
                                  ? "bg-red-600"
                                  : st.key === "expiring"
                                  ? "bg-orange-500"
                                  : "bg-emerald-600"
                              }`}
                              style={{ width: `${remainingPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ROW 3: ADMIN ACTIONS */}
                  <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                    {/* LEFT: RECEIPT + CONTACT */}
                    <div className="flex flex-wrap items-center gap-2">
                      {receiptLink && (
                        <button
                          type="button"
                          onClick={() => setPreviewReceiptUrl(receiptLink)}
                          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 text-[11px] font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                        >
                          <Eye size={14} /> View Receipt
                        </button>
                      )}

                      <a
                        href={`mailto:${order.user_email}?subject=${encodeURIComponent(
                          "Evolution Body Subscription Update"
                        )}`}
                        className="inline-flex items-center gap-1.5 bg-stone-100 hover:bg-stone-950 text-stone-700 hover:text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all"
                      >
                        <Mail size={14} /> Email Client
                      </a>
                    </div>

                    {/* RIGHT: APPROVAL / EXTEND / REJECT / DELETE */}
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status !== "completed" ? (
                        <>
                          <select
                            value={durationChoice}
                            onChange={(e) =>
                              setSelectedDuration((prev) => ({
                                ...prev,
                                [order.id]: Number(e.target.value),
                              }))
                            }
                            aria-label="Subscription duration"
                            className="bg-stone-100 border border-stone-200 text-stone-900 text-[11px] font-black rounded-xl px-3 py-2 cursor-pointer"
                          >
                            <option value={1}>1 Month</option>
                            <option value={3}>3 Months</option>
                            <option value={6}>6 Months</option>
                            <option value={12}>12 Months</option>
                          </select>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleOrderAction(order.id, "approve", {
                                durationMonths: durationChoice,
                              })
                            }
                            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black uppercase tracking-wider px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>

                          {order.status !== "rejected" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleOrderAction(order.id, "reject")}
                              className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-700 text-red-700 hover:text-white border border-red-200 text-[11px] font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleOrderAction(order.id, "extend", { extendDays: 30 })
                            }
                            className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 text-[11px] font-black uppercase tracking-wider px-3 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                          >
                            <CalendarPlus size={13} /> +30d
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleOrderAction(order.id, "extend", { extendDays: 90 })
                            }
                            className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 text-[11px] font-black uppercase tracking-wider px-3 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                          >
                            <CalendarPlus size={13} /> +90d
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleOrderAction(order.id, "reject")}
                            className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white border border-amber-200 text-[11px] font-black uppercase tracking-wider px-3 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                          >
                            <XCircle size={13} /> Revoke
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteOrder(order.id)}
                        title="Delete order"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-stone-100 hover:bg-red-700 text-stone-500 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RECEIPT LIGHTBOX MODAL */}
      {previewReceiptUrl && (
        <div
          onClick={() => setPreviewReceiptUrl(null)}
          className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <p className="text-xs font-black uppercase tracking-wider text-stone-900">
                Payment Receipt Proof
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={previewReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-black uppercase text-red-800 hover:underline px-2"
                >
                  Open Original
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewReceiptUrl(null)}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-red-800 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="p-4 bg-stone-950 flex items-center justify-center max-h-[75vh] overflow-auto">
              {previewReceiptUrl.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewReceiptUrl}
                  className="w-full h-[65vh] rounded-xl bg-white"
                  title="Receipt PDF"
                />
              ) : (
                <img
                  src={previewReceiptUrl}
                  alt="Payment Receipt"
                  className="max-h-[70vh] w-auto object-contain rounded-xl"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}