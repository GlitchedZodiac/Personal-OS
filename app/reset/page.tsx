import type { Metadata } from "next";
import { AccountLinkForm } from "@/components/account-link-form";

// The token is in the URL: never send it on as a referrer, never index the page.
export const metadata: Metadata = { referrer: "no-referrer", robots: { index: false, follow: false } };

// /reset?token=… — opened from a password reset link the owner made (multi-user phase 2b).
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <AccountLinkForm kind="reset" token={typeof token === "string" ? token : ""} />;
}
