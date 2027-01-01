import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrderView } from "@/components/order/OrderView";
import { Loading } from "@/components/ui/Notice";
import { zaloUrl } from "@/config/site";
import { getStore } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";

type Props = { params: Promise<{ code: string }> };
const codeOf = async (params: Props["params"]) => {
  const code = (await params).code.toUpperCase();
  return /^[A-Z0-9-]{4,20}$/.test(code) ? code : notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = await codeOf(params);
  return pageMeta({
    title: `Đơn ${code}`,
    description: "Tình trạng đơn hàng.",
    path: `/don-hang/${code}`,
    index: false,
  });
}

/** Máy chủ web không biết nội dung đơn: trình duyệt của khách hỏi thẳng máy chủ App Shoppe. */
export default async function OrderPage({ params }: Props) {
  const code = await codeOf(params);
  const store = await getStore().catch(() => null);
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[26px] lg:pt-10 lg:pb-16">
      <Suspense fallback={<Loading />}>
        <OrderView code={code} zalo={zaloUrl(store?.phone ?? "")} />
      </Suspense>
    </main>
  );
}
