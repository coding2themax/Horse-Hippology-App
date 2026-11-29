# Horse-Hippology-App

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

## Hay Price Dashboard

A dashboard for horse owners budgeting for hay. Pick your state to see what hay is going for, per ton and per bale, and estimate what it costs to feed your horses each month.

### Features

- **State prices.** September 2026 USDA prices per ton for all hay, alfalfa, and grass & other hay, compared with last month (Aug 2026), last year (Sep 2025) and the U.S. average.
- **Premium alfalfa.** Premium & Supreme alfalfa prices for the 8 states USDA tracks (CA, ID, MI, MN, NY, PA, TX, WI).
- **Per-bale estimates.** Prices for small square bales (2-string, ~60 lb, and 3-string, ~110 lb), large round bales and 3×4 large square bales.
- **States without USDA data.** For the 23 states USDA doesn't survey monthly, the dashboard shows the nearest reporting states as a reference.
- **State ranking.** A sidebar ranks every reporting state by price for the selected hay type, alongside the U.S. average.
- **Monthly cost per horse.** A calculator that takes hay type, number of horses, body weight, daily intake (% of body weight) and waste %. Besides the USDA types, it covers common grass hays: Bermuda, mixed grass, orchard grass, timothy and teff.
- **Your own prices.** Enter what you actually pay per ton. The price is saved in your browser (localStorage) and used in place of the USDA figure.

### Data source

Prices come from USDA National Agricultural Statistics Service, [*Agricultural Prices* (October 2026)](https://esmis.nal.usda.gov/sites/default/release-files/796128/agpr1026.txt), tables "Prices Received for Hay by Type" and "Prices Received for Premium and Supreme Alfalfa Hay." The data is bundled in [hay-app/src/data/hayPrices.ts](hay-app/src/data/hayPrices.ts).

These are state averages of what farmers receive when they sell baled hay. What you pay at a barn, a feed store or with delivery is usually higher. Per-bale figures are estimates based on typical bale weights. USDA doesn't price individual grass hays, so those use the state's "grass & other hay" average as a stand-in.

### Getting started

Requires Node and [pnpm](https://pnpm.io).

```bash
cd hay-app
pnpm install
pnpm dev       # start the Vite dev server
pnpm build     # type-check and build for production
pnpm preview   # serve the production build
pnpm lint      # run ESLint
```

### Project structure

```
hay-app/src/
├── api/hayPriceSource.ts   Pluggable price sources (HayPriceSource, nassSource, firstOf, mcpQuote)
├── components/             Controls, state views, state ranking, monthly cost calculator
├── data/
│   ├── hayPrices.ts        USDA NASS prices, U.S. averages, premium alfalfa, bale weights
│   └── forage.ts           Hay types, including grass hays, and their descriptions
├── hooks/
│   ├── useHayQuote.ts      Looks up a price for a state and hay type
│   └── useUserPrices.ts    User-entered prices, saved in localStorage
├── lib/format.ts           Dollar formatting
└── App.tsx
```

### Roadmap

- **Live prices from haystack-mcp.** Add the haystack-mcp `getHayPrice` tool as a price source ahead of the bundled NASS data. The response adapter (`mcpQuote`) already exists in [hayPriceSource.ts](hay-app/src/api/hayPriceSource.ts). The tool is keyed by USDA AMS market region rather than state, so it still needs a state-to-region mapping. User-entered prices will keep taking priority.

### Tech stack

React 19, TypeScript 6, Vite 8, ESLint.

## License

Licensed under the Apache License 2.0. See [LICENSE](LICENSE).
