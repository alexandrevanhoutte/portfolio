import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { POST } from "../src/app/api/contact/route.ts";
import { validateContactField } from "../src/app/_libs/contactValidation.ts";

const keys = ["NODEMAIL_EMAIL_USERNAME", "NODEMAIL_EMAIL_PASSWORD", "NODEMAIL_PERSONAL_EMAIL"];
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

function configure() {
  process.env.NODEMAIL_EMAIL_USERNAME = "sender@example.com";
  process.env.NODEMAIL_EMAIL_PASSWORD = "secret";
  process.env.NODEMAIL_PERSONAL_EMAIL = "recipient@example.com";
}

function form(values = {}) {
  return new URLSearchParams({ name: "Alice", email: "alice@example.com", message: "Hello", ...values });
}

function request(body, headers = {}) {
  return new Request("https://portfolio.example/api/contact", { method: "POST", headers, body });
}

afterEach(() => {
  mock.restoreAll();
  for (const key of keys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

test("validates field types, lengths and pragmatic email boundaries", () => {
  for (const [field, value, valid] of [
    ["name", null, false], ["name", " ", false], ["name", "a".repeat(100), true],
    ["name", "a".repeat(101), false], ["message", "😀".repeat(2500), true],
    ["message", "x".repeat(5001), false], ["email", "a+b@example.com", true],
    ["email", `${"a".repeat(64)}@a.com`, true], ["email", `${"a".repeat(65)}@a.com`, false],
    ["email", `a@${"b".repeat(63)}.com`, true], ["email", `a@${"b".repeat(64)}.com`, false],
    ["email", `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(61)}`, true],
    ["email", `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(62)}`, false],
    ["email", "a..b@example.com", false], ["email", "a@-example.com", false],
    ["email", "a@example.com\r\nBcc: x@y.com", false], ["email", "a@localhost", false],
  ]) {
    assert.equal(validateContactField(field, value) === undefined, valid, `${field}: ${String(value).slice(0, 80)}`);
  }
});

test("rejects invalid requests and malformed URL encoding", async () => {
  const missing = form();
  missing.delete("name");
  const duplicate = form();
  duplicate.append("email", "other@example.com");
  const cases = [
    [request(form({ name: " " })), 400],
    [request(form({ email: "invalid" })), 400],
    [request(missing), 400],
    [request(duplicate), 400],
    [request(form({ extra: "x" })), 400],
    [request("name=Alice&email=a%40b.c&%65mail=c%40d.e&message=Hi",
      { "content-type": "application/x-www-form-urlencoded" }), 400],
    [request("name=Alice&email=a%40b.c&message=%FF",
      { "content-type": "application/x-www-form-urlencoded" }), 400, "Invalid request body."],
    [request("name=Alice&email=a%40b.c&message=%",
      { "content-type": "application/x-www-form-urlencoded" }), 400, "Invalid request body."],
    [request("{}", { "content-type": "application/json" }), 415],
    [request(form(), { origin: "https://evil.example" }), 403],
    [request(form(), { "sec-fetch-site": "cross-site" }), 403],
  ];
  for (const [input, status, message] of cases) {
    const response = await POST(input);
    assert.equal(response.status, status);
    assert.ok(response.headers.get("x-request-id"));
    if (message) assert.equal((await response.json()).message, message);
  }
});

test("enforces the body limit on actual streamed bytes", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(32768).fill(97));
      controller.enqueue(new Uint8Array(32769).fill(97));
      controller.close();
    },
  });
  const response = await POST(new Request("https://portfolio.example/api/contact", {
    method: "POST", body: stream, duplex: "half",
    headers: { "content-type": "application/x-www-form-urlencoded", "content-length": "1" },
  }));
  assert.equal(response.status, 413);
});

test("delivers normalized plain text and correlates private-safe logs", async () => {
  configure();
  const info = mock.method(console, "info", () => {});
  let mail;
  mock.method(nodemailer, "createTransport", (config) => {
    assert.equal(config.connectionTimeout, 5000);
    assert.equal(config.greetingTimeout, 5000);
    assert.equal(config.socketTimeout, 10000);
    return { sendMail: async (options) => { mail = options; } };
  });
  const response = await POST(request(form({
    name: " A & B ", email: "alice+tag@example.com", message: " 100% + 안녕 ",
  })));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.equal(mail.from, "sender@example.com");
  assert.equal(mail.to, "recipient@example.com");
  assert.equal(mail.replyTo, "alice+tag@example.com");
  assert.equal(mail.subject, "Portfolio: New contact message");
  assert.equal(mail.html, undefined);
  assert.match(mail.text, /Name: A & B[\s\S]*Message:\n100% \+ 안녕/);
  const logs = info.mock.calls.map(({ arguments: args }) => JSON.parse(args[0]));
  assert.equal(logs.length, 2);
  assert.ok(logs.every((log) => log.requestId === response.headers.get("x-request-id")));
  assert.ok(logs.some((log) => Number.isInteger(log.durationMs)));
  assert.doesNotMatch(JSON.stringify(logs), /secret|example\.com|안녕|A & B/);
});

test("rejects missing or invalid SMTP configuration without delivery", async () => {
  const createTransport = mock.method(nodemailer, "createTransport", () => {
    throw new Error("unexpected delivery");
  });
  mock.method(console, "error", () => {});
  for (const key of keys) {
    configure();
    delete process.env[key];
    assert.equal((await POST(request(form()))).status, 503);
  }
  configure();
  process.env.NODEMAIL_PERSONAL_EMAIL = "invalid\r\nBcc: attacker@example.com";
  assert.equal((await POST(request(form()))).status, 503);
  assert.equal(createTransport.mock.callCount(), 0);
});

test("SMTP failures return safe errors and log only allowlisted metadata", async () => {
  configure();
  const info = mock.method(console, "info", () => {});
  const errors = mock.method(console, "error", () => {});
  let smtpError = {
    code: "EAUTH", responseCode: 535, command: "AUTH PLAIN",
    response: "secret alice@example.com", message: "private message",
  };
  mock.method(nodemailer, "createTransport", () => ({
    sendMail: async () => { throw smtpError; },
  }));
  for (const validMetadata of [true, false]) {
    if (!validMetadata) {
      smtpError = { code: "secret", responseCode: "535 secret", command: "AUTH alice@example.com" };
    }
    const response = await POST(request(form({ message: "private message" })));
    assert.equal(response.status, 502);
    assert.doesNotMatch(await response.text(), /secret|example\.com|private message/);
    const log = JSON.parse(errors.mock.calls.at(-1).arguments[0]);
    const attempt = JSON.parse(info.mock.calls.at(-1).arguments[0]);
    assert.equal(log.requestId, response.headers.get("x-request-id"));
    assert.equal(log.requestId, attempt.requestId);
    assert.ok(Number.isInteger(log.durationMs));
    assert.equal(log.code, validMetadata ? "EAUTH" : undefined);
    assert.equal(log.responseCode, validMetadata ? 535 : undefined);
    assert.equal(log.command, validMetadata ? "AUTH PLAIN" : undefined);
    assert.doesNotMatch(JSON.stringify(log), /secret|example\.com|private message/);
  }
});
