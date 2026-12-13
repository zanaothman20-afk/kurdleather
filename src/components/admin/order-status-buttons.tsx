"use client";
import { useTransition } from "react";
import { toast } from "sonner";
import { updateOrderStatusAction } from "@/app/admin/actions";

export function OrderStatusButtons({ orderId, code, status }: { orderId: string; code: string; status: string }) {
  const [pending, start] = useTransition();

  function set(next: "DELIVERED" | "RETURNED" | "CANCELLED") {
    if (next !== "DELIVERED" && !confirm(`دڵنیایت؟ کاڵاکانی ${code} دەگەڕێنەوە ناو کۆگا.`)) return;
    start(async () => {
      const res = await updateOrderStatusAction(orderId, next);
      if (res.ok) toast.success(`دۆخی ${code} نوێکرایەوە ✓`);
      else toast.error(res.error);
    });
  }

  if (status === "SHIPPED") {
    return (
      <>
        <button disabled={pending} onClick={() => set("DELIVERED")} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700">
          گەیشت
        </button>
        <button disabled={pending} onClick={() => set("RETURNED")} className="rounded-lg bg-red-100 px-2.5 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-200">
          گەڕایەوە
        </button>
      </>
    );
  }
  return null;
}
