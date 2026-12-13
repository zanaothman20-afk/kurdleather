"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import { Plus, Pencil, Eye, EyeOff, Upload, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { adjustVariantStockAction, saveProductAction, toggleProductActiveAction } from "@/app/admin/actions";
import { formatIQD, MATERIALS } from "@/lib/format";

type ProductRow = {
  id: string; name: string; nameAr: string | null; nameEn: string | null;
  brand: string; categoryId: string; material: string; materialLabel: string;
  description: string; descriptionAr: string | null; descriptionEn: string | null;
  careTips: string; dimensions: string; warranty: string;
  price: number; compareAtPrice: number | null; avgCost: number; videoUrl: string | null; isActive: boolean;
  category: { name: string };
  images: { id: string; url: string }[];
  variants: { id: string; colorName: string; colorHex: string; size: string; barcode: string; stock: number }[];
};

type VariantDraft = { id?: string; colorName: string; colorHex: string; size: string; barcode: string; stock: number };

export function ProductsManager({ products, categories }: { products: ProductRow[]; categories: { id: string; name: string }[] }) {
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const [pending, start] = useTransition();

  function adjust(variantId: string, delta: number) {
    start(async () => {
      const res = await adjustVariantStockAction(variantId, delta);
      if (res.ok) toast.success("کۆگا نوێکرایەوە ✓");
      else toast.error(res.error);
    });
  }

  function toggleActive(id: string, next: boolean) {
    start(async () => {
      await toggleProductActiveAction(id, next);
      toast.success(next ? "کاڵاکە چالاک کرا" : "کاڵاکە لە فرۆشگا شاردرایەوە");
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black">کۆگای زیندوو (WMS) و بەرهەمەکان</h1>
          <p className="text-xs text-leather-600">کۆگا و بارکۆد بۆ هەر ڕەنگ و قەبارەیەک بە جیا تۆمار کراوە.</p>
        </div>
        <button onClick={() => setEditing("new")} className="btn-dark text-xs">
          <Plus className="size-4" /> زیادکردنی بەرهەمی نوێ
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-right text-xs sm:text-sm">
          <thead className="leather-dark text-amber-200">
            <tr>
              <th className="th">بەرهەم</th>
              <th className="th">تێکڕای تێچوو / نرخ</th>
              <th className="th">جۆرەکان (ڕەنگ / قەبارە / بارکۆد / کۆگا)</th>
              <th className="th text-center">کردار</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-leather-100">
            {products.map((p) => {
              const total = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className={p.isActive ? "" : "bg-leather-50/70 opacity-60"}>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      {p.images[0] && <Image src={p.images[0].url} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl border border-leather-200 object-cover" />}
                      <div>
                        <p className="font-extrabold">{p.name}</p>
                        <p className="text-[11px] text-leather-600">{p.brand} • {p.category.name} • کۆی گشتی: <strong>{total}</strong></p>
                      </div>
                    </div>
                  </td>
                  <td className="td whitespace-nowrap">
                    <p className="font-black">{formatIQD(p.price)}</p>
                    <p className="text-[11px] text-leather-600">تێچوو: {formatIQD(p.avgCost)}</p>
                  </td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1.5">
                      {p.variants.map((v) => (
                        <div key={v.id} className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] ${v.stock <= 2 ? "border-red-200 bg-red-50" : "border-leather-200 bg-leather-50"}`}>
                          <span className="size-2.5 rounded-full border border-black/20" style={{ backgroundColor: v.colorHex }} />
                          <span className="font-bold">{v.colorName}/{v.size}</span>
                          <span className="font-mono text-[10px] text-leather-500" dir="ltr">{v.barcode}</span>
                          <span className="font-black">({v.stock})</span>
                          <button disabled={pending} onClick={() => adjust(v.id, 1)} className="rounded bg-emerald-100 px-1 font-bold text-emerald-800 hover:bg-emerald-200">+1</button>
                          <button disabled={pending || v.stock === 0} onClick={() => adjust(v.id, -1)} className="rounded bg-red-100 px-1 font-bold text-red-800 hover:bg-red-200 disabled:opacity-30">-1</button>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="td">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => setEditing(p)} className="rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200">
                        <Pencil className="inline size-3.5" /> دەستکاری
                      </button>
                      <button disabled={pending} onClick={() => toggleActive(p.id, !p.isActive)} className="btn-ghost p-2" title={p.isActive ? "شاردنەوە" : "چالاککردن"}>
                        {p.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductModal
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function ProductModal({ product, categories, onClose }: { product: ProductRow | null; categories: { id: string; name: string }[]; onClose: () => void }) {
  const [name, setName] = useState(product?.name ?? "");
  const [nameAr, setNameAr] = useState(product?.nameAr ?? "");
  const [nameEn, setNameEn] = useState(product?.nameEn ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [material, setMaterial] = useState(product?.material ?? "natural");
  const [materialLabel, setMaterialLabel] = useState(product?.materialLabel ?? "چەرمی ١٠٠٪ سروشتی");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [compareAt, setCompareAt] = useState(product?.compareAtPrice ? String(product.compareAtPrice) : "");
  const [avgCost, setAvgCost] = useState(String(product?.avgCost ?? "0"));
  const [warranty, setWarranty] = useState(product?.warranty ?? "٣ ساڵ گەرەنتی چەرم");
  const [dimensions, setDimensions] = useState(product?.dimensions ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionAr, setDescriptionAr] = useState(product?.descriptionAr ?? "");
  const [descriptionEn, setDescriptionEn] = useState(product?.descriptionEn ?? "");
  const [careTips, setCareTips] = useState(product?.careTips ?? "");
  const [videoUrl, setVideoUrl] = useState(product?.videoUrl ?? "");
  const [images, setImages] = useState<string[]>(product?.images.map((i) => i.url) ?? []);
  const [imgInput, setImgInput] = useState("");
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants.map((v) => ({ id: v.id, colorName: v.colorName, colorHex: v.colorHex, size: v.size, barcode: v.barcode, stock: v.stock })) ?? [
      { colorName: "عەسەلی", colorHex: "#9c6434", size: "Standard", barcode: "", stock: 5 },
    ],
  );
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();

  async function uploadFile(file: File, target: "image" | "video") {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      if (target === "image") setImages((prev) => [...prev, data.url]);
      else setVideoUrl(data.url);
      toast.success("فایلەکە بە سەرکەوتوویی بارکرا ✓");
    } finally {
      setUploading(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await saveProductAction({
        id: product?.id,
        name, nameAr: nameAr.trim() || null, nameEn: nameEn.trim() || null,
        brand, categoryId, material, materialLabel,
        description, descriptionAr: descriptionAr.trim() || null, descriptionEn: descriptionEn.trim() || null,
        careTips, dimensions, warranty,
        price: Number(price),
        compareAtPrice: compareAt ? Number(compareAt) : null,
        avgCost: Number(avgCost || 0),
        videoUrl: videoUrl.trim() || null,
        isActive: product?.isActive ?? true,
        images,
        variants: variants.map((v) => ({ ...v, barcode: v.barcode.trim() || undefined, stock: Number(v.stock) })),
      });
      if (res.ok) {
        toast.success("بەرهەمەکە پاشەکەوت کرا ✓");
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-leather-950/75 p-4 backdrop-blur-sm">
      <div className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-leather-300 bg-leather-50 shadow-2xl">
        <div className="leather-dark sticky top-0 z-10 flex items-center justify-between p-4 text-white">
          <h2 className="font-extrabold">{product ? "دەستکاریکردنی بەرهەم" : "زیادکردنی بەرهەمی نوێ"}</h2>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-4" /></button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-5 text-xs sm:text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">ناوی بەرهەم (کوردی) *</label><input required className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label className="label">براند *</label><input required className="input" value={brand} onChange={(e) => setBrand(e.target.value)} /></div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">اسم المنتج (العربية)</label><input className="input" value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="اختياري" /></div>
            <div><label className="label">Product Name (English)</label><input dir="ltr" className="input" value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Optional" /></div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="label">بەش *</label>
              <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">جۆری چەرم *</label>
              <select className="input" value={material} onChange={(e) => setMaterial(e.target.value)}>
                {Object.entries(MATERIALS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div><label className="label">وردەکاری چەرم *</label><input required className="input" value={materialLabel} onChange={(e) => setMaterialLabel(e.target.value)} /></div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">نرخی فرۆشتن (د.ع) *</label><input type="number" required min={500} className="input" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div><label className="label">نرخی پێش داشکاندن</label><input type="number" className="input" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} placeholder="بەتاڵ = بێ داشکاندن" /></div>
            <div><label className="label">تێکڕای تێچوو (د.ع)</label><input type="number" min={0} className="input" value={avgCost} onChange={(e) => setAvgCost(e.target.value)} /></div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">گەرەنتی</label><input className="input" value={warranty} onChange={(e) => setWarranty(e.target.value)} /></div>
            <div><label className="label">ڕەهەند و قەبارە</label><input className="input" value={dimensions} onChange={(e) => setDimensions(e.target.value)} /></div>
          </div>

          <div><label className="label">وەسف (کوردی) *</label><textarea required rows={2} className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">الوصف (العربية)</label><textarea rows={2} className="input" value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} /></div>
            <div><label className="label">Description (English)</label><textarea dir="ltr" rows={2} className="input" value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} /></div>
          </div>
          <div><label className="label">ڕێنمایی پاراستن</label><input className="input" value={careTips} onChange={(e) => setCareTips(e.target.value)} /></div>

          <div className="space-y-2 rounded-xl border border-leather-200 bg-white p-3.5">
            <label className="label">وێنەکان *</label>
            <div className="flex flex-wrap gap-2">
              {images.map((url, idx) => (
                <div key={idx} className="relative size-16 overflow-hidden rounded-xl border border-leather-200">
                  <Image src={url} alt="" fill sizes="64px" className="object-cover" />
                  <button type="button" onClick={() => setImages((p) => p.filter((_, i) => i !== idx))} className="absolute left-0.5 top-0.5 rounded-full bg-red-600 p-0.5 text-white"><X className="size-3" /></button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="btn-ghost cursor-pointer">
                <Upload className="size-3.5" /> {uploading ? "بارکردن..." : "بارکردنی وێنە"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "image")} />
              </label>
              <input value={imgInput} onChange={(e) => setImgInput(e.target.value)} dir="ltr" placeholder="یان لینکی وێنە (https://...)" className="input flex-1 py-1.5 text-xs" />
              <button type="button" onClick={() => { if (imgInput.trim()) { setImages((p) => [...p, imgInput.trim()]); setImgInput(""); } }} className="btn-ghost">زیادکردن</button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <label className="btn-ghost cursor-pointer">
                <Upload className="size-3.5" /> بارکردنی ڤیدیۆ (MP4)
                <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "video")} />
              </label>
              <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} dir="ltr" placeholder="لینکی ڤیدیۆ (ئارەزوومەندانە)" className="input flex-1 py-1.5 text-xs" />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-leather-200 bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold">جۆرەکان (ڕەنگ × قەبارە × کۆگا × بارکۆد)</span>
              <button type="button" onClick={() => setVariants((p) => [...p, { colorName: "ڕەش", colorHex: "#1c1917", size: "Standard", barcode: "", stock: 5 }])} className="btn-ghost text-[11px]">
                <Plus className="size-3" /> زیادکردنی جۆر
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-1.5">
                <input className="input col-span-3 py-1.5 text-xs" placeholder="ڕەنگ" value={v.colorName} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, colorName: e.target.value } : x)))} />
                <input type="color" className="col-span-1 h-8 w-full cursor-pointer rounded border border-leather-200" value={v.colorHex} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, colorHex: e.target.value } : x)))} />
                <input className="input col-span-2 py-1.5 text-xs" placeholder="قەبارە" value={v.size} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, size: e.target.value } : x)))} />
                <input className="input col-span-3 py-1.5 font-mono text-xs" dir="ltr" placeholder="بارکۆد (ئۆتۆماتیک)" value={v.barcode} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, barcode: e.target.value } : x)))} />
                <input type="number" min={0} className="input col-span-2 py-1.5 text-xs" value={v.stock} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, stock: Number(e.target.value) } : x)))} />
                <button type="button" disabled={variants.length <= 1 || !!v.id} onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))} className="col-span-1 flex justify-center text-red-600 disabled:opacity-30"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost px-4">پاشگەزبوونەوە</button>
            <button type="submit" disabled={pending || images.length === 0} className="btn-dark px-6">
              {pending ? "پاشەکەوتکردن..." : "پاشەکەوتکردن"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
