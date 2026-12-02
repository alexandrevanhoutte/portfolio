import { contactFields, validateContact, type ContactData } from "../../_libs/contactValidation.ts";

const maxBodyBytes = 64 * 1024;

type ParseResult =
  | { success: true; data: ContactData }
  | { success: false; status: number; message: string; reason: string };

export async function parseContactRequest(request: Request): Promise<ParseResult> {
  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return { success: false, status: 403, message: "Request not allowed.", reason: "origin" };
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data(?:\s*;|$)/i.test(contentType)) {
    return { success: false, status: 415, message: "Unsupported content type.", reason: "content_type" };
  }

  const tooLarge: ParseResult = {
    success: false, status: 413, message: "Request is too large.", reason: "body_too_large",
  };
  const contentLength = request.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > maxBodyBytes) {
    return tooLarge;
  }

  let formData: FormData;
  try {
    const reader = request.body?.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBodyBytes) {
          void reader.cancel().catch(() => {});
          return tooLarge;
        }
        chunks.push(Uint8Array.from(value));
      }
    }
    formData = await new Response(new Blob(chunks), {
      headers: { "content-type": contentType },
    }).formData();
  } catch {
    return { success: false, status: 400, message: "Invalid request body.", reason: "malformed_body" };
  }

  const invalidFields: ParseResult = {
    success: false, status: 400, message: "Please check your contact details.", reason: "invalid_fields",
  };
  const allowedFields = new Set<string>(contactFields);
  if (
    [...formData.keys()].some((key) => !allowedFields.has(key)) ||
    contactFields.some((field) => formData.getAll(field).length !== 1)
  ) {
    return invalidFields;
  }

  const result = validateContact({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });
  if (!result.success) return invalidFields;
  return { success: true, data: result.data };
}
