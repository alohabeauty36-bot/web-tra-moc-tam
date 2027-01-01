"use client";

import { Copy } from "lucide-react";
import { Loading, Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { SITE } from "@/config/site";
import { useLoad } from "@/hooks/useLoad";
import { getReferral, getStore } from "@/lib/api/client";
import { money, number } from "@/lib/utils/format";
import { LoadError, MembersOnly } from "./MembersOnly";

export const Invite = () => (
  <>
    <h1 className="title lg:text-[40px]">Giới thiệu bạn bè</h1>
    <MembersOnly why="Đăng nhập để lấy link giới thiệu của bạn.">
      <Body />
    </MembersOnly>
  </>
);

function Body() {
  const { data, error, reload } = useLoad("gioi-thieu", async () => {
    const store = await getStore();
    return { offer: store.referral, mine: store.referral ? await getReferral() : null };
  });
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Loading rows={2} />;
  if (!data.offer || !data.mine)
    return <Notice title="Chương trình giới thiệu đang tạm nghỉ">Khi cửa hàng mở lại, link của bạn hiện ở đây.</Notice>;
  const { offer, mine } = data;
  const link = `${SITE.url}/?gt=${mine.code}`;
  const copy = () =>
    navigator.clipboard.writeText(link).then(
      () => toast("Đã chép link giới thiệu"),
      () => toast("Chưa chép được. Bạn giữ tay vào link để chép nhé.", { bad: true }),
    );
  return (
    <>
      <section className="card flex flex-col gap-4">
        <h2 className="card-title">Mỗi người bạn, bạn nhận {number(offer.points)} điểm</h2>
        <p>
          Gửi link này cho bạn bè. Khi bạn của bạn đăng nhập, đặt đơn đầu tiên
          {offer.min_goods ? ` từ ${money(offer.min_goods)}` : ""} và nhận hàng xong, điểm được cộng vào tài khoản của
          bạn.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <input
            readOnly
            aria-label="Link giới thiệu của bạn"
            value={link}
            onFocus={(e) => e.target.select()}
            className="field w-auto flex-[1_1_240px]"
          />
          <button type="button" onClick={copy} className="btn btn-main">
            <Copy aria-hidden size={20} />
            Chép link
          </button>
        </div>
      </section>
      <dl className="grid grid-cols-3 gap-2.5 text-center lg:gap-4">
        {[
          ["Đã mua hàng", mine.joined],
          ["Đang chờ giao", mine.waiting],
          ["Điểm đã nhận", mine.earned],
        ].map(([name, n]) => (
          <div key={name} className="rounded-card flex flex-col-reverse gap-1 bg-white px-2 py-5">
            <dt className="text-muted text-sm">{name}</dt>
            <dd className="text-[28px] leading-9 font-bold">{number(Number(n))}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
