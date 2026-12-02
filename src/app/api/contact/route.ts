import { contactFields, validateContact } from "../../_libs/contactValidation.ts";
import { randomUUID } from "node:crypto";
import { getSmtpConfig, sendContactMail, smtpErrorMetadata } from "./mailer.ts";

const maxBodyBytes = 64 * 1024;

function respond(requestId: string, message: string, status: number): Response {
  return Response.json({ message }, { status, headers: { "X-Request-ID": requestId } });
}

function reject(requestId: string, message: string, status: number, reason: string): Response {
  console.warn(JSON.stringify({ event: "contact.validation_failed", requestId, status, reason }));
  return respond(requestId, message, status);
}

export async function POST(request: Request): Promise<Response> {
  const requestId = randomUUID();
  const origin = request.headers.get("origin");
  if ((origin && origin !== new URL(request.url).origin) ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return reject(requestId, "Request not allowed.", 403, "origin");
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(contentType)) {
    return reject(requestId, "Unsupported content type.", 415, "content_type");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > maxBodyBytes) {
    return reject(requestId, "Request is too large.", 413, "body_too_large");
  }

  let body = "";
  try {
    const reader = request.body?.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBodyBytes) {
          void reader.cancel().catch(() => {});
          return reject(requestId, "Request is too large.", 413, "body_too_large");
        }
        body += decoder.decode(value, { stream: true });
      }
    }
    body += decoder.decode();
    decodeURIComponent(body.replace(/\+/g, " "));
  } catch {
    return reject(requestId, "Invalid request body.", 400, "malformed_body");
  }

  const params = new URLSearchParams(body);
  const allowedFields = new Set<string>(contactFields);
  if ([...params.keys()].some((key) => !allowedFields.has(key)) ||
      contactFields.some((field) => params.getAll(field).length !== 1)) {
    return reject(requestId, "Please check your contact details.", 400, "invalid_fields");
  }

  const data = {
    name: params.get("name") ?? "",
    email: params.get("email") ?? "",
    message: params.get("message") ?? "",
  };
  if (Object.keys(validateContact(data)).length > 0) {
    return reject(requestId, "Please check your contact details.", 400, "invalid_fields");
  }
  data.name = data.name.trim();
  data.email = data.email.trim();
  data.message = data.message.trim();

  const smtp = getSmtpConfig();
  if (!smtp.success) {
    console.error(JSON.stringify({
      event: "contact.smtp_configuration_invalid", requestId,
      usernameInvalid: smtp.usernameInvalid, passwordMissing: smtp.passwordMissing,
      recipientInvalid: smtp.recipientInvalid,
    }));
    return respond(requestId, "The message could not be sent. Please try again later.", 503);
  }

  const startedAt = performance.now();
  console.info(JSON.stringify({ event: "contact.delivery_attempt", requestId }));
  try {
    await sendContactMail(data, smtp.config);
    console.info(JSON.stringify({
      event: "contact.delivery_succeeded", requestId,
      durationMs: Math.round(performance.now() - startedAt),
    }));
    return respond(requestId, "The message has been sent.", 200);
  } catch (error: unknown) {
    console.error(JSON.stringify({
      event: "contact.delivery_failed", requestId,
      durationMs: Math.round(performance.now() - startedAt),
      ...smtpErrorMetadata(error),
    }));
    return respond(requestId, "The message could not be sent. Please try again later.", 502);
  }
}
