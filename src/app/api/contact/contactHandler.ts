import { randomUUID } from "node:crypto";
import { logContact, smtpErrorMetadata } from "./contactLogging.ts";
import { parseContactRequest } from "./parseContactRequest.ts";
import { getSmtpConfig, sendContactMail } from "./sendContactMail.ts";

export async function POST(request: Request): Promise<Response> {
  const requestId = randomUUID();
  const respond = (message: string, status: number) =>
    Response.json({ message }, { status, headers: { "X-Request-ID": requestId } });

  const parsed = await parseContactRequest(request);
  if (!parsed.success) {
    logContact("warn", "contact.validation_failed", requestId, {
      status: parsed.status,
      reason: parsed.reason,
    });
    return respond(parsed.message, parsed.status);
  }

  const smtp = getSmtpConfig();
  if (!smtp.success) {
    logContact("error", "contact.smtp_configuration_invalid", requestId, {
      usernameInvalid: smtp.usernameInvalid,
      passwordMissing: smtp.passwordMissing,
      recipientInvalid: smtp.recipientInvalid,
    });
    return respond("The message could not be sent. Please try again later.", 503);
  }

  const startedAt = performance.now();
  logContact("info", "contact.delivery_attempt", requestId);
  try {
    await sendContactMail(parsed.data, smtp.config);
    logContact("info", "contact.delivery_succeeded", requestId, {
      durationMs: Math.round(performance.now() - startedAt),
    });
    return respond("The message has been sent.", 200);
  } catch (error: unknown) {
    logContact("error", "contact.delivery_failed", requestId, {
      durationMs: Math.round(performance.now() - startedAt),
      ...smtpErrorMetadata(error),
    });
    return respond("The message could not be sent. Please try again later.", 502);
  }
}
