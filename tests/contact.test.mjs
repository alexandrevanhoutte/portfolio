import { afterEach, test, mock } from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { POST } from "../src/app/api/contact/contactHandler.ts";
import { validateContact, validateContactField } from "../src/app/_libs/contactValidation.ts";
import { contactErrorMessage } from "../src/app/_libs/contactResponse.ts";

const variables = [
  "NODEMAIL_EMAIL_USERNAME",
  "NODEMAIL_EMAIL_PASSWORD",
  "NODEMAIL_PERSONAL_EMAIL",
];
const original = Object.fromEntries(variables.map((key) => [key, process.env[key]]));

function configure() {
  process.env.NODEMAIL_EMAIL_USERNAME = "sender@example.com";
  process.env.NODEMAIL_EMAIL_PASSWORD = "secret";
  process.env.NODEMAIL_PERSONAL_EMAIL = "recipient@example.com";
}

function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    name: "Alice",
    email: "alice@example.com",
    message: "Hello",
    ...values,
  })) data.append(key, value);
  return data;
}

function request(body, headers = {}) {
  return new Request("https://portfolio.example/api/contact", {
    method: "POST",
    headers,
    body,
  });
}

afterEach(() => {
  mock.restoreAll();
  for (const key of variables) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

test("shared validation enforces required fields, types, format and limits", () => {
  for (const [field, limit, value] of [
    ["name", 100, "a"],
    ["email", 254, "a"],
    ["message", 5000, "a"],
  ]) {
    assert.ok(validateContactField(field, null));
    assert.ok(validateContactField(field, "  "));
    assert.ok(validateContactField(field, value.repeat(limit + 1)));
  }
  assert.equal(validateContactField("name", "a".repeat(100)), undefined);
  assert.equal(validateContactField("message", "😀".repeat(2500)), undefined);
  assert.equal(validateContactField("email", `${"a".repeat(248)}@a.com`), undefined);
  assert.ok(validateContactField("email", "alice@example.com\r\nBcc: x@y.com"));
  assert.ok(validateContactField("email", "invalid"));
  assert.ok(validateContactField("email", "alice@-example.com"));
  assert.ok(validateContactField("email", "alice..smith@example.com"));
});

test("validation normalizes contact values and preserves email rules", () => {
  assert.deepEqual(validateContact({
    name: " Alice ", email: " alice@example.com ", message: " Hello ",
  }), { success: true, data: { name: "Alice", email: "alice@example.com", message: "Hello" } });
  for (const email of [
    ".a@example.com", "a.@example.com", "a..b@example.com",
    "a@-example.com", "a@example-.com", "a@example..com",
    "a@example.com\n", "a@@example.com", "a@localhost", "a b@example.com",
  ]) assert.ok(validateContactField("email", email), email);
  for (const email of ["a+b@example.com", "a.b@sub.example.com", "a@b.c"]) {
    assert.equal(validateContactField("email", email), undefined, email);
  }
  assert.equal(validateContact({ name: null, email: "a@b.c", message: "x" }).success, false);
});

test("frontend handles WAF and non-JSON error responses", async () => {
  assert.match(await contactErrorMessage(new Response("<html>blocked</html>", { status: 429 })), /Too many requests/);
  assert.match(await contactErrorMessage(new Response("blocked", { status: 502 })), /could not be sent/);
  assert.equal(await contactErrorMessage(Response.json({ message: "Please retry." }, { status: 400 })), "Please retry.");
  assert.match(await contactErrorMessage(Response.json({ message: 123 }, { status: 400 })), /could not be sent/);
});

test("valid request sends plain text with server-controlled addresses", async () => {
  configure();
  let options;
  let transport;
  mock.method(nodemailer, "createTransport", (config) => {
    transport = config;
    return { sendMail: async (mail) => { options = mail; } };
  });
  const response = await POST(request(form({ name: " <Alice> ", message: "😀".repeat(2500) })));
  assert.equal(response.status, 200);
  assert.equal(transport.service, "gmail");
  assert.equal(transport.host, undefined);
  assert.equal(transport.connectionTimeout, 5000);
  assert.equal(transport.greetingTimeout, 5000);
  assert.equal(transport.socketTimeout, 10000);
  assert.equal(options.from, "sender@example.com");
  assert.equal(options.to, "recipient@example.com");
  assert.equal(options.replyTo, "alice@example.com");
  assert.equal(options.subject, "Portfolio: New contact message");
  assert.match(options.text, /Name: <Alice>/);
  assert.equal(options.html, undefined);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});

test("rejects invalid, missing, duplicate, file and unexpected fields", async () => {
  const cases = [
    form({ email: "bad" }),
    form({ name: "x".repeat(101) }),
    form({ email: "a".repeat(255) }),
    form({ message: "x".repeat(5001) }),
    form({ name: new Blob(["file"]), }),
    form({ extra: "unexpected" }),
  ];
  const missing = form();
  missing.delete("name");
  cases.push(missing);
  const duplicate = form();
  duplicate.append("email", "other@example.com");
  cases.push(duplicate);
  for (const data of cases) assert.equal((await POST(request(data))).status, 400);
});

test("rejects malformed, unsupported, cross-origin and oversized requests", async () => {
  assert.equal((await POST(request("{}", { "content-type": "application/json" }))).status, 415);
  assert.equal((await POST(request("bad", { "content-type": "multipart/form-data; boundary=abc" }))).status, 400);
  assert.equal((await POST(request(form(), { origin: "https://evil.example" }))).status, 403);
  assert.equal((await POST(request(form(), { "sec-fetch-site": "cross-site" }))).status, 403);
  assert.equal((await POST(request("x".repeat(65537), { "content-type": "multipart/form-data; boundary=abc" }))).status, 413);
  assert.equal((await POST(request("", { "content-type": "multipart/form-data; boundary=abc", "content-length": "65537" }))).status, 413);
});

test("missing configuration fails safely without contacting SMTP", async () => {
  for (const key of variables) {
    configure();
    delete process.env[key];
    const send = mock.method(nodemailer, "createTransport", () => { throw new Error("should not run"); });
    const response = await POST(request(form()));
    assert.equal(response.status, 503);
    assert.equal(send.mock.callCount(), 0);
    assert.doesNotMatch(await response.text(), /secret|NODEMAIL/);
    send.mock.restore();
  }
});

test("invalid configured addresses fail safely", async () => {
  for (const key of ["NODEMAIL_EMAIL_USERNAME", "NODEMAIL_PERSONAL_EMAIL"]) {
    configure();
    process.env[key] = "invalid\r\nBcc: attacker@example.com";
    const response = await POST(request(form()));
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /attacker|NODEMAIL/);
  }
});

test("SMTP failure returns a safe server error", async () => {
  configure();
  mock.method(nodemailer, "createTransport", () => ({
    sendMail: async () => { throw new Error("secret SMTP failure"); },
  }));
  const response = await POST(request(form()));
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /secret|SMTP/);
});

test("structured delivery logs correlate events without contact data", async () => {
  configure();
  const info = mock.method(console, "info", () => {});
  mock.method(nodemailer, "createTransport", () => ({
    sendMail: async () => {},
  }));
  const response = await POST(request(form({ message: "private message" })));
  const logs = info.mock.calls.map(({ arguments: args }) => JSON.parse(args[0]));
  assert.deepEqual(logs.map((entry) => entry.event), [
    "contact.delivery_attempt",
    "contact.delivery_succeeded",
  ]);
  assert.match(logs[0].requestId, /^[0-9a-f-]{36}$/);
  assert.equal(logs[0].requestId, logs[1].requestId);
  assert.equal(response.headers.get("x-request-id"), logs[0].requestId);
  assert.ok(Number.isInteger(logs[1].durationMs) && logs[1].durationMs >= 0);
  assert.doesNotMatch(JSON.stringify(logs), /secret|example\.com|private message|Alice/);
});

test("logs safe SMTP metadata and excludes untrusted error details", async () => {
  configure();
  const info = mock.method(console, "info", () => {});
  const errors = mock.method(console, "error", () => {});
  mock.method(nodemailer, "createTransport", () => ({
    sendMail: async () => {
      throw Object.assign(new Error("secret alice@example.com"), {
        code: "EAUTH",
        responseCode: 535,
        command: "AUTH PLAIN",
        response: "535 secret alice@example.com",
      });
    },
  }));
  await POST(request(form({ message: "private message" })));
  const attempt = JSON.parse(info.mock.calls[0].arguments[0]);
  const failure = JSON.parse(errors.mock.calls[0].arguments[0]);
  assert.equal(failure.event, "contact.delivery_failed");
  assert.equal(failure.requestId, attempt.requestId);
  assert.equal(failure.code, "EAUTH");
  assert.equal(failure.responseCode, 535);
  assert.equal(failure.command, "AUTH PLAIN");
  assert.ok(Number.isInteger(failure.durationMs) && failure.durationMs >= 0);
  assert.doesNotMatch(JSON.stringify(failure), /secret|example\.com|private message|Alice/);
});

test("drops unrecognized or malformed SMTP metadata", async () => {
  configure();
  mock.method(console, "info", () => {});
  const errors = mock.method(console, "error", () => {});
  mock.method(nodemailer, "createTransport", () => ({
    sendMail: async () => {
      throw {
        code: "secret",
        responseCode: "535 secret",
        command: "AUTH alice@example.com",
        response: "private message",
      };
    },
  }));
  await POST(request(form()));
  const failure = JSON.parse(errors.mock.calls[0].arguments[0]);
  assert.equal(failure.code, undefined);
  assert.equal(failure.command, undefined);
  assert.equal(failure.responseCode, undefined);
  assert.doesNotMatch(JSON.stringify(failure), /secret|example\.com|private message/);
});

test("logs validation and configuration failures without request data", async () => {
  const warnings = mock.method(console, "warn", () => {});
  const errors = mock.method(console, "error", () => {});
  await POST(request(form({ email: "alice@example.com\r\nsecret" })));
  const validation = JSON.parse(warnings.mock.calls[0].arguments[0]);
  assert.equal(validation.event, "contact.validation_failed");
  assert.equal(validation.status, 400);
  assert.equal(validation.reason, "invalid_fields");
  configure();
  delete process.env.NODEMAIL_EMAIL_PASSWORD;
  const response = await POST(request(form()));
  const configuration = JSON.parse(errors.mock.calls[0].arguments[0]);
  assert.equal(configuration.event, "contact.smtp_configuration_invalid");
  assert.equal(configuration.usernameInvalid, false);
  assert.equal(configuration.passwordMissing, true);
  assert.equal(configuration.recipientInvalid, false);
  assert.equal(response.headers.get("x-request-id"), configuration.requestId);
  assert.notEqual(configuration.requestId, validation.requestId);
  assert.doesNotMatch(JSON.stringify([validation, configuration]), /secret|example\.com|Alice/);
});
