import { db } from "@/lib/db";
import { formatIQD } from "@/lib/format";
import { BillForm } from "@/components/admin/bill-form";

export const dynamic = "force-dynamic";

export default async function AdminAccountingPage() {
  const [variants, bills] = await Promise.all([
    db.variant.findMany({ include: { product: { select: { name: true, price: true } } }, orderBy: { product: { name: "asc" } } }),
    db.purchaseBill.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { product: true, variant: true } }),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="card p-5">
        <h1 className="text-base font-black">تۆمارکردنی بیڵی کڕین و تێچوو</h1>
        <p className="mb-4 mt-1 text-xs text-leather-600">کۆی بیڵ و تێچووی گەیاندن بنووسە؛ سیستەمەکە کۆگا زیاد دەکات و تێکڕای تێچوو (Weighted Average Cost) نوێ دەکاتەوە.</p>
        <BillForm variants={variants.map((v) => ({ id: v.id, label: `${v.product.name} — ${v.colorName}/${v.size} (کۆگا: ${v.stock})` }))} />
      </div>

      <div className="card overflow-hidden lg:col-span-2">
        <div className="border-b border-leather-100 p-4">
          <h2 className="font-extrabold">تۆماری بیڵەکانی کڕین و قازانجی هەر دانەیەک</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="leather-dark text-amber-200">
              <tr>
                <th className="th">بیڵ و کاڵا</th>
                <th className="th">ژمارە</th>
                <th className="th">کڕین + گەیاندن</th>
                <th className="th">تێکڕای ١ دانە</th>
                <th className="th">نرخی فرۆشتن</th>
                <th className="th">قازانجی ١ دانە</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-leather-100">
              {bills.map((b) => {
                const profit = b.product.price - b.unitCost;
                return (
                  <tr key={b.id}>
                    <td className="td">
                      <p className="font-bold">{b.product.name} ({b.variant.colorName}/{b.variant.size})</p>
                      <p className="font-mono text-[10px] text-leather-500">{b.code} • {b.createdAt.toLocaleDateString("en-GB")}{b.supplier ? ` • ${b.supplier}` : ""}</p>
                    </td>
                    <td className="td font-bold">{b.qty}</td>
                    <td className="td">{formatIQD(b.purchaseTotal)} + {formatIQD(b.shippingTotal)}</td>
                    <td className="td"><span className="rounded bg-amber-100 px-2 py-0.5 font-black text-amber-950">{formatIQD(b.unitCost)}</span></td>
                    <td className="td font-bold">{formatIQD(b.product.price)}</td>
                    <td className={`td font-black ${profit >= 0 ? "text-emerald-700" : "text-red-600"}`}>{formatIQD(profit)}</td>
                  </tr>
                );
              })}
              {bills.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-leather-500">هێشتا هیچ بیڵێکی کڕین تۆمار نەکراوە.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
