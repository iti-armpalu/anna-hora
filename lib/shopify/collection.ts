import { COLLECTION_BY_HANDLE_QUERY, COLLECTIONS_QUERY, buildCollectionCardsQuery } from "@/lib/shopify/queries/collection";
import { shopifyFetch } from "@/lib/shopify/fetch";
import { ShopifyCollection } from "./types/collection";
import { Product } from "./types/product";
import { normalizeCollection, normalizeCollections } from "../normalizers/collection";

// Collections that exist in Shopify but are never shown as shop categories
const HIDDEN_COLLECTION_HANDLES = new Set(["frontpage"])

// --------------------------------------------------
// Fetch ALL collections — normalized
// --------------------------------------------------
export async function getCollections() {

  const res = await shopifyFetch<{
    collections: {
      edges: { node: ShopifyCollection }[]
    }
  }>({
    query: COLLECTIONS_QUERY,
    variables: { first: 20 },
    revalidate: 300,
  });

  const collections = res.collections.edges
    .map((e) => e.node)
    .filter((c) => !HIDDEN_COLLECTION_HANDLES.has(c.handle));


  return normalizeCollections(collections);
}


// --------------------------------------------------
// Fetch a SINGLE collection — normalized
// --------------------------------------------------
export async function getCollectionByHandle(handle: string) {
  const { collection } = await shopifyFetch<{
    collection: ShopifyCollection & {
      products: {
        nodes: Product[];
        pageInfo: {
          hasNextPage: boolean;
          endCursor: string | null;
        };
      }
    }
  }>({
    query: COLLECTION_BY_HANDLE_QUERY,
    variables: { handle, first: 24 },
    revalidate: 300,
  });

  if (!collection) return null;

  return normalizeCollection(collection);
}


// --------------------------------------------------
// Card data for several collections — one lightweight request
// --------------------------------------------------
export interface CollectionCard {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: { url: string; altText: string | null } | null;
}

type CollectionCardNode = {
  id: string;
  handle: string;
  title: string;
  description: string | null;
  image: { url: string; altText: string | null } | null;
} | null;

/** Collections in the order given; missing handles are skipped. */
export async function getCollectionCards(handles: string[]): Promise<CollectionCard[]> {
  const data = await shopifyFetch<Record<string, CollectionCardNode>>({
    query: buildCollectionCardsQuery(handles.length),
    variables: Object.fromEntries(handles.map((handle, i) => [`h${i}`, handle])),
    // Catalog data, not user-specific
    cache: "force-cache",
    revalidate: 300,
    skipMarket: true,
  });

  return handles
    .map((_, i) => data[`c${i}`])
    .filter((node): node is NonNullable<CollectionCardNode> => node !== null && node !== undefined)
    .map((node) => ({ ...node, description: node.description ?? "" }));
}
