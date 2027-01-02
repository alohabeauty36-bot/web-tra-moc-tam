"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Alert, Loading, Notice } from "@/components/ui/Notice";
import { Photo } from "@/components/ui/Photo";
import { Stars } from "@/components/ui/Stars";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { getMyReviews, sendReview } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import { productPath } from "@/lib/utils/urls";
import type { MyReview, MyReviewItem } from "@/types/store";
import { LoadError, MembersOnly } from "./MembersOnly";

const MAX = 500;
const GOOD = ["Đúng mô tả", "Chất lượng tốt", "Đóng gói đẹp", "Giao nhanh", "Đáng tiền"];
const BAD = ["Khác mô tả", "Chất lượng chưa tốt", "Đóng gói chưa kỹ", "Giao chậm", "Giá hơi cao"];
const STAR_TEXT = ["", "Rất tệ", "Chưa hài lòng", "Tạm được", "Hài lòng", "Rất hài lòng"];

export const MyReviews = () => (
  <>
    <h1 className="title lg:text-[40px]">Đánh giá của bạn</h1>
    <MembersOnly why="Đăng nhập để đánh giá các món bạn đã nhận.">
      <List />
    </MembersOnly>
  </>
);

function List() {
  const { data, error, reload, setData } = useLoad("danh-gia", getMyReviews);
  const [writing, setWriting] = useState<MyReviewItem>();
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Loading />;
  if (!data.length)
    return (
      <Notice title="Chưa có món nào để đánh giá">Nhận hàng xong, món bạn mua sẽ hiện ở đây để bạn đánh giá.</Notice>
    );
  return (
    <>
      <ul className="flex flex-col gap-3.5">
        {data.map((i) => (
          <li key={i.product_id} className="rounded-card flex flex-wrap items-center gap-x-5 gap-y-3 bg-white p-[18px]">
            <span className="bg-photo rounded-card relative size-[68px] flex-none overflow-hidden">
              <Photo src={i.image} alt="" sizes="68px" />
            </span>
            <div className="min-w-0 flex-[1_1_200px]">
              <Link href={productPath({ id: i.product_id })} prefetch={false} className="font-medium hover:underline">
                {i.name}
              </Link>
              {i.review ? (
                <>
                  <Stars value={i.review.stars} />
                  {i.review.comment && <p className="text-muted">{i.review.comment}</p>}
                  {i.review.hidden && (
                    <p className="text-sale-ink text-sm font-medium">
                      Đánh giá đang ẩn. Lý do: {i.review.hidden_reason}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-muted text-sm">Chưa đánh giá</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setWriting(i)}
              className={`btn btn-sm ${i.review ? "btn-line" : "btn-main"}`}
            >
              {i.review ? "Sửa đánh giá" : "Đánh giá"}
            </button>
          </li>
        ))}
      </ul>
      {writing && (
        <ReviewDialog
          item={writing}
          onClose={() => setWriting(undefined)}
          onDone={(review) => {
            setData(data.map((i) => (i.product_id === writing.product_id ? { ...i, review } : i)));
            setWriting(undefined);
            toast(writing.review ? "Đã lưu đánh giá của bạn" : "Cảm ơn bạn đã đánh giá");
          }}
        />
      )}
    </>
  );
}

function ReviewDialog({
  item,
  onClose,
  onDone,
}: {
  item: MyReviewItem;
  onClose: () => void;
  onDone: (review: MyReview) => void;
}) {
  const [stars, setStars] = useState(item.review?.stars ?? 0);
  const [comment, setComment] = useState(item.review?.comment ?? "");
  const [hideName, setHideName] = useState(item.review?.hide_name ?? false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const phrases = stars ? (stars > 3 ? GOOD : BAD).filter((p) => !comment.includes(p)) : [];
  const add = (text: string) => {
    const old = comment.trimEnd();
    setComment(`${old && `${old}${/[.!?]$/.test(old) ? "" : "."} `}${text}.`.slice(0, MAX));
  };
  const send = async () => {
    if (!stars) return setError("Chọn số sao trước khi gửi.");
    setBusy(true);
    try {
      onDone(await sendReview({ product_id: item.product_id, stars, comment: comment.trim(), hide_name: hideName }));
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <Dialog title="Đánh giá sản phẩm" onClose={onClose}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex flex-col gap-4"
      >
        <p className="font-medium">{item.name}</p>
        <fieldset>
          <legend className="sr-only">Số sao</legend>
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="has-focus-visible:outline-ink rounded-btn cursor-pointer p-1.5 has-focus-visible:outline-3"
              >
                <input
                  type="radio"
                  name="sao"
                  value={n}
                  checked={stars === n}
                  onChange={() => {
                    setStars(n);
                    setError("");
                  }}
                  className="sr-only"
                />
                <span className="sr-only">{n} sao</span>
                <Star
                  aria-hidden
                  size={32}
                  strokeWidth={1.5}
                  className={n <= stars ? "fill-star text-star" : "text-muted"}
                />
              </label>
            ))}
            <span className="ml-2 font-medium">{STAR_TEXT[stars]}</span>
          </div>
        </fieldset>
        {phrases.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {phrases.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => add(p)}
                className="bg-photo hover:bg-green-soft rounded-btn min-h-11 px-3.5 text-[15px]"
              >
                {p}
              </button>
            ))}
          </div>
        )}
        <label className="flex flex-col gap-1.5 font-medium">
          Nhận xét (không bắt buộc)
          <textarea
            rows={4}
            maxLength={MAX}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="field py-3 font-normal"
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={hideName}
            onChange={(e) => setHideName(e.target.checked)}
            className="accent-green size-5"
          />
          Ẩn tên của tôi
        </label>
        {error && <Alert>{error}</Alert>}
        <button type="submit" disabled={busy} className="btn btn-main">
          {busy ? "Đang gửi…" : "Gửi đánh giá"}
        </button>
      </form>
    </Dialog>
  );
}
