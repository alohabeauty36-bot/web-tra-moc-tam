import { CheckoutForm } from "@/components/order/CheckoutForm";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Giỏ hàng và đặt hàng",
    description: "Xem lại món đã chọn và đặt hàng.",
    path: PAGES.cart,
    index: false,
  });

const CartPage = () => (
  <main className="wrap flex flex-col gap-3.5 pt-4 pb-8 lg:gap-[22px] lg:pt-8 lg:pb-16">
    <h1 className="title lg:text-[40px]">Giỏ hàng và đặt hàng</h1>
    <CheckoutForm />
  </main>
);
export default CartPage;
