import { describe, expect, it } from "vitest";
import { TRACK_MESSAGES, checkTrack } from "./details";

describe("checkTrack", () => {
  it("reads the ref and phone however they were typed", () => {
    expect(checkTrack({ ref: " ruhi 7k3m", phone: "98123 45678" })).toEqual({
      ok: true,
      query: { ref: "RUHI-7K3M", phone: "919812345678" },
    });
    expect(checkTrack({ ref: "7K3M", phone: "+971 50 123 4567" })).toEqual({
      ok: true,
      query: { ref: "RUHI-7K3M", phone: "971501234567" },
    });
  });

  it("names each field that can't be read", () => {
    expect(checkTrack({ ref: "RUHI-7K3", phone: "98123 45678" })).toEqual({
      ok: false,
      errors: { ref: TRACK_MESSAGES.ref },
    });
    expect(checkTrack({ ref: "", phone: "" })).toEqual({
      ok: false,
      errors: TRACK_MESSAGES,
    });
  });

  it("refuses garbage without throwing", () => {
    expect(checkTrack(null)).toEqual({ ok: false, errors: TRACK_MESSAGES });
    expect(checkTrack({ ref: 7 })).toEqual({
      ok: false,
      errors: TRACK_MESSAGES,
    });
  });
});
