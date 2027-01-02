import { Photo } from "@/components/ui/Photo";
import type { ArticleBlock } from "@/types/store";

type Props = { blocks: ArticleBlock[]; title: string; heading?: "h2" | "h3" };

/** Nội dung chủ viết ở trang quản trị: bài viết, mô tả riêng của sản phẩm. title: dùng cho chữ thay ảnh. */
export function Blocks({ blocks, title, heading: Heading = "h2" }: Props) {
  return blocks.map((b, i) => {
    if (b.type === "heading")
      return (
        <Heading
          key={i}
          className={`mt-3 font-bold break-words ${Heading === "h2" ? "text-xl leading-7 md:text-2xl" : "text-lg leading-7"}`}
        >
          {b.text}
        </Heading>
      );
    if (b.type === "list")
      return (
        <ul key={i} className="marker:text-green flex list-disc flex-col gap-1.5 pl-6 break-words">
          {b.items.map((text, j) => (
            <li key={j}>{text}</li>
          ))}
        </ul>
      );
    if (b.type === "image")
      return (
        <div key={i} className="bg-photo rounded-card relative aspect-[16/10] overflow-hidden">
          <Photo
            src={b.image}
            alt={`Ảnh trong bài ${title}`}
            sizes="(min-width: 800px) 760px, 100vw"
            className="object-contain"
          />
        </div>
      );
    return (
      <p key={i} className="break-words whitespace-pre-line">
        {b.text}
      </p>
    );
  });
}
