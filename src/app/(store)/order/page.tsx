import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { normalizeIraqiPhone } from "@/lib/format";
import { getLocale } from "@/lib/locale";
import { getDict } from "@/lib/i18n";

export default async function OrderLookupPage({ searchParams }: { searchParams: Promise<{ code?: string; phone?: string; err?: string }> }) {
  const [sp, locale] = await Promise.all([searchParams, getLocale()]);
  const t = getDict(locale);

  async function lookup(fd: FormData) {
    "use server";
    const code = String(fd.get("code") ?? "").trim().toUpperCase();
    const phone = normalizeIraqiPhone(String(fd.get("phone") ?? ""));
    if (!code || !phone) redirect("/order?err=1");
    const order = await db.order.findFirst({ where: { code, phone }, select: { code: true } });
    if (!order) redirect("/order?err=1");
    redirect(`/order/${order.code}`);
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="card p-6">
        <h1 className="mb-2 text-xl font-black">{t.trackOrder}</h1>
        <p className="mb-5 text-xs text-leather-600">{t.trackDesc}</p>
        {sp.err && <p className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">{t.trackNotFound}</p>}
        <form action={lookup} className="space-y-4">
          <div>
            <label className="label" htmlFor="code">{t.orderCode}</label>
            <input id="code" name="code" required dir="ltr" defaultValue={sp.code} placeholder="KL-7F3K9Q" className="input font-mono uppercase" />
          </div>
          <div>
            <label className="label" htmlFor="phone">{t.phone}</label>
            <input id="phone" name="phone" required dir="ltr" defaultValue={sp.phone} placeholder="0770 123 4567" className="input" />
          </div>
          <button className="btn-primary w-full">{t.checkBtn}</button>
        </form>
      </div>
    </main>
  );
}
