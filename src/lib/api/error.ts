type Extra = { fields?: Record<string, string | string[]>; first_discount?: number; product_id?: string };

/** Lỗi máy chủ trả về. message là câu tiếng Việt hiện thẳng cho khách được. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly extra: Extra = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const messageOf = (e: unknown) =>
  e instanceof ApiError ? e.message : "Có lỗi khi tải dữ liệu. Tải lại trang rồi thử lần nữa.";

/** Đọc kết quả một lượt gọi, hỏng thì ném ApiError. */
export async function readJson<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => null);
  if (res.ok && json) return json as T;
  const {
    code = `HTTP_${res.status}`,
    message = "Máy chủ đang lỗi. Thử lại sau ít phút.",
    ...extra
  } = json?.error ?? {};
  throw new ApiError(res.status, code, message, extra);
}
