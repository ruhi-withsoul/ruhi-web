import { draftMode } from "next/headers";
import { env } from "@/config/env";
import { entryCollectionSchema, type EntryCollection } from "./raw";

/**
 * Minimal Content Delivery / Preview API client over fetch. No SDK: we only
 * need GET /entries, and fetch keeps responses inside Next's caching.
 */

export type EntryQuery = Record<string, string | number | boolean>;

export type ContentfulClient = {
  readonly preview: boolean;
  getEntries(query: EntryQuery): Promise<EntryCollection>;
};

type ClientOptions = {
  spaceId: string;
  environment: string;
  accessToken: string;
  preview: boolean;
  fetchImpl?: typeof fetch;
};

/** Longest we wait out a 429 before giving up (the CDA asks for ~1s). */
const MAX_RETRY_WAIT_MS = 2_000;

export function createContentfulClient({
  spaceId,
  environment,
  accessToken,
  preview,
  fetchImpl = fetch,
}: ClientOptions): ContentfulClient {
  const host = preview ? "preview.contentful.com" : "cdn.contentful.com";
  const base = `https://${host}/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}`;

  async function request(url: string, retried = false): Promise<unknown> {
    const response = await fetchImpl(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.status === 429 && !retried) {
      const seconds = Number(
        response.headers.get("X-Contentful-RateLimit-Reset"),
      );
      const wait = Math.min(
        (Number.isFinite(seconds) ? seconds : 1) * 1000,
        MAX_RETRY_WAIT_MS,
      );
      await new Promise((resolve) => setTimeout(resolve, wait));
      return request(url, true);
    }
    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `Contentful ${preview ? "Preview" : "Delivery"} API ${response.status} for ${url.replace(base, "")}: ${body.slice(0, 300)}`,
      );
    }
    return response.json();
  }

  return {
    preview,
    async getEntries(query) {
      const params = new URLSearchParams(
        Object.entries(query).map(([key, value]) => [key, String(value)]),
      );
      const json = await request(`${base}/entries?${params}`);
      return entryCollectionSchema.parse(json);
    },
  };
}

let delivery: ContentfulClient | undefined;
let preview: ContentfulClient | undefined;

/** Published content. */
export function deliveryClient(): ContentfulClient {
  delivery ??= createContentfulClient({
    spaceId: env.CONTENTFUL_SPACE_ID,
    environment: env.CONTENTFUL_ENVIRONMENT,
    accessToken: env.CONTENTFUL_ACCESS_TOKEN,
    preview: false,
  });
  return delivery;
}

/** Drafts and published content. */
export function previewClient(): ContentfulClient {
  preview ??= createContentfulClient({
    spaceId: env.CONTENTFUL_SPACE_ID,
    environment: env.CONTENTFUL_ENVIRONMENT,
    accessToken: env.CONTENTFUL_PREVIEW_TOKEN,
    preview: true,
  });
  return preview;
}

let fixtures: Promise<ContentfulClient> | undefined;

/** The seed content in memory (CMS_SOURCE=fixtures). Loaded only when used. */
function fixtureClient(): Promise<ContentfulClient> {
  fixtures ??= import("./fixture-client").then(({ createFixtureClient }) =>
    createFixtureClient(env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  );
  return fixtures;
}

/**
 * The preview client while draft mode is on, otherwise the delivery client.
 * With CMS_SOURCE=fixtures, always the in-memory seed content.
 */
export async function getClient(): Promise<ContentfulClient> {
  if (env.CMS_SOURCE === "fixtures") return fixtureClient();
  const { isEnabled } = await draftMode();
  return isEnabled ? previewClient() : deliveryClient();
}
