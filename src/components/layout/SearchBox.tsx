import Form from "next/form";
import { Search } from "lucide-react";
import { PAGES } from "@/lib/utils/urls";

export const SearchBox = ({ id }: { id: string }) => (
  <Form
    action={PAGES.search}
    role="search"
    className="text-muted focus-within:ring-yellow rounded-btn flex min-w-0 flex-1 items-center overflow-hidden bg-white focus-within:ring-3"
  >
    <label htmlFor={id} className="pl-3.5">
      <Search aria-hidden size={20} />
      <span className="sr-only">Tìm sản phẩm</span>
    </label>
    <input
      id={id}
      type="search"
      name="q"
      required
      maxLength={100}
      placeholder="Bạn cần mua gì?"
      enterKeyHint="search"
      className="text-ink placeholder:text-muted h-12 min-w-0 flex-1 bg-transparent px-3 text-base outline-none focus-visible:shadow-none focus-visible:outline-none"
    />
    <button
      type="submit"
      className="bg-yellow text-ink self-stretch px-[26px] font-semibold hover:brightness-95 max-lg:sr-only"
    >
      Tìm
    </button>
  </Form>
);
