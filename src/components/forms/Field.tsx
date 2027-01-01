import { useId, type ComponentProps, type ReactNode } from "react";

type Common = { label: string; error?: string; hint?: string };
const Wrap = ({ id, label, error, hint, children }: Common & { id: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <label htmlFor={id} className="font-medium">
      {label}
    </label>
    {children}
    {error ? (
      <span id={`${id}-tb`} className="text-sale-ink text-sm leading-5 font-medium">
        {error}
      </span>
    ) : (
      hint && (
        <span id={`${id}-tb`} className="text-muted text-sm leading-5">
          {hint}
        </span>
      )
    )}
  </div>
);
const describe = (id: string, { error, hint }: Common) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-tb` : undefined,
});

export function Field({ label, error, hint, ...input }: Common & ComponentProps<"input">) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <input type="text" className="field" {...describe(id, { label, error, hint })} {...input} />
    </Wrap>
  );
}
export function Select({ label, error, hint, children, ...select }: Common & ComponentProps<"select">) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <select className="field" {...describe(id, { label, error, hint })} {...select}>
        {children}
      </select>
    </Wrap>
  );
}
/** Đưa khách tới ô sai đầu tiên. */
export const focusWrong = (form: HTMLFormElement | null) =>
  requestAnimationFrame(() => form?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
