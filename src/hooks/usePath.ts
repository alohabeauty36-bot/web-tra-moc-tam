import { usePathname } from "next/navigation";

/** Địa chỉ trang đang mở, không có dấu / cuối để so với địa chỉ trong mã. */
export const usePath = () => usePathname().replace(/(.)\/$/, "$1");
