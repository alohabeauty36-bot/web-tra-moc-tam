import { useCallback, useEffect, useState } from "react";

type State<T> = { key: string; data?: T; error?: unknown };

/** Tải dữ liệu khi key đổi. key trống là chưa tải. Kết quả về trễ của key cũ thì bỏ. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ key: "" });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!key) return;
    let live = true;
    load().then(
      (data) => live && setState({ key, data }),
      (error: unknown) => live && setState({ key, error }),
    );
    return () => {
      live = false;
    };
    // load được viết tại chỗ nên đổi sau mỗi lần vẽ, chỉ key mới nói dữ liệu nào cần tải
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, turn]);
  const now: State<T> = state.key === key ? state : { key };
  return {
    data: now.data,
    error: now.error,
    loading: !!key && now.data === undefined && now.error === undefined,
    reload: useCallback(() => setTurn((n) => n + 1), []),
    setData: useCallback((data: T) => setState({ key, data }), [key]),
  };
}
