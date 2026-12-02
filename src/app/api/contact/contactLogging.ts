const smtpErrorCodes = new Set([
  "ECONNECTION", "ETIMEDOUT", "ESOCKET", "ETLS", "EAUTH", "EOAUTH2",
  "EENVELOPE", "EMESSAGE", "EPROTOCOL", "EDNS", "ESTREAM", "ECONFIG",
  "ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EAI_AGAIN",
]);
const smtpCommands = new Set([
  "CONN", "EHLO", "HELO", "STARTTLS", "AUTH", "AUTH PLAIN", "AUTH LOGIN",
  "MAIL FROM", "RCPT TO", "DATA", "QUIT",
]);

export function smtpErrorMetadata(error: unknown): {
  code?: string;
  responseCode?: number;
  command?: string;
} {
  if (typeof error !== "object" || error === null) return {};
  const candidate = error as Record<string, unknown>;
  const metadata: { code?: string; responseCode?: number; command?: string } = {};
  if (typeof candidate.code === "string" && smtpErrorCodes.has(candidate.code)) {
    metadata.code = candidate.code;
  }
  if (
    typeof candidate.responseCode === "number" &&
    Number.isInteger(candidate.responseCode) &&
    candidate.responseCode >= 100 &&
    candidate.responseCode <= 599
  ) {
    metadata.responseCode = candidate.responseCode;
  }
  if (typeof candidate.command === "string" && smtpCommands.has(candidate.command)) {
    metadata.command = candidate.command;
  }
  return metadata;
}

export function logContact(
  level: "info" | "warn" | "error",
  event: string,
  requestId: string,
  details: Record<string, string | number | boolean> = {},
): void {
  console[level](JSON.stringify({ event, requestId, ...details }));
}
