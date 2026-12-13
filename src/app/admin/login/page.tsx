"use client";
import { useActionState } from "react";
import { Briefcase, Lock } from "lucide-react";
import { loginAction } from "../actions";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(loginAction, { error: "" });

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="card w-full max-w-sm overflow-hidden">
        <div className="leather-dark p-6 text-center text-white">
          <div className="stitch mx-auto mb-3 flex size-12 items-center justify-center rounded-xl text-amber-400">
            <Briefcase className="size-6" />
          </div>
          <h1 className="text-xl font-black" dir="ltr">Kurd<span className="text-amber-400">Leather</span> Admin</h1>
          <p className="mt-1 text-xs text-leather-200">چوونەژوورەوەی بەڕێوەبەر و کۆگا</p>
        </div>

        <form action={action} className="space-y-4 p-6">
          {state.error && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">{state.error}</p>}
          <div>
            <label className="label" htmlFor="email">ئیمەیڵ</label>
            <input id="email" name="email" type="email" required dir="ltr" autoComplete="username" className="input" placeholder="admin@kurdleather.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">وشەی نهێنی</label>
            <input id="password" name="password" type="password" required dir="ltr" autoComplete="current-password" className="input" />
          </div>
          <button disabled={pending} className="btn-dark w-full py-3">
            <Lock className="size-4" /> {pending ? "چاوەڕێ بکە..." : "چوونەژوورەوە"}
          </button>
        </form>
      </div>
    </main>
  );
}
