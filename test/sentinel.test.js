import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateIntent } from '../src/sentinel.js';
import { parseUsd, formatUsd } from '../src/money.js';

const policy = {
  allowedActions: ['swap', 'bridge', 'approve', 'mint'],
  allowedChains: ['base', 'ethereum', 'arbitrum'],
  allowedTokens: ['USDC', 'ETH', 'WETH'],
  maxSlippageBps: 100,
  maxNotionalUsd: '500.00',
  allowedSolvers: ['cow-swap', '1inch', 'odos'],
  allowUnlimitedApprovals: false,
  allowedBridgeDestinations: ['base', 'arbitrum']
};

test('allows safe swap intent', () => {
  const decision = evaluateIntent({
    action: 'swap',
    chain: 'base',
    fromToken: 'USDC',
    toToken: 'ETH',
    amountUsd: '100.00',
    slippageBps: 50,
    solver: 'cow-swap'
  }, policy);
  assert.equal(decision.allowed, true);
  assert.equal(decision.riskScore, 0);
});

test('blocks high slippage swap', () => {
  const decision = evaluateIntent({
    action: 'swap',
    chain: 'base',
    fromToken: 'USDC',
    toToken: 'ETH',
    amountUsd: '100.00',
    slippageBps: 250,
    solver: 'cow-swap'
  }, policy);
  assert.equal(decision.allowed, false);
  assert.match(decision.reason, /slippage_limit/);
});

test('blocks unlimited approval', () => {
  const decision = evaluateIntent({
    action: 'approve',
    chain: 'ethereum',
    token: 'USDC',
    amountUsd: '50.00',
    unlimited: true
  }, policy);
  assert.equal(decision.allowed, false);
  assert.match(decision.reason, /unlimited_approval_blocked/);
});

test('blocks unsupported bridge destination', () => {
  const decision = evaluateIntent({
    action: 'bridge',
    chain: 'base',
    destinationChain: 'unknown-chain',
    token: 'USDC',
    amountUsd: '20.00'
  }, policy);
  assert.equal(decision.allowed, false);
  assert.match(decision.reason, /bridge_destination_allowed/);
});

test('preserves USD precision', () => {
  assert.equal(formatUsd(parseUsd('12.3400')), '12.34');
});
