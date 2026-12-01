import { describe, expect, it, vi } from "vitest";
import productsJson from "./__fixtures__/products.json";
import { createContentfulClient } from "./client";

function fakeFetch(...responses: Response[]) {
  const fn = vi.fn<typeof fetch>();
  for (const response of responses) fn.mockResolvedValueOnce(response);
  return fn;
}

const options = { spaceId: "sp", environment: "master", accessToken: "tok" };

describe("createContentfulClient", () => {
  it("calls the Delivery API with the token and query", async () => {
    const fetchImpl = fakeFetch(Response.json(productsJson));
    const client = createContentfulClient({
      ...options,
      preview: false,
      fetchImpl,
    });
    const result = await client.getEntries({
      content_type: "product",
      include: 2,
    });
    expect(result.items).toHaveLength(7);
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe(
      "https://cdn.contentful.com/spaces/sp/environments/master/entries?content_type=product&include=2",
    );
    expect(init?.headers).toEqual({ Authorization: "Bearer tok" });
  });

  it("uses the Preview API host for previews", async () => {
    const fetchImpl = fakeFetch(Response.json(productsJson));
    await createContentfulClient({
      ...options,
      preview: true,
      fetchImpl,
    }).getEntries({});
    expect(String(fetchImpl.mock.calls[0]?.[0])).toMatch(
      /^https:\/\/preview\.contentful\.com\//,
    );
  });

  it("waits and retries once when rate limited", async () => {
    vi.useFakeTimers();
    const fetchImpl = fakeFetch(
      new Response("", {
        status: 429,
        headers: { "X-Contentful-RateLimit-Reset": "1" },
      }),
      Response.json(productsJson),
    );
    const pending = createContentfulClient({
      ...options,
      preview: false,
      fetchImpl,
    }).getEntries({});
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pending).resolves.toMatchObject({ total: 7 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("throws a readable error on failure", async () => {
    const fetchImpl = fakeFetch(
      new Response(
        '{"message":"The access token you sent could not be found"}',
        { status: 401 },
      ),
    );
    await expect(
      createContentfulClient({
        ...options,
        preview: false,
        fetchImpl,
      }).getEntries({}),
    ).rejects.toThrow(/Delivery API 401.*access token/);
  });
});
