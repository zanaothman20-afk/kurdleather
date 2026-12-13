import { db } from "@/lib/db";
import { storageMode } from "@/lib/storage";
import { SettingsForms } from "@/components/admin/settings-forms";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [cities, couriers] = await Promise.all([
    db.city.findMany({ orderBy: { sort: "asc" } }),
    db.courier.findMany({ orderBy: { name: "asc" } }),
  ]);

  const integrations = [
    { name: "WhatsApp Cloud API (OTP)", ok: process.env.OTP_PROVIDER === "whatsapp" && !!process.env.WHATSAPP_TOKEN, detail: process.env.OTP_PROVIDER === "whatsapp" ? "WhatsApp" : "Console (تەنها بۆ گەشەپێدان)" },
    { name: "هەڵگرتنی وێنە و ڤیدیۆ", ok: storageMode() !== "Local disk", detail: storageMode() },
    { name: "Meta Pixel", ok: !!process.env.NEXT_PUBLIC_META_PIXEL_ID, detail: process.env.NEXT_PUBLIC_META_PIXEL_ID || "بەستراو نییە" },
    { name: "TikTok Pixel", ok: !!process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID, detail: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "بەستراو نییە" },
  ];

  return <SettingsForms cities={cities} couriers={couriers} integrations={integrations} />;
}
