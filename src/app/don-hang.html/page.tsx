import { LookupForm } from "@/components/order/LookupForm";
import { MyGuestOrders } from "@/components/order/MyGuestOrders";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Tra cứu đơn hàng",
    description: "Xem đơn đang ở đâu bằng mã đơn và số điện thoại.",
    path: PAGES.lookup,
    index: false,
  });

const LookupPage = () => (
  <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[22px] lg:pt-8 lg:pb-16">
    <h1 className="title lg:text-[40px]">Tra cứu đơn hàng</h1>
    <div className="grid items-start gap-3.5 lg:grid-cols-2 lg:gap-7">
      <LookupForm />
      <MyGuestOrders />
    </div>
  </main>
);
export default LookupPage;
