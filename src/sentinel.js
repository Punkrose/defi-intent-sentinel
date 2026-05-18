import { parseUsd, formatUsd } from './money.js';

function check(name, passed, detail = '') {
  return { name, passed, detail };
}

function includes(list, value) {
  return Array.isArray(list) && list.includes(value);
}

export function evaluateIntent(intent, policy) {
  const checks = [];
  let riskScore = 0;

  if (!intent || typeof intent !== 'object') {
    return { allowed: false, riskScore: 100, reason: 'invalid intent', checks: [check('intent_shape', false)] };
  }

  const actionAllowed = includes(policy.allowedActions, intent.action);
  checks.push(check('action_allowed', actionAllowed, intent.action ?? 'missing'));
  if (!actionAllowed) riskScore += 40;

  const chainAllowed = includes(policy.allowedChains, intent.chain);
  checks.push(check('chain_allowed', chainAllowed, intent.chain ?? 'missing'));
  if (!chainAllowed) riskScore += 25;

  const amountUsd = parseUsd(intent.amountUsd ?? '0');
  const maxNotional = parseUsd(policy.maxNotionalUsd ?? '0');
  const notionalOk = maxNotional === 0n || amountUsd <= maxNotional;
  checks.push(check('notional_limit', notionalOk, `${formatUsd(amountUsd)} <= ${policy.maxNotionalUsd}`));
  if (!notionalOk) riskScore += 35;

  if (intent.action === 'swap') {
    const fromOk = includes(policy.allowedTokens, intent.fromToken);
    const toOk = includes(policy.allowedTokens, intent.toToken);
    const slippageOk = Number.isInteger(intent.slippageBps) && intent.slippageBps <= policy.maxSlippageBps;
    const solverOk = includes(policy.allowedSolvers, intent.solver);

    checks.push(check('from_token_allowed', fromOk, intent.fromToken ?? 'missing'));
    checks.push(check('to_token_allowed', toOk, intent.toToken ?? 'missing'));
    checks.push(check('slippage_limit', slippageOk, `${intent.slippageBps} <= ${policy.maxSlippageBps}`));
    checks.push(check('solver_allowed', solverOk, intent.solver ?? 'missing'));

    if (!fromOk) riskScore += 20;
    if (!toOk) riskScore += 20;
    if (!slippageOk) riskScore += 25;
    if (!solverOk) riskScore += 30;
  }

  if (intent.action === 'approve') {
    const tokenOk = includes(policy.allowedTokens, intent.token);
    const unlimitedOk = policy.allowUnlimitedApprovals === true || intent.unlimited !== true;
    checks.push(check('approval_token_allowed', tokenOk, intent.token ?? 'missing'));
    checks.push(check('unlimited_approval_blocked', unlimitedOk, String(intent.unlimited === true)));
    if (!tokenOk) riskScore += 20;
    if (!unlimitedOk) riskScore += 45;
  }

  if (intent.action === 'bridge') {
    const destinationOk = includes(policy.allowedBridgeDestinations, intent.destinationChain);
    const tokenOk = includes(policy.allowedTokens, intent.token);
    checks.push(check('bridge_destination_allowed', destinationOk, intent.destinationChain ?? 'missing'));
    checks.push(check('bridge_token_allowed', tokenOk, intent.token ?? 'missing'));
    if (!destinationOk) riskScore += 35;
    if (!tokenOk) riskScore += 20;
  }

  const failed = checks.filter((item) => !item.passed);
  return {
    allowed: failed.length === 0,
    riskScore: Math.min(riskScore, 100),
    reason: failed.length === 0 ? 'intent accepted' : failed.map((item) => item.name).join(','),
    checks
  };
}
