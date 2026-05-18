#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { evaluateIntent } from './sentinel.js';

function usage() {
  console.error('Usage: defi-intent-sentinel check <intent.json> --policy <policy.json>');
  process.exit(2);
}

const [, , command, intentPath, ...args] = process.argv;
if (command !== 'check' || !intentPath) usage();

let policyPath = null;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--policy') policyPath = args[++i];
  else usage();
}
if (!policyPath) usage();

const intent = JSON.parse(readFileSync(intentPath, 'utf8'));
const policy = JSON.parse(readFileSync(policyPath, 'utf8'));
const decision = evaluateIntent(intent, policy);
console.log(JSON.stringify(decision, null, 2));
process.exit(decision.allowed ? 0 : 1);
