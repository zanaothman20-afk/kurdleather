import { Laptop, Shirt, Footprints } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDict } from "@/lib/i18n";

const ICONS = [Laptop, Shirt, Footprints];

export default async function SizeGuidePage() {
  const t = getDict(await getLocale());
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10">
      <h1 className="text-2xl font-black">{t.sizeGuide}</h1>
      {t.sizeGuideItems.map(([title, body], i) => {
        const Icon = ICONS[i] ?? Laptop;
        return (
          <section key={title} className="card p-5">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold"><Icon className="size-5 text-leather-600" /> {title}</h2>
            <p className="text-sm leading-relaxed text-leather-700">{body}</p>
          </section>
        );
      })}
    </main>
  );
}
