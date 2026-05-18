# defi-intent-sentinel

Risk checker for DeFi intents before swaps, bridges, approvals, and solver execution.

## Why this exists

DeFi is moving from raw transactions to **intents**: users and agents describe the outcome they want, while solvers, routers, and automation systems decide how to execute it. This is powerful, but it creates risk around slippage, token approvals, bridges, unknown solvers, unsupported chains, and route quality.

`defi-intent-sentinel` gives agents a local policy gate before execution.

## What it checks

- Allowed action types: swap, bridge, approve, mint
- Allowed chains
- Allowed tokens
- Maximum slippage
- Maximum notional size
- Solver allowlist
- Approval safety
- Bridge destination restrictions

## Quick start

```bash
npm install
npm test
npm run demo
```

## CLI

```bash
node src/cli.js check examples/swap-intent.json --policy examples/policy.json
```

## Intent example

```json
{
  "action": "swap",
  "chain": "base",
  "fromToken": "USDC",
  "toToken": "ETH",
  "amountUsd": "100.00",
  "slippageBps": 50,
  "solver": "cow-swap"
}
```

## Policy example

```json
{
  "allowedActions": ["swap", "bridge", "approve", "mint"],
  "allowedChains": ["base", "ethereum", "arbitrum"],
  "allowedTokens": ["USDC", "ETH", "WETH"],
  "maxSlippageBps": 100,
  "maxNotionalUsd": "500.00",
  "allowedSolvers": ["cow-swap", "1inch", "odos"],
  "allowUnlimitedApprovals": false,
  "allowedBridgeDestinations": ["base", "arbitrum"]
}
```

## Output

The sentinel returns deterministic JSON:

```json
{
  "allowed": true,
  "riskScore": 12,
  "reason": "intent accepted",
  "checks": []
}
```

## Security boundary

This project does not hold private keys, sign transactions, or submit transactions. It validates unsigned DeFi intent objects before a wallet or execution agent acts on them.
