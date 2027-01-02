import { ReceiptText } from "lucide-react";
import Link from "next/link";
import { MobileMenu } from "@/components/navigation/MobileMenu";
import type { Menu } from "@/lib/store/menu";
import { AccountLink, BackButton, CartLink } from "./HeaderActions";
import { Logo } from "./Logo";
import { Show } from "./SiteProvider";
import { SearchBox } from "./SearchBox";
import { PAGES } from "@/lib/utils/urls";

export const Header = ({ menu }: { menu: Menu }) => (
  <header className="bg-green text-white">
    <div className="wrap hidden items-center gap-8 py-4 lg:flex">
      <Logo />
      <SearchBox id="tim" />
      <Show part="lookup">
        <Link
          href={PAGES.lookup}
          className="flex min-h-11 items-center gap-2 font-medium whitespace-nowrap hover:underline"
        >
          <ReceiptText aria-hidden size={22} />
          Tra đơn hàng
        </Link>
      </Show>
      <AccountLink />
      <CartLink />
    </div>
    <div className="wrap flex flex-col gap-2 pt-2.5 pb-3 lg:hidden">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="flex">
          <AccountLink small />
          <CartLink small />
        </span>
      </div>
      <div className="flex items-center gap-1">
        <BackButton />
        <SearchBox id="tim-dt" />
        <MobileMenu menu={menu} />
      </div>
    </div>
  </header>
);
