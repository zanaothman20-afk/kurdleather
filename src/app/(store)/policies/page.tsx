import { getLocale } from "@/lib/locale";
import { getDict } from "@/lib/i18n";

export default async function PoliciesPage() {
  const t = getDict(await getLocale());
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10">
      <h1 className="text-2xl font-black">{t.policyTitle}</h1>
      {t.policyItems.map(([title, body]) => (
        <section key={title} className="card p-5">
          <h2 className="mb-2 font-extrabold">{title}</h2>
          <p className="text-sm leading-relaxed text-leather-700">{body}</p>
        </section>
      ))}
    </main>
  );
}
