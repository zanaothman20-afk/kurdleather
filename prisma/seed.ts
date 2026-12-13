/* Seed: categories, cities, couriers, first admin and 8 sample products in Kurdish, Arabic & English. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const C = {
  tan: { name: "عەسەلی", hex: "#9c6434" },
  black: { name: "ڕەش", hex: "#1c1917" },
  burgundy: { name: "مارۆنی", hex: "#6b1d2f" },
  espresso: { name: "قاوەیی تۆخ", hex: "#3f2414" },
};

const categories = [
  { slug: "women-bags", name: "جانتای خانمان", nameAr: "حقائب نسائية", nameEn: "Women's Bags", sort: 1 },
  { slug: "laptop-bags", name: "جانتای لاپتۆپ", nameAr: "حقائب لابتوب", nameEn: "Laptop Bags", sort: 2 },
  { slug: "jackets", name: "قەمسەڵەی چەرم", nameAr: "جاكيتات جلدية", nameEn: "Leather Jackets", sort: 3 },
  { slug: "shoes", name: "نەعل و پێڵاو", nameAr: "أحذية وشباشب", nameEn: "Shoes & Sandals", sort: 4 },
  { slug: "wallets", name: "کیف و جزدان", nameAr: "محافظ جلدية", nameEn: "Wallets & Clutches", sort: 5 },
];

const cities = [
  ["سلێمانی", "السليمانية", "Sulaymaniyah", 3000],
  ["هەولێر", "أربيل", "Erbil", 5000],
  ["دهۆک", "دهوك", "Duhok", 5000],
  ["هەڵەبجە", "حلبجة", "Halabja", 4000],
  ["کەرکوک", "كركوك", "Kirkuk", 5000],
  ["ڕانیە", "رانية", "Ranya", 5000],
  ["زاخۆ", "زاخو", "Zakho", 6000],
  ["بەغدا", "بغداد", "Baghdad", 7000],
  ["شارەکانی تری عێراق", "مدن العراق الأخرى", "Other Iraqi Cities", 8000],
] as const;

type SeedProduct = {
  slug: string; name: string; nameAr: string; nameEn: string; brand: string; cat: string;
  material: string; materialLabel: string; materialLabelAr: string; materialLabelEn: string;
  avgCost: number; price: number; compareAtPrice?: number; stock: number;
  warranty: string; warrantyAr: string; warrantyEn: string;
  dimensions: string; dimensionsAr: string; dimensionsEn: string;
  colors: { name: string; hex: string }[]; sizes: string[]; images: string[]; videoUrl?: string;
  description: string; descriptionAr: string; descriptionEn: string;
  careTips: string; careTipsAr: string; careTipsEn: string;
};

const products: SeedProduct[] = [
  {
    slug: "classic-italian-women-bag",
    name: "جانتای خانمانی کلاسیک (چەرمی ئیتاڵی)", nameAr: "حقيبة نسائية كلاسيكية (جلد إيطالي)", nameEn: "Classic Women's Handbag (Italian Leather)",
    brand: "Milano Craft", cat: "women-bags", material: "natural",
    materialLabel: "چەرمی ١٠٠٪ سروشتی مانگا", materialLabelAr: "جلد بقري طبيعي ١٠٠٪", materialLabelEn: "100% Full-Grain Cowhide Leather",
    avgCost: 48000, price: 85000, compareAtPrice: 105000, stock: 9,
    warranty: "٣ ساڵ گەرەنتی چەرم", warrantyAr: "ضمان ٣ سنوات على الجلد", warrantyEn: "3-Year Leather Warranty",
    dimensions: "درێژی ٣٢ سم × بەرزی ٢٤ سم × پانی ١٣ سم", dimensionsAr: "٣٢ × ٢٤ × ١٣ سم", dimensionsEn: "32 × 24 × 13 cm",
    colors: [C.tan, C.black, C.burgundy], sizes: ["Standard"],
    images: [U("photo-1584917865442-de89df76afd3"), U("photo-1591561954557-26941169b49e"), U("photo-1566150905458-1bf1fc113f0d")],
    description: "جانتایەکی شاهانەی خانمان دروستکراو لە چەرمی سروشتی نەرم بە دوورینی دەستی ورد و قوفڵی زێڕینی دژە ژەنگ.",
    descriptionAr: "حقيبة نسائية فاخرة مصنوعة من الجلد الطبيعي الناعم بخياطة يدوية دقيقة وقفل ذهبي مقاوم للصدأ.",
    descriptionEn: "Elegant women's handbag handcrafted from supple full-grain leather with fine stitching and rust-resistant gold hardware.",
    careTips: "بە پەڕۆیەکی وشک و نەرم خاوێنی بکەرەوە و لە ناو کیسی قوماشی تایبەتدا هەڵیبگرە.",
    careTipsAr: "نظفيها بقطعة قماش جافة وناعمة واحفظيها داخل كيس القماش المرفق.",
    careTipsEn: "Wipe with a dry soft cloth and store inside the included dust bag.",
  },
  {
    slug: "professional-laptop-bag",
    name: "جانتای لاپتۆپی پرۆفیشناڵ (١٤ و ١٦ ئینج)", nameAr: "حقيبة لابتوب احترافية (١٤ و ١٦ إنش)", nameEn: "Professional Leather Laptop Bag (14 & 16 inch)",
    brand: "Executive Hide", cat: "laptop-bags", material: "natural",
    materialLabel: "چەرمی سروشتی ئەستوور (Full-Grain)", materialLabelAr: "جلد طبيعي سميك (Full-Grain)", materialLabelEn: "Thick Full-Grain Leather",
    avgCost: 54000, price: 95000, stock: 12,
    warranty: "٥ ساڵ گەرەنتی دوورین و چەرم", warrantyAr: "ضمان ٥ سنوات على الخياطة والجلد", warrantyEn: "5-Year Stitching & Leather Warranty",
    dimensions: "گونجاو بۆ لاپتۆپی ١٤ و ١٦ ئینج", dimensionsAr: "مناسبة للابتوب ١٤ و ١٦ إنش", dimensionsEn: "Fits 14\" and 15.6\"–16\" laptops",
    colors: [C.espresso, C.tan, C.black], sizes: ["14 inch", "16 inch"],
    images: [U("photo-1553062407-98eeb64c6a62"), U("photo-1548036328-c9fa89d128fa")],
    description: "جانتای لاپتۆپی بەهێز بە ناوپۆشی ئیسفەنجی دژە بەرکەوتن، لەگەڵ قایشی شان و گیرفانی تایبەت بۆ شاحینە و فایل.",
    descriptionAr: "حقيبة لابتوب متينة ببطانة إسفنجية مقاومة للصدمات مع حزام كتف وجيوب مخصصة للشاحن والملفات.",
    descriptionEn: "Durable leather laptop bag with shockproof padded interior, detachable shoulder strap, and organized charger/document pockets.",
    careTips: "هەر ٦ مانگ جارێک واکسی چەرمی لێبدە.",
    careTipsAr: "استخدم شمع العناية بالجلد كل ٦ أشهر.",
    careTipsEn: "Apply leather conditioner every 6 months.",
  },
  {
    slug: "mens-biker-leather-jacket",
    name: "قەمسەڵەی چەرمی پیاوانە (Biker & Classic)", nameAr: "جاكيت جلد رجالي طبيعي (كلاسيك)", nameEn: "Men's Genuine Leather Jacket (Biker & Classic)",
    brand: "Anatolia Leather", cat: "jackets", material: "natural",
    materialLabel: "چەرمی سروشتی مەڕ (نەرم و سووک)", materialLabelAr: "جلد غنم طبيعي ناعم وخفيف", materialLabelEn: "Soft Genuine Lambskin Leather",
    avgCost: 98000, price: 165000, compareAtPrice: 195000, stock: 8,
    warranty: "٣ ساڵ گەرەنتی", warrantyAr: "ضمان ٣ سنوات", warrantyEn: "3-Year Warranty",
    dimensions: "قەبارە ئەوروپییەکان (M - XXL)", dimensionsAr: "مقاسات أوروبية (M - XXL)", dimensionsEn: "European sizes (M – XXL)",
    colors: [C.black, C.espresso], sizes: ["M", "L", "XL", "XXL"],
    images: [U("photo-1551028719-00167b16eac5"), U("photo-1520975954732-35dd22299614")],
    description: "قەمسەڵەی چەرمی ئەسڵی مەڕ بە زنجیری YKKـی ئۆرجیناڵ و ناوپۆشی گەرم و نەرم.",
    descriptionAr: "جاكيت من جلد الغنم الأصلي بسحابات YKK أصلية وبطانة دافئة وناعمة.",
    descriptionEn: "Authentic lambskin leather jacket featuring original YKK zippers and a warm, breathable lining.",
    careTips: "تەنها لای وشکەشۆری تایبەت بە چەرم خاوێن دەکرێتەوە.",
    careTipsAr: "تنظيف جاف لدى مختص بالجلد فقط.",
    careTipsEn: "Specialist leather dry-clean only.",
  },
  {
    slug: "mens-handmade-medical-sandals",
    name: "نەعلی چەرمی دەستچنی پیاوانە (طبی)", nameAr: "شبشب جلد رجالي طبي صناعة يدوية", nameEn: "Men's Handmade Orthopedic Leather Sandals",
    brand: "Suleymani Craft", cat: "shoes", material: "natural",
    materialLabel: "چەرمی سروشتی + بنی پزیشکی", materialLabelAr: "جلد طبيعي + نعل طبي مريح", materialLabelEn: "Natural Leather + Orthopedic Sole",
    avgCost: 22000, price: 42000, stock: 18,
    warranty: "٢ ساڵ گەرەنتی بن و دوورین", warrantyAr: "ضمان سنتان على النعل والخياطة", warrantyEn: "2-Year Sole & Stitching Warranty",
    dimensions: "قەبارە ٤٠ تا ٤٥", dimensionsAr: "المقاسات ٤٠ إلى ٤٥", dimensionsEn: "EU Sizes 40 – 45",
    colors: [C.espresso, C.tan, C.black], sizes: ["40", "41", "42", "43", "44", "45"],
    images: [U("photo-1603487742131-4160ec999306"), U("photo-1543163521-1bf539c55dd2")],
    description: "نەعلی چەرمی دەستچن بە بنی پزیشکی نەرم کە ڕێگری دەکات لە ئارەقکردنەوە و ئازاری پشت و قاچ.",
    descriptionAr: "شبشب جلد طبيعي مصنوع يدوياً بنعل طبي ناعم يمنع التعرق ويخفف آلام القدمين والظهر.",
    descriptionEn: "Handcrafted natural leather sandals with a cushioned orthopedic footbed for all-day comfort.",
    careTips: "بۆیاخی بێڕەنگ یان هاوڕەنگی چەرمی لێبدە.",
    careTipsAr: "استخدم ملمع جلد شفاف أو بنفس اللون.",
    careTipsEn: "Polish with neutral or matching leather cream.",
  },
  {
    slug: "rfid-crazy-horse-wallet",
    name: "کیفی پیاوانەی گیرفان (RFID Safe)", nameAr: "محفظة رجالية جلد طبيعي (حماية RFID)", nameEn: "Men's Crazy Horse Leather Wallet (RFID Safe)",
    brand: "Heritage Leather", cat: "wallets", material: "natural",
    materialLabel: "چەرمی سروشتی کریزی هۆرس (Crazy Horse)", materialLabelAr: "جلد طبيعي كريزي هورس", materialLabelEn: "Genuine Crazy Horse Leather",
    avgCost: 14000, price: 28000, compareAtPrice: 35000, stock: 24,
    warranty: "٣ ساڵ گەرەنتی", warrantyAr: "ضمان ٣ سنوات", warrantyEn: "3-Year Warranty",
    dimensions: "١١.٥ سم × ٩ سم", dimensionsAr: "١١.٥ × ٩ سم", dimensionsEn: "11.5 × 9 cm",
    colors: [C.tan, C.espresso, C.black], sizes: ["Standard"],
    images: [U("photo-1627123424574-724758594e93"), U("photo-1606503825008-909a67e63c3d")],
    description: "کیفێکی شیک و دەستچن کە جێگەی ٨ کارتی بانکی و دراوی کاغەزی تێدایە، لەگەڵ پارێزەری RFID.",
    descriptionAr: "محفظة أنيقة تتسع لـ ٨ بطاقات بنكية والنقود الورقية مع طبقة حماية RFID.",
    descriptionEn: "Slim handcrafted leather wallet holding 8 cards plus bills, built with RFID blocking protection.",
    careTips: "چەرمی Crazy Horse هەرچەندە زیاتر بەکاربهێنرێت جوانتر دەبێت.",
    careTipsAr: "يزداد جمال جلد الكريزي هورس مع الاستخدام اليومي.",
    careTipsEn: "Crazy Horse leather develops a richer patina over time.",
  },
  {
    slug: "nubuck-crossbody-bag",
    name: "جانتای شانی خانمان (Crossbody Nubuck)", nameAr: "حقيبة كتف نسائية (نوبوك)", nameEn: "Women's Nubuck Crossbody Bag",
    brand: "Vogue Hide", cat: "women-bags", material: "nubuck",
    materialLabel: "چەرمی نوبوک و شاموای نەرم", materialLabelAr: "جلد نوبوك وشمواه ناعم", materialLabelEn: "Soft Nubuck & Suede Leather",
    avgCost: 39000, price: 68000, stock: 7,
    warranty: "٢ ساڵ گەرەنتی", warrantyAr: "ضمان سنتان", warrantyEn: "2-Year Warranty",
    dimensions: "٢٥ × ١٨ × ٩ سم", dimensionsAr: "٢٥ × ١٨ × ٩ سم", dimensionsEn: "25 × 18 × 9 cm",
    colors: [C.burgundy, C.tan], sizes: ["Crossbody"],
    images: [U("photo-1590874103328-eac38a683ce7"), U("photo-1548036328-c9fa89d128fa")],
    description: "جانتایەکی ناسک و مۆدێرن بۆ ڕۆژانە و بۆنەکان، بە قایشی درێژ و کورتکراو و قوفڵی موگناتیسی.",
    descriptionAr: "حقيبة عصرية ناعمة للاستخدام اليومي والمناسبات مع حزام قابل للتعديل وقفل مغناطيسي.",
    descriptionEn: "Modern compact crossbody bag with adjustable strap and strong magnetic closure.",
    careTips: "تەنها فڵچەی تایبەتی شاموا بەکاربهێنە.",
    careTipsAr: "استخدمي فرشاة الشمواه الخاصة فقط.",
    careTipsEn: "Brush gently with a suede/nubuck brush only.",
  },
  {
    slug: "womens-summer-leather-sandals",
    name: "نەعلی چەرمی خانمان (هاوینە و بەهارە)", nameAr: "صندل جلد نسائي (صيفي وربيعي)", nameEn: "Women's Soft Leather Summer Sandals",
    brand: "Milano Craft", cat: "shoes", material: "natural",
    materialLabel: "چەرمی سروشتی نەرم", materialLabelAr: "جلد طبيعي ناعم", materialLabelEn: "Soft Natural Leather",
    avgCost: 20000, price: 38000, compareAtPrice: 45000, stock: 11,
    warranty: "٢ ساڵ گەرەنتی", warrantyAr: "ضمان سنتان", warrantyEn: "2-Year Warranty",
    dimensions: "قەبارە ٣٧ تا ٤١", dimensionsAr: "المقاسات ٣٧ إلى ٤١", dimensionsEn: "EU Sizes 37 – 41",
    colors: [C.tan, C.black], sizes: ["37", "38", "39", "40", "41"],
    images: [U("photo-1543163521-1bf539c55dd2"), U("photo-1603487742131-4160ec999306")],
    description: "نەعلی چەرمی خانمان بە دیزاینێکی سادە و شیک، زۆر سووک و ئاسوودە، بە بنی دژە خلیسکان.",
    descriptionAr: "صندل نسائي من الجلد الطبيعي بتصميم أنيق وخفيف جداً مع نعل مانع للانزلاق.",
    descriptionEn: "Lightweight, minimalist women's natural leather sandals with a non-slip outsole.",
    careTips: "دووری بخەرەوە لە تەڕبوونی زۆر.",
    careTipsAr: "يُحفظ بعيداً عن البلل الزائد.",
    careTipsEn: "Avoid excessive water exposure.",
  },
  {
    slug: "large-clutch-passport-holder",
    name: "کیفی گەورەی دەستی (Clutch & Passport)", nameAr: "محفظة يد كبيرة وجواز سفر", nameEn: "Large Leather Hand Clutch & Passport Holder",
    brand: "Executive Hide", cat: "wallets", material: "natural",
    materialLabel: "چەرمی ١٠٠٪ سروشتی", materialLabelAr: "جلد طبيعي ١٠٠٪", materialLabelEn: "100% Genuine Leather",
    avgCost: 26000, price: 49000, stock: 3,
    warranty: "٣ ساڵ گەرەنتی", warrantyAr: "ضمان ٣ سنوات", warrantyEn: "3-Year Warranty",
    dimensions: "٢٢ × ١٣ سم", dimensionsAr: "٢٢ × ١٣ سم", dimensionsEn: "22 × 13 cm",
    colors: [C.espresso, C.black], sizes: ["Large"],
    images: [U("photo-1606503825008-909a67e63c3d"), U("photo-1627123424574-724758594e93")],
    description: "کیفی دەستی زنجیردار، جێگەی پاسپۆرت، مۆبایل، ١٢ کارت و پارەی کاشی تێدا دەبێتەوە.",
    descriptionAr: "محفظة يد بسحاب تتسع لجواز السفر والهاتف و١٢ بطاقة والنقود.",
    descriptionEn: "Zippered leather clutch designed to fit passports, two smartphones, 12 cards, and cash.",
    careTips: "بە پەڕۆی نەرم خاوێن دەکرێتەوە.",
    careTipsAr: "تنظف بقطعة قماش ناعمة.",
    careTipsEn: "Clean with a soft dry cloth.",
  },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@kurdleather.com";
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 10) throw new Error("Set SEED_ADMIN_PASSWORD (min 10 chars) in .env");
  await db.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });

  for (const c of categories) await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  for (const [i, [name, nameAr, nameEn, fee]] of cities.entries())
    await db.city.upsert({ where: { name }, update: { nameAr, nameEn }, create: { name, nameAr, nameEn, deliveryFee: fee, sort: i } });
  for (const name of ["FastEx", "کۆمپانیای گەیاندنی کوردستان", "Miswag Delivery"])
    await db.courier.upsert({ where: { name }, update: {}, create: { name } });

  const catMap = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  let barcodeSeq = 1;
  for (const [pi, p] of products.entries()) {
    const existing = await db.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await db.product.update({
        where: { id: existing.id },
        data: {
          nameAr: p.nameAr, nameEn: p.nameEn,
          materialLabelAr: p.materialLabelAr, materialLabelEn: p.materialLabelEn,
          descriptionAr: p.descriptionAr, descriptionEn: p.descriptionEn,
          careTipsAr: p.careTipsAr, careTipsEn: p.careTipsEn,
          dimensionsAr: p.dimensionsAr, dimensionsEn: p.dimensionsEn,
          warrantyAr: p.warrantyAr, warrantyEn: p.warrantyEn,
        },
      });
      continue;
    }
    const combos = p.colors.flatMap((c) => p.sizes.map((s) => ({ c, s })));
    const per = Math.floor(p.stock / combos.length);
    let rest = p.stock - per * combos.length;
    await db.product.create({
      data: {
        slug: p.slug, name: p.name, nameAr: p.nameAr, nameEn: p.nameEn, brand: p.brand, categoryId: catMap[p.cat],
        material: p.material, materialLabel: p.materialLabel, materialLabelAr: p.materialLabelAr, materialLabelEn: p.materialLabelEn,
        description: p.description, descriptionAr: p.descriptionAr, descriptionEn: p.descriptionEn,
        careTips: p.careTips, careTipsAr: p.careTipsAr, careTipsEn: p.careTipsEn,
        dimensions: p.dimensions, dimensionsAr: p.dimensionsAr, dimensionsEn: p.dimensionsEn,
        warranty: p.warranty, warrantyAr: p.warrantyAr, warrantyEn: p.warrantyEn,
        price: p.price, compareAtPrice: p.compareAtPrice, avgCost: p.avgCost, videoUrl: p.videoUrl,
        images: { create: p.images.map((url, sort) => ({ url, sort })) },
        variants: {
          create: combos.map(({ c, s }) => {
            const stock = per + (rest-- > 0 ? 1 : 0);
            return {
              colorName: c.name, colorHex: c.hex, size: s, stock,
              barcode: `2${String(pi + 1).padStart(4, "0")}${String(barcodeSeq++).padStart(7, "0")}`,
            };
          }),
        },
      },
    });
  }
  console.log("✓ Seed complete (ckb/ar/en). Admin:", email);
}

main().finally(() => db.$disconnect());
