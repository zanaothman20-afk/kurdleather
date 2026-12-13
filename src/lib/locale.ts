import "server-only";
import { cookies } from "next/headers";
import { isLocale, type Locale } from "./i18n";

export const LOCALE_COOKIE = "kl_lang";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "ckb";
}
