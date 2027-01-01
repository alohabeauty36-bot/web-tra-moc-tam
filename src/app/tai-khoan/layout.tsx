import type { ReactNode } from "react";
import { getStore } from "@/lib/api/server";
import { AccountNav } from "@/components/account/AccountNav";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const store = await getStore();
  return (
    <div className="wrap grid items-start gap-3.5 pt-4 pb-8 lg:grid-cols-[270px_1fr] lg:gap-7 lg:pt-8 lg:pb-16">
      <AccountNav wheel={!!store?.wheel} />
      <main className="flex min-w-0 flex-col gap-3.5 lg:gap-6">{children}</main>
    </div>
  );
}
