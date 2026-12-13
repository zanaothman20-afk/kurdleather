"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cartSubtotal, useCart } from "./cart-store";
import { SOURCES, toLatinDigits } from "@/lib/format";
import { formatMoney, getDict, type Locale } from "@/lib/i18n";
import { trackPurchase } from "./pixels";

export function CheckoutForm({ locale, cities }: { locale: Locale; cities: { name: string; label: string; deliveryFee: number }[] }) {
  const t = getDict(locale);
  const router = useRouter();
  const { items, clear } = useCart();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState(cities[0]?.name ?? "");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [gender, setGender] = useState("");
  const [source, setSource] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!hydrated) return null;

  if (items.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="font-bold text-leather-800">{t.cartEmpty}</p>
        <Link href="/" className="btn-primary mt-4">{t.backToStore}</Link>
      </div>
    );
  }

  const cityObj = cities.find((c) => c.name === city);
  const deliveryFee = cityObj?.deliveryFee ?? 0;
  const subtotal = cartSubtotal(items);
  const total = subtotal + deliveryFee;

  async function requestOtp() {
    setSending(true);
    try {
      const res = await fetch("/api/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Error");
        if (data.retryAfter) setCooldown(data.retryAfter);
        return;
      }
      setOtpSent(true);
      setCooldown(60);
      toast.success(t.otpSentToast);
    } finally {
      setSending(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!otpSent) {
      await requestOtp();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName, phone, city, address, note, gender, source,
          otp: toLatinDigits(otp),
          items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Order failed");
        return;
      }
      trackPurchase(total, data.code);
      clear();
      toast.success(`${t.orderCode}: ${data.code}`);
      router.push(`/order/${data.code}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6 lg:col-span-3">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-leather-900">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>{t.checkoutHint}</p>
        </div>

        <div>
          <label className="label" htmlFor="name">{t.fullName} *</label>
          <input id="name" required className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="city">{t.city} *</label>
            <select id="city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
              {cities.map((c) => <option key={c.name} value={c.name}>{c.label} ({formatMoney(c.deliveryFee, locale)})</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="address">{t.address} *</label>
            <input id="address" required className="input" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="phone">{t.phone} *</label>
          <div className="flex gap-2">
            <input id="phone" type="tel" required dir="ltr" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0770 123 4567" />
            <button type="button" onClick={requestOtp} disabled={sending || cooldown > 0 || phone.length < 10} className="btn-dark shrink-0 text-xs">
              {sending ? <Loader2 className="size-4 animate-spin" /> : cooldown > 0 ? `${cooldown}s` : otpSent ? t.resend : t.sendCode}
            </button>
          </div>
        </div>

        {otpSent && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
            <label className="label" htmlFor="otp">{t.otpLabel} *</label>
            <input id="otp" inputMode="numeric" maxLength={6} required dir="ltr" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" className="input text-center font-mono text-lg font-black tracking-[0.4em]" />
          </div>
        )}

        <div>
          <label className="label" htmlFor="note">{t.note}</label>
          <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="source">{t.sourceQ}</label>
            <select id="source" className="input" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">{t.optional}</option>
              {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="gender">{t.gender}</label>
            <select id="gender" className="input" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">{t.unspecified}</option>
              <option value="female">{t.female}</option>
              <option value="male">{t.male}</option>
            </select>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
          {submitting ? <Loader2 className="size-5 animate-spin" /> : <CheckCircle2 className="size-5 text-amber-300" />}
          {otpSent ? t.placeOrder : t.sendCode}
        </button>
      </form>

      <aside className="card h-fit space-y-4 p-5 lg:col-span-2">
        <h2 className="font-extrabold">{t.orderSummary}</h2>
        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.variantId} className="flex items-center gap-3 text-xs">
              <Image src={it.image} alt="" width={48} height={48} className="size-12 shrink-0 rounded-lg border border-leather-200 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{it.name}</p>
                <p className="text-leather-600">{it.color} / {it.size} × {it.qty}</p>
              </div>
              <span className="font-extrabold">{formatMoney(it.price * it.qty, locale)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2 border-t border-leather-200 pt-3 text-sm">
          <div className="flex justify-between text-leather-700"><span>{t.subtotal}</span><span className="font-bold">{formatMoney(subtotal, locale)}</span></div>
          <div className="flex justify-between text-leather-700"><span>{t.delivery} ({cityObj?.label})</span><span className="font-bold text-emerald-700">{formatMoney(deliveryFee, locale)}</span></div>
          <div className="flex justify-between border-t border-leather-200 pt-2 text-base font-black"><span>{t.totalCod}</span><span>{formatMoney(total, locale)}</span></div>
        </div>
      </aside>
    </div>
  );
}
