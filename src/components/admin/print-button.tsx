"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-dark text-xs">
      <Printer className="size-4" /> چاپکردن
    </button>
  );
}
