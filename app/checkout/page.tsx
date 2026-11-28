"use client";

import { useCart } from "../context/CartContext";
import { useUser, SignInButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCurrency } from "@/app/context/CurrencyContext";
import {
  CreditCard,
  Landmark,
  Coins,
  Upload,
  CheckCircle2,
  Lock,
  ArrowLeft,
  AlertCircle,
  UserCheck,
  ArrowRight,
} from "lucide-react";

type PaymentMethod = "card" | "bank" | "crypto";

export default function CheckoutPage() {
  const {
    cartItems,
    isCartLoaded,
    totalPrice,
    subtotal,
    discountAmount,
    clearCart,
    appliedPromoCode,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const { user, isSignedIn, isLoaded } = useUser();
  const { convert } = useCurrency();
  const router = useRouter();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("bank");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/dashboard?tab=programs");
  const [errorMessage, setErrorMessage] = useState("");
  const [duplicateItems, setDuplicateItems] = useState<string[]>([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState({ type: "", text: "" });

  // Автоматски redirect кон купената програма по успешно плаќање
  useEffect(() => {
    if (!orderSuccess) return;
    const timer = setTimeout(() => {
      router.push(redirectPath);
    }, 2500);
    return () => clearTimeout(timer);
  }, [orderSuccess, redirectPath, router]);

  // Проверка на дупликат нарачки штом корисникот е најавен
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user || cartItems.length === 0) return;

    async function checkDuplicates() {
      setCheckingDuplicates(true);
      try {
        const res = await fetch("/api/orders");
        if (!res.ok) return;
        const json = await res.json();
        const data = json.orders || [];

        const boughtIds = new Set<string>();
        data
          .filter((o: any) =>
            ["pending_bank", "pending_crypto", "pending_card", "completed"].includes(o.status)
          )
          .forEach((order: any) => {
            const parsed =
              typeof order.items === "string" ? JSON.parse(order.items) : order.items || [];
            parsed.forEach((item: any) => boughtIds.add(item.id));
          });

        const dupes = cartItems
          .filter((item) => boughtIds.has(item.id))
          .map((item) => item.name);
        setDuplicateItems(dupes);
      } catch (err) {
        console.error("Duplicate check error:", err);
      } finally {
        setCheckingDuplicates(false);
      }
    }

    checkDuplicates();
  }, [isLoaded, isSignedIn, user, cartItems]);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const result = applyPromoCode(promoInput);
    setPromoMessage({ type: result.success ? "success" : "error", text: result.message });
    if (result.success) setPromoInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    if (!user) return;

    if (duplicateItems.length > 0) {
      setErrorMessage(`You already own: ${duplicateItems.join(", ")}.`);
      return;
    }

    if (selectedMethod === "card") {
      setErrorMessage(
        "Automatic Card Payment (Stripe / CaSys) will be activated once merchant keys are connected. Please select Bank Transfer or Crypto for now."
      );
      return;
    }

    if (!proofFile) {
      setErrorMessage("Please upload your payment receipt / transfer screenshot.");
      return;
    }

    // Одреди на кој таб да го однесе веднаш по плаќањето
    const onlyNutrition =
      cartItems.length > 0 &&
      cartItems.every((item) => item.id.toLowerCase().includes("nutrition"));
    const targetTab = onlyNutrition ? "/dashboard?tab=nutrition" : "/dashboard?tab=programs";
    setRedirectPath(targetTab);

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("file", proofFile);
      formData.append("items", JSON.stringify(cartItems));
      formData.append("totalPrice", String(totalPrice));
      formData.append("paymentMethod", selectedMethod);
      if (appliedPromoCode) formData.append("promoCode", appliedPromoCode);

      const res = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to submit order.");
      }

      clearCart();
      setOrderSuccess(true);
    } catch (error: any) {
      console.error("Order error:", error?.message || error);
      setErrorMessage(error?.message || "Something went wrong submitting your order.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isLoaded || !isCartLoaded) {
    return (
      <div className="min-h-screen bg-evo-surface flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-stone-200 border-t-red-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <main className="min-h-screen bg-evo-surface text-stone-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-3">
          Order <span className="text-red-800">Submitted</span>
        </h1>
        <p className="text-stone-600 text-sm max-w-md mb-6">
          We received your payment proof. Redirecting you directly to your
          selected program in My Profile...
        </p>
        <Link
          href={redirectPath}
          className="inline-flex items-center gap-2 bg-red-800 hover:bg-red-700 text-white font-black uppercase tracking-wider text-xs px-8 py-4 rounded-2xl transition-all shadow-lg"
        >
          Go to My Profile Now <ArrowRight size={15} />
        </Link>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-evo-surface text-stone-950 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-black uppercase tracking-tight mb-3">Your cart is empty</h1>
        <Link
          href="/#programs"
          className="bg-red-800 text-white font-black uppercase tracking-wider text-xs px-7 py-3.5 rounded-xl"
        >
          Browse Programs
        </Link>
      </main>
    );
  }

  const paymentOptions: { id: PaymentMethod; name: string; desc: string; icon: any }[] = [
    { id: "card", name: "Bank Card", desc: "Visa / Mastercard", icon: CreditCard },
    { id: "bank", name: "Bank Transfer", desc: "Трансакциска сметка", icon: Landmark },
    { id: "crypto", name: "Crypto", desc: "USDT (TRC20)", icon: Coins },
  ];

  const canSubmit =
    !isProcessing &&
    !checkingDuplicates &&
    duplicateItems.length === 0 &&
    (selectedMethod === "card" || !!proofFile);

  return (
    <main className="min-h-screen bg-evo-surface text-stone-950 py-10 md:py-16 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-stone-500 hover:text-red-800 mb-6"
        >
          <ArrowLeft size={14} /> Back to Store
        </Link>

        {duplicateItems.length > 0 && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
            <AlertCircle className="text-red-700 flex-shrink-0 mt-0.5" size={18} />
            <p className="text-xs font-bold text-red-800">
              You already own or have a pending order for: {duplicateItems.join(", ")}. Please remove it from your cart.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: SIGN-IN GATE OR DIRECT PAYMENT FORM */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-3xl p-6 sm:p-9 shadow-sm">
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-1">
              Secure <span className="text-red-800">Checkout</span>
            </h1>

            {!isSignedIn ? (
              <div className="mt-8 bg-stone-50 border border-stone-200 rounded-3xl p-6 sm:p-8 text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-red-800/10 text-red-800 flex items-center justify-center mx-auto">
                  <UserCheck size={26} />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-xl font-black uppercase tracking-tight">
                    Sign In to Complete Your Order
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Your selected plan is saved right here. Sign in or create a
                    free account and you&apos;ll stay directly on this checkout
                    page to finish payment.
                  </p>
                </div>

                <SignInButton
                  mode="modal"
                  forceRedirectUrl="/checkout"
                  fallbackRedirectUrl="/checkout"
                >
                  <button className="inline-flex items-center justify-center gap-2 bg-red-800 hover:bg-red-700 text-white font-black uppercase tracking-wider text-xs px-8 py-4 rounded-2xl transition-all shadow-lg shadow-red-900/25 cursor-pointer active:scale-95">
                    Sign In &amp; Continue to Payment <ArrowRight size={15} />
                  </button>
                </SignInButton>
              </div>
            ) : (
              <>
                <p className="text-xs font-bold text-stone-500 mb-8">
                  Account: {user?.primaryEmailAddress?.emailAddress}
                </p>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-stone-500 mb-3">
                      1. Select Payment Method
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {paymentOptions.map((opt) => {
                        const Icon = opt.icon;
                        const active = selectedMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedMethod(opt.id);
                              setErrorMessage("");
                            }}
                            className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                              active
                                ? "border-red-800 bg-red-50/50 shadow-sm"
                                : "border-stone-200 bg-stone-50 hover:border-stone-300"
                            }`}
                          >
                            <Icon size={20} className={active ? "text-red-800" : "text-stone-500"} />
                            <div>
                              <p className="text-xs font-black uppercase text-stone-950">{opt.name}</p>
                              <p className="text-[10px] font-bold text-stone-500">{opt.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-2.5 text-xs">
                    {selectedMethod === "card" && (
                      <div className="space-y-2">
                        <p className="font-black uppercase text-red-800 text-[11px]">
                          Instant Card Payment (Visa / Mastercard)
                        </p>
                        <p className="text-stone-600 leading-relaxed">
                          Card checkout connects directly to Stripe / CaSys for instant automatic unlock in My Profile.
                        </p>
                      </div>
                    )}

                    {selectedMethod === "bank" && (
                      <div className="space-y-2 font-mono">
                        <p className="font-sans font-black uppercase text-red-800 text-[11px] mb-2">
                          Bank Transfer / Трансакциска сметка
                        </p>
                        <p><span className="text-stone-500">Bank:</span> NLB Banka AD Skopje</p>
                        <p><span className="text-stone-500">Recipient:</span> Evolution Body / Andrej Angjeleski</p>
                        <p><span className="text-stone-500">Account / IBAN:</span> MK07 2100 0000 0000 000</p>
                        <p><span className="text-stone-500">Amount:</span> <strong className="text-stone-950">{convert(totalPrice)}</strong></p>
                      </div>
                    )}

                    {selectedMethod === "crypto" && (
                      <div className="space-y-2 font-mono">
                        <p className="font-sans font-black uppercase text-red-800 text-[11px] mb-2">
                          Crypto Payment (USDT TRC20)
                        </p>
                        <p><span className="text-stone-500">Network:</span> Tron (TRC20)</p>
                        <p className="bg-white border border-stone-200 p-3 rounded-xl break-all font-bold text-stone-950">
                          TXYZ1234567890ABCDEFGHIJKLMNOPQRST
                        </p>
                        <p className="font-sans text-[11px] text-red-700 font-bold">
                          * Send exactly {convert(totalPrice)} equivalent in USDT.
                        </p>
                      </div>
                    )}
                  </div>

                  {selectedMethod !== "card" && (
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-widest text-stone-500 mb-3">
                        2. Upload Payment Proof (Required)
                      </p>
                      <label
                        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
                          proofFile
                            ? "border-emerald-500 bg-emerald-50/40"
                            : "border-stone-300 hover:border-red-800 bg-stone-50"
                        }`}
                      >
                        <Upload
                          size={22}
                          className={proofFile ? "text-emerald-600 mb-2" : "text-stone-400 mb-2"}
                        />
                        <p className="text-xs font-black uppercase text-stone-700 px-4 text-center">
                          {proofFile ? proofFile.name : "Click to upload receipt (PNG, JPG, PDF)"}
                        </p>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            setProofFile(e.target.files?.[0] || null);
                            setErrorMessage("");
                          }}
                          className="hidden"
                          required
                        />
                      </label>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 text-xs font-bold rounded-xl p-3.5">
                      <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className={`w-full font-black uppercase tracking-wider text-xs py-4 rounded-2xl transition-all shadow-lg cursor-pointer ${
                      !canSubmit
                        ? "bg-stone-200 text-stone-400 cursor-not-allowed shadow-none"
                        : "bg-red-800 hover:bg-red-700 text-white shadow-red-900/20 active:scale-[0.98]"
                    }`}
                  >
                    {isProcessing
                      ? "Uploading & Submitting..."
                      : selectedMethod === "card"
                      ? `Pay ${convert(totalPrice)} by Card`
                      : "Submit Order & Proof"}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* RIGHT: ORDER SUMMARY (ALWAYS VISIBLE EVEN BEFORE SIGN IN) */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-sm font-black uppercase tracking-wider pb-4 mb-5 border-b border-stone-100">
              Your Selected Plan
            </h2>

            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3.5">
                  <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black uppercase text-stone-950 leading-tight">
                      {item.name}
                    </p>
                    <p className="text-[10px] font-bold text-stone-500 mt-0.5">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-black text-stone-950 flex-shrink-0">
                    {convert(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="py-4 border-y border-stone-100 mb-4">
              {!appliedPromoCode ? (
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Promo code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-red-800"
                  />
                  <button
                    type="submit"
                    className="bg-stone-950 hover:bg-red-800 text-white text-[11px] font-black uppercase px-4 rounded-xl cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <span className="text-xs font-black text-emerald-800">
                    Code: {appliedPromoCode}
                  </span>
                  <button
                    onClick={removePromoCode}
                    className="text-[10px] font-bold uppercase text-stone-500 underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              {promoMessage.text && (
                <p
                  className={`text-[10px] font-bold mt-2 ${
                    promoMessage.type === "success" ? "text-emerald-600" : "text-red-700"
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between font-bold text-stone-500">
                <span>Subtotal</span>
                <span className="text-stone-950">{convert(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-bold text-emerald-600">
                  <span>Discount</span>
                  <span>-{convert(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-4 mt-2 border-t border-stone-100">
                <span className="font-black uppercase text-stone-950">Total</span>
                <span className="text-2xl font-black text-red-800">{convert(totalPrice)}</span>
              </div>
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              <Lock size={12} /> 256-bit SSL Encrypted Checkout
            </p>
          </div>
        </div>
      </div>
    </main>
  );
} 