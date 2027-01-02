import { Gift, Heart, ReceiptText } from "lucide-react";
import { Suspense } from "react";
import { LoginPanel } from "@/components/account/LoginPanel";
import { Photo } from "@/components/ui/Photo";
import { getBestSellers, getCatalog } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
export const generateMetadata = () =>
  pageMeta({
    title: "Đăng nhập",
    description: "Đăng nhập bằng Google để tích điểm và xem lại đơn.",
    path: PAGES.login,
    index: false,
  });

export default async function LoginPage() {
  const [best, catalog] = await Promise.all([getBestSellers(), getCatalog()]);
  const picture = best[0] ?? catalog[0];
  return (
    <main className="wrap max-lg:max-w-none max-lg:px-0 lg:pt-10 lg:pb-16">
      <div className="lg:rounded-card grid bg-white lg:grid-cols-[1.1fr_1fr] lg:overflow-hidden">
        <div className="bg-yellow relative h-[240px] lg:h-[600px]">
          {picture && (
            <Photo
              src={picture.image}
              alt=""
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-contain"
              eager
            />
          )}
        </div>
        <div className="flex flex-col justify-center gap-[22px] px-[18px] py-8 lg:px-[72px] lg:py-14">
          <h1 className="title lg:text-[42px]">Đăng nhập</h1>
          <ul className="flex flex-col gap-3 text-base">
            {[
              { Icon: Gift, text: "Tích điểm, đổi quà" },
              { Icon: ReceiptText, text: "Xem lại đơn, mua lại một lần bấm" },
              { Icon: Heart, text: "Lưu món yêu thích" },
            ].map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon aria-hidden size={22} className="text-green" />
                {text}
              </li>
            ))}
          </ul>
          <Suspense fallback={<div className="skeleton h-40" />}>
            <LoginPanel />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
