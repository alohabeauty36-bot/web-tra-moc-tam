"use client";

import { useLoad } from "@/hooks/useLoad";
import { findPlace, loadProvinces, type Place } from "@/lib/utils/places";
import type { Errors } from "@/lib/validations/checkout";
import { Field, Select } from "./Field";

/** Ba ô địa chỉ: tỉnh thành, xã phường, số nhà. */
export function AddressFields({
  place,
  onChange,
  errors,
}: {
  place: Place;
  onChange: (place: Place) => void;
  errors: Errors;
}) {
  const { data: provinces = [], error, reload } = useLoad("dia-gioi", loadProvinces);
  const wards = findPlace(provinces, place).province?.[2] ?? [];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Tỉnh, thành phố"
          name="province"
          autoComplete="address-level1"
          value={provinces.length ? place.province : ""}
          error={error ? "Chưa tải được danh sách tỉnh thành." : errors.province}
          onChange={(e) => onChange({ ...place, province: e.target.value, ward: "" })}
        >
          <option value="">{provinces.length ? "Chọn tỉnh, thành phố" : "Đang tải…"}</option>
          {provinces.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </Select>
        <Select
          label="Xã, phường"
          name="ward"
          autoComplete="address-level2"
          disabled={!wards.length}
          value={wards.length ? place.ward : ""}
          error={errors.ward}
          onChange={(e) => onChange({ ...place, ward: e.target.value })}
        >
          <option value="">{wards.length ? "Chọn xã, phường" : "Chọn tỉnh thành trước"}</option>
          {wards.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      {!!error && (
        <button type="button" onClick={reload} className="btn btn-line btn-sm self-start">
          Tải lại danh sách
        </button>
      )}
      <Field
        label="Số nhà, tên đường"
        name="street"
        autoComplete="address-line1"
        maxLength={150}
        value={place.street}
        error={errors.street}
        onChange={(e) => onChange({ ...place, street: e.target.value })}
      />
    </>
  );
}
