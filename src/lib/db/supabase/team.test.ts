import { describe, expect, it, vi } from "vitest";
import {
  cancelInviteWith,
  claimInviteWith,
  inviteWith,
  removeWith,
  teamWith,
} from "./team";

/** A client whose rpc resolves to `rpc` and whose from() chain to `from`. */
function fakeClient(
  rpc: { data: unknown; error: unknown },
  from: { data: unknown; error: unknown } = { data: [], error: null },
) {
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "order"]) builder[name] = () => builder;
  builder.then = (resolve: (value: unknown) => unknown) => resolve(from);
  return {
    rpc: vi.fn(async () => rpc),
    from: vi.fn(() => builder),
  } as never as Parameters<typeof teamWith>[0] & {
    rpc: ReturnType<typeof vi.fn>;
  };
}

vi.spyOn(console, "error").mockImplementation(() => {});

describe("teamWith", () => {
  it("maps members and invites", async () => {
    const client = fakeClient(
      {
        data: [
          {
            user_id: "u1",
            name: "Ruhi",
            role: "owner",
            email: "ruhi@example.com",
            created_at: "2026-12-06T10:00:00+00:00",
          },
        ],
        error: null,
      },
      {
        data: [
          {
            email: "anjali@example.com",
            name: "Anjali",
            created_at: "2026-12-07T10:00:00+00:00",
          },
        ],
        error: null,
      },
    );
    expect(await teamWith(client)).toEqual({
      members: [
        {
          id: "u1",
          name: "Ruhi",
          role: "owner",
          email: "ruhi@example.com",
          addedAt: "2026-12-06T10:00:00+00:00",
        },
      ],
      invites: [
        {
          email: "anjali@example.com",
          name: "Anjali",
          invitedAt: "2026-12-07T10:00:00+00:00",
        },
      ],
    });
  });

  it("is null when a read fails", async () => {
    const client = fakeClient({ data: null, error: { code: "42501" } });
    expect(await teamWith(client)).toBeNull();
  });

  it("is null on an unknown role", async () => {
    const client = fakeClient({
      data: [
        {
          user_id: "u1",
          name: "Ruhi",
          role: "boss",
          email: "r@example.com",
          created_at: "2026-12-06T10:00:00+00:00",
        },
      ],
      error: null,
    });
    expect(await teamWith(client)).toBeNull();
  });
});

describe("inviteWith", () => {
  it("passes the database's answer through", async () => {
    const client = fakeClient({ data: "invited", error: null });
    expect(await inviteWith(client, "a@example.com", "Anjali")).toBe("invited");
    expect(client.rpc).toHaveBeenCalledWith("invite_admin", {
      p_email: "a@example.com",
      p_name: "Anjali",
    });
  });

  it("fails on an error or an unknown answer", async () => {
    expect(
      await inviteWith(
        fakeClient({ data: null, error: { code: "x" } }),
        "a",
        "b",
      ),
    ).toBe("failed");
    expect(
      await inviteWith(fakeClient({ data: "maybe", error: null }), "a", "b"),
    ).toBe("failed");
  });
});

describe("yes/no calls", () => {
  it("are true only for a true answer", async () => {
    expect(
      await removeWith(fakeClient({ data: true, error: null }), "u2"),
    ).toBe(true);
    expect(
      await removeWith(fakeClient({ data: false, error: null }), "u2"),
    ).toBe(false);
    expect(
      await cancelInviteWith(
        fakeClient({ data: null, error: { code: "x" } }),
        "a",
      ),
    ).toBe(false);
    expect(await claimInviteWith(fakeClient({ data: true, error: null }))).toBe(
      true,
    );
  });
});
