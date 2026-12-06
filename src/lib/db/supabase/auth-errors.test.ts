import { describe, expect, it } from "vitest";
import { signInProblem } from "./auth-errors";

describe("signInProblem", () => {
  it.each([
    [{ code: "over_email_send_rate_limit" }, "rateLimited"],
    [{ code: "over_request_rate_limit" }, "rateLimited"],
    [{ status: 429 }, "rateLimited"],
    [{ code: "otp_expired" }, "badCode"],
    [{ code: "email_address_invalid" }, "badEmail"],
    [{ code: "validation_failed" }, "badEmail"],
    [{ code: "unexpected_failure", status: 500 }, "failed"],
    [{ code: "toString" }, "failed"],
    [null, "failed"],
  ] as const)("%j → %s", (error, problem) => {
    expect(signInProblem(error)).toBe(problem);
  });
});
