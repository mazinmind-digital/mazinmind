# MazinMind Originals

An isolated Shopify storefront served at https://mazinmind.digital/shop/. All storefront files live under public/shop/; the existing React app and its routes remain untouched.

## Included
- Responsive branded storefront using the site's Outfit / Bebas Neue typography, dark background and electric cyan / purple / pink gradients.
- Live Shopify Storefront API product catalog and variant selection.
- Cart creation, quantity updates and Shopify-hosted checkout.
- Canvas and apparel catalog grouping based on Shopify product type or tags.

## Setup
1. Create/connect the Shopify store. Configure currency, shipping zones, tax settings, policies and customer notifications.
2. Create a Storefront API public access token with product read and cart write permissions.
3. Set shopDomain and storefrontAccessToken in config.js. A Storefront token is designed for public storefront use. Never place an Admin API token or Stripe secret key in browser code.
4. Install a print-on-demand app such as Printful or Printify in Shopify and connect the provider account.
5. Upload original print-ready artwork to the provider, create canvas and shirt products, configure mockups and publish them to the Shopify Online Store sales channel.
6. Set product types/tags to Canvas / Wall Art or Apparel / Shirt so the storefront groups them correctly.
7. Test checkout, tax, shipping, fulfillment routing, notifications and refunds before launch.
8. Add a main-site navigation link to /shop/ after the store is configured.

## Payments
Shopify owns checkout and order records. Configure Shopify Payments if eligible and available, or another payment provider supported in the Shopify admin. Do not add Stripe secret keys to this static storefront. Shopify-hosted checkout avoids splitting order/payment records between systems.

## Artwork
Download selected original creations from Midjourney Organize at the highest available quality. Prepare each file to the print provider's required dimensions, DPI and color profile. Upload the source file to the provider, then publish its generated product mockups to Shopify. The hero poster and shirt are visual placeholders, not saleable designs.

## Hosting
The existing GitHub Pages build publishes public/ automatically, making this page available at /shop/ without adding a new app entrypoint or changing the existing router. Shopify checkout runs on Shopify's hosted domain.
