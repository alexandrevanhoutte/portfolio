const fallbackMessage =
  "The message could not be sent. Please try again or contact me by email.";

export async function contactErrorMessage(response: Response): Promise<string> {
  if (response.status === 429) {
    return "Too many requests. Please try again later or contact me by email.";
  }

  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "message" in data &&
        typeof data.message === "string") {
      return data.message;
    }
  } catch {
    // A firewall or proxy may return a non-JSON response.
  }
  return fallbackMessage;
}
