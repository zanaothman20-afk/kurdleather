import { db } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { getDict, pickLang } from "@/lib/i18n";
import { CheckoutForm } from "@/components/store/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [locale, cities] = await Promise.all([getLocale(), db.city.findMany({ where: { active: true }, orderBy: { sort: "asc" } })]);
  const t = getDict(locale);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-black">{t.checkoutTitle}</h1>
      <CheckoutForm
        locale={locale}
        cities={cities.map((c) => ({
          name: c.name,
          label: pickLang(locale, c.name, c.nameAr, c.nameEn),
          deliveryFee: c.deliveryFee,
        }))}
      />
    </main>
  );
}
