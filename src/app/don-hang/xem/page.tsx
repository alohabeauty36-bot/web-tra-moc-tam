import { Suspense } from "react";
import { OrderPage } from "@/components/order/OrderPage";
import { Loading } from "@/components/ui/Notice";
import { zaloUrl } from "@/config/site";
import { getStore } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";

export const revalidate = 60;
export const metadata = pageMeta({
  title: "Đơn hàng của bạn",
  description: "Tình trạng đơn hàng.",
  path: "/don-hang/xem",
  index: false,
});

/** Một trang cho mọi đơn, mã đơn ở ?ma=. Trình duyệt của khách hỏi thẳng máy chủ App Shoppe nên web không biết nội dung đơn. */
export default async function Page() {
  const store = await getStore();
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[26px] lg:pt-10 lg:pb-16">
      <Suspense fallback={<Loading />}>
        <OrderPage zalo={zaloUrl(store?.phone ?? "")} />
      </Suspense>
    </main>
  );
}
