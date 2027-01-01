import { z } from "zod/mini";

const filled = (message: string, max = 100) =>
  z.string().check(z.trim(), z.minLength(1, message), z.maxLength(max, `Tối đa ${max} ký tự.`));
export const phone = z.pipe(
  z.pipe(
    z.string(),
    z.transform((v) => v.replace(/[\s.-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0")),
  ),
  z.string().check(z.regex(/^0\d{9}$/, "Số điện thoại cần đủ 10 chữ số, bắt đầu bằng 0.")),
);

export const receiverSchema = z.object({
  name: filled("Điền tên người nhận hàng."),
  phone,
  province: filled("Chọn tỉnh, thành phố nhận hàng."),
  ward: filled("Chọn xã, phường nhận hàng."),
  street: filled("Điền số nhà, tên đường để cửa hàng giao tới.", 150),
});
export const checkoutSchema = z.extend(receiverSchema, {
  note: z.string().check(z.trim(), z.maxLength(300, "Lời nhắn tối đa 300 ký tự.")),
});

export const lookupSchema = z.object({
  code: z.pipe(
    z.pipe(
      z.string(),
      z.transform((v) => v.replace(/\s/g, "").toUpperCase()),
    ),
    z
      .string()
      .check(z.minLength(6, "Điền mã đơn, ví dụ DH2701012477."), z.maxLength(20, "Mã đơn quá dài, kiểm tra lại.")),
  ),
  phone,
});

export type Errors = Partial<Record<string, string>>;
/** Lỗi đầu tiên của từng ô. */
export const errorsOf = (error: z.core.$ZodError): Errors => {
  const out: Errors = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
};
