export type Unit = [code: string, name: string];
export type Province = [code: string, name: string, wards: Unit[]];
export type Place = { province: string; ward: string; street: string };
export const NO_PLACE: Place = { province: "", ward: "", street: "" };

/** Danh sách tỉnh thành, xã phường từ 1/7/2025, chép từ repo zalo-app-mini. Khoảng 100 KB nên chỉ tải khi khách điền địa chỉ. */
export const loadProvinces = () => import("@/config/dia-gioi.json").then((m) => m.default as unknown as Province[]);

export const findPlace = (provinces: Province[], { province, ward }: Place) => {
  const p = provinces.find(([code]) => code === province);
  return { province: p, ward: p?.[2].find(([code]) => code === ward) };
};

/** Dòng địa chỉ gửi cửa hàng. Máy chủ cần địa chỉ kết thúc bằng tên tỉnh thành. Trống khi chưa đủ. */
export const addressText = (provinces: Province[], place: Place) => {
  const { province, ward } = findPlace(provinces, place);
  const street = place.street.trim();
  return province && ward && street ? `${street}, ${ward[1]}, ${province[1]}` : "";
};
