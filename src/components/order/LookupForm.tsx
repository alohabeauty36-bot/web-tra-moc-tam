"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Field, focusWrong } from "@/components/forms/Field";
import { Alert } from "@/components/ui/Notice";
import { findOrder } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import { keepGuestOrder } from "@/lib/store/session";
import { errorsOf, lookupSchema, type Errors } from "@/lib/validations/checkout";
import { orderPath } from "@/lib/utils/urls";

/** Tra đơn bằng mã đơn và số điện thoại đã đặt. Số điện thoại không đưa lên địa chỉ trang. */
export function LookupForm({ code: known = "" }: { code?: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [code, setCode] = useState(known);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const find = async () => {
    setProblem("");
    const result = lookupSchema.safeParse({ code, phone });
    setErrors(result.success ? {} : errorsOf(result.error));
    if (!result.success) return focusWrong(form.current);
    setBusy(true);
    try {
      const order = await findOrder(result.data.code, result.data.phone);
      keepGuestOrder({ code: order.code, phone: result.data.phone, at: Date.now() });
      if (order.code !== known) router.push(orderPath(order.code));
    } catch (e) {
      setProblem(messageOf(e));
    }
    setBusy(false);
  };
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        find();
      }}
      className="card flex flex-col gap-4"
    >
      <h2 className="card-title">Tra đơn bằng mã</h2>
      <Field
        label="Mã đơn"
        name="code"
        placeholder="Ví dụ DH2701012477"
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={24}
        value={code}
        error={errors.code}
        onChange={(e) => setCode(e.target.value)}
      />
      <Field
        label="Số điện thoại đã đặt"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={16}
        value={phone}
        error={errors.phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      {problem && <Alert>{problem}</Alert>}
      <button type="submit" disabled={busy} className="btn btn-main">
        {busy ? "Đang tìm…" : "Xem đơn"}
      </button>
    </form>
  );
}
