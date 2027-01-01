"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AddressFields } from "@/components/forms/AddressFields";
import { Field, focusWrong } from "@/components/forms/Field";
import { Dialog } from "@/components/ui/Dialog";
import { Alert, Loading } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { deleteAccount, getOffers, logout, setOffers } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import { receiver, type Receiver } from "@/lib/store/choices";
import { session } from "@/lib/store/session";
import { useReady } from "@/lib/store/stored";
import { NO_PLACE } from "@/lib/utils/places";
import { errorsOf, receiverSchema, type Errors } from "@/lib/validations/checkout";

const EMPTY: Receiver = { name: "", phone: "", place: NO_PLACE };

export function Settings() {
  const ready = useReady();
  const me = session.use();
  return (
    <>
      <h1 className="title lg:text-[40px]">Địa chỉ nhận hàng</h1>
      {ready ? <AddressForm /> : <Loading rows={1} />}
      {ready && me && (
        <>
          <OffersSwitch />
          <AccountActions />
        </>
      )}
    </>
  );
}

function AddressForm() {
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(receiver.get);
  const [errors, setErrors] = useState<Errors>({});
  const save = () => {
    const result = receiverSchema.safeParse({ name: draft.name, phone: draft.phone, ...draft.place });
    setErrors(result.success ? {} : errorsOf(result.error));
    if (!result.success) return focusWrong(form.current);
    receiver.set({ name: result.data.name, phone: result.data.phone, place: draft.place });
    toast("Đã lưu địa chỉ");
  };
  const clear = () => {
    receiver.set(EMPTY);
    setDraft(EMPTY);
    setErrors({});
    toast("Đã xóa địa chỉ khỏi máy này");
  };
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="card flex flex-col gap-4"
    >
      <p className="text-muted">Lần đặt sau các ô này được điền sẵn. Địa chỉ chỉ lưu trên máy bạn đang dùng.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Tên người nhận"
          autoComplete="name"
          maxLength={100}
          value={draft.name}
          error={errors.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <Field
          label="Số điện thoại"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={16}
          value={draft.phone}
          error={errors.phone}
          onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
        />
      </div>
      <AddressFields place={draft.place} errors={errors} onChange={(place) => setDraft({ ...draft, place })} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-main">
          Lưu địa chỉ
        </button>
        <button type="button" onClick={clear} className="btn btn-line">
          Xóa khỏi máy này
        </button>
      </div>
    </form>
  );
}

function OffersSwitch() {
  const { data, setData } = useLoad("uu-dai", getOffers);
  const [busy, setBusy] = useState(false);
  if (!data) return null;
  const on = !!data.agreed;
  const change = async () => {
    setBusy(true);
    try {
      const next = await setOffers(!on);
      setData(next);
      toast(next.agreed ? "Đã bật tin ưu đãi" : "Đã tắt tin ưu đãi");
    } catch (e) {
      toast(messageOf(e), { bad: true });
    }
    setBusy(false);
  };
  return (
    <section className="card flex items-center justify-between gap-4">
      <div>
        <h2 className="text-[17px] font-semibold">Nhận tin ưu đãi qua Zalo</h2>
        <p className="text-muted text-sm">Tối đa 2 tin mỗi tháng, tắt lúc nào cũng được.</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Nhận tin ưu đãi qua Zalo"
        disabled={busy}
        onClick={change}
        className={`relative h-8 w-14 flex-none rounded-full transition-colors before:absolute before:-inset-2 after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-white after:transition-transform ${on ? "bg-green after:translate-x-6" : "bg-[#7d897f]"}`}
      />
    </section>
  );
}

function AccountActions() {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const leave = () => {
    logout().catch(() => {}); // mất mạng thì phiên trên máy chủ tự hết hạn, máy này vẫn thoát
    session.set(null);
    router.push("/");
  };
  const remove = async () => {
    setBusy(true);
    try {
      await deleteAccount();
      session.set(null);
      toast("Đã xóa tài khoản");
      router.push("/");
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <section className="card flex flex-wrap gap-3" aria-label="Phiên đăng nhập">
      <button type="button" onClick={leave} className="btn btn-line">
        Đăng xuất khỏi mọi máy
      </button>
      <button type="button" onClick={() => setAsking(true)} className="btn btn-sale">
        Xóa tài khoản
      </button>
      {asking && (
        <Dialog title="Xóa tài khoản?" onClose={() => setAsking(false)}>
          <p className="mb-4">
            Tên và đăng nhập trên web sẽ bị xóa, không lấy lại được. Tài khoản đã có đơn hàng thì bạn nhắn cửa hàng để
            được xóa, vì còn hóa đơn phải giữ.
          </p>
          {error && <Alert>{error}</Alert>}
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => setAsking(false)} className="btn btn-line flex-1 px-2">
              Giữ lại
            </button>
            <button type="button" disabled={busy} onClick={remove} className="btn btn-sale flex-1 px-2">
              {busy ? "Đang xóa…" : "Xóa tài khoản"}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
