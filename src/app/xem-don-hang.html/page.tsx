import { Suspense } from "react";
import { OrderPage } from "@/components/order/OrderPage";
import { Loading } from "@/components/ui/Notice";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Đơn hàng của bạn",
    description: "Tình trạng đơn hàng.",
    path: PAGES.order,
    index: false,
  });

/** Một trang cho mọi đơn, mã đơn ở ?ma=. Trình duyệt của khách hỏi thẳng máy chủ App Shoppe nên web không biết nội dung đơn. */
export default function Page() {
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[26px] lg:pt-10 lg:pb-16">
      <Suspense fallback={<Loading />}>
        <OrderPage />
      </Suspense>
    </main>
  );
}
