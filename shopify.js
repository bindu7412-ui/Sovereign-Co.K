const SHOPIFY_DOMAIN = 'sovereignandco-store.myshopify.com';
const STOREFRONT_TOKEN = 'efc1e1527c00ea0708e89f769e1edaac';
const API_URL = `https://${SHOPIFY_DOMAIN}/api/2025-01/graphql.json`;

async function shopifyFetch(query, variables = {}) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}

export async function fetchStoreData() {
  const query = `{
    products(first: 50) {
      edges {
        node {
          id
          title
          description
          featuredImage { url }
          images(first: 5) { edges { node { url } } }
          variants(first: 15) {
            edges {
              node {
                id
                title
                availableForSale
                price { amount currencyCode }
              }
            }
          }
        }
      }
    }
    collections(first: 15) {
      edges {
        node {
          id
          title
          products(first: 50) { edges { node { id } } }
        }
      }
    }
  }`;
  const res = await shopifyFetch(query);
  const products = res?.data?.products?.edges?.map((e) => e.node) || [];
  const collections =
    res?.data?.collections?.edges?.map((e) => ({
      id: e.node.id,
      title: e.node.title,
      productIds: e.node.products.edges.map((p) => p.node.id),
    })) || [];
  return { products, collections };
}

export async function createCheckoutUrl(items) {
  const mutation = `mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { checkoutUrl }
      userErrors { message }
    }
  }`;
  const variables = {
    input: {
      lines: items.map((item) => ({
        merchandiseId: item.variantId,
        quantity: item.quantity,
      })),
    },
  };
  const res = await shopifyFetch(mutation, variables);
  return res?.data?.cartCreate?.cart?.checkoutUrl || null;
}