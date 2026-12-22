#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const STATUSES = ['todo', 'pass', 'fail', 'stuck', 'user', 'production'];
const METHODS = ['browser', 'request', 'command', 'test', 'device', 'read'];
const REASONS = ['hardware', 'identity', 'money', 'taste'];

const usage = () => {
  console.error('usage: node ledger.mjs init <folder> | check <folder> [--final]');
  process.exit(2);
};

const [command, folderArg, ...flags] = process.argv.slice(2);
if (!['init', 'check'].includes(command) || !folderArg) usage();
if (flags.some((flag) => flag !== '--final')) usage();
const folder = resolve(folderArg);
const final = flags.includes('--final');

const errors = [];
const fail = (message) => errors.push(message);
const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
const isFilledFile = (path) => existsSync(path) && statSync(path).isFile() && statSync(path).size > 0;

const initFolder = () => {
  mkdirSync(join(folder, 'proof'), { recursive: true });
  const files = {
    'request.md': '',
    'ledger.json': `${JSON.stringify({ round: 1, items: [], fixes: [], auditors: [] }, null, 2)}\n`,
  };
  for (const [name, body] of Object.entries(files)) {
    if (!existsSync(join(folder, name))) writeFileSync(join(folder, name), body);
  }
  console.log(`created ${folder}`);
};

const readLedger = () => {
  try {
    return JSON.parse(readFileSync(join(folder, 'ledger.json'), 'utf8'));
  } catch (error) {
    console.error(`ERROR: ledger.json cannot be read: ${error.message}`);
    process.exit(1);
  }
};

const needText = (item, keys) => {
  for (const key of keys) if (!item[key]) fail(`${item.id}: ${item.status} needs ${key}`);
};

const needEntries = (item, key, count) => {
  if (list(item[key]).length < count) fail(`${item.id}: ${item.status} needs ${count} or more entries in ${key}`);
};

const needProof = (item) => {
  needEntries(item, 'proof', 1);
  for (const path of list(item.proof)) {
    if (!isFilledFile(join(folder, path))) fail(`${item.id}: proof ${path} is missing or empty`);
  }
};

const checkTested = (item) => {
  needText(item, ['saw']);
  if (!METHODS.includes(item.how)) fail(`${item.id}: how must be one of ${METHODS.join(', ')}`);
  if (!Number.isInteger(item.round)) fail(`${item.id}: ${item.status} needs the round it was tested in`);
  needProof(item);
};

const statusChecks = {
  todo: () => {},
  pass: checkTested,
  fail: checkTested,
  stuck: (item) => {
    needText(item, ['saw']);
    needProof(item);
    needEntries(item, 'attempts', 3);
  },
  user: (item) => {
    if (!REASONS.includes(item.reason)) fail(`${item.id}: reason must be one of ${REASONS.join(', ')}`);
    needEntries(item, 'tried', 2);
    needEntries(item, 'steps', 1);
  },
  production: (item) => {
    needEntries(item, 'steps', 1);
    if (typeof item.writes !== 'boolean') fail(`${item.id}: production needs writes true or false`);
  },
};

const checkItem = (item) => {
  for (const key of ['ask', 'flow', 'expect']) if (!item[key]) fail(`${item.id}: missing ${key}`);
  if (!STATUSES.includes(item.status)) fail(`${item.id}: status must be one of ${STATUSES.join(', ')}`);
  else statusChecks[item.status](item);
};

const checkIds = (items) => {
  const seen = new Set();
  for (const item of items) {
    if (!item.id) fail('an item has no id');
    else if (seen.has(item.id)) fail(`${item.id}: id used twice`);
    seen.add(item.id);
  }
  return seen;
};

const checkFix = (fix, items, ids) => {
  const name = `fix "${fix.what || '(no text)'}"`;
  if (!fix.what) fail(`${name}: missing what`);
  if (!Number.isInteger(fix.round)) fail(`${name}: missing round`);
  if (!list(fix.affects).length) fail(`${name}: affects must list at least one item`);
  for (const id of list(fix.affects)) {
    if (!ids.has(id)) fail(`${name}: unknown item ${id}`);
    const item = items.find((candidate) => candidate.id === id);
    if (item?.status === 'pass' && !(item.round > fix.round)) fail(`${id}: not retested after ${name}`);
  }
};

const checkAuditor = (auditor) => {
  const name = auditor.report || 'an auditor';
  if (!Number.isInteger(auditor.reported) || !Number.isInteger(auditor.findings)) fail(`${name}: needs reported and findings as numbers`);
  else if (auditor.reported !== auditor.findings + list(auditor.rejected).length) fail(`${name}: every reported finding must be counted in findings or explained in rejected`);
};

const checkFinal = (items, fixes, auditors) => {
  for (const item of items) if (['todo', 'fail'].includes(item.status)) fail(`${item.id}: still ${item.status}`);
  const last = auditors.at(-1);
  if (!last) { fail('no fresh auditor has run'); return; }
  if (!last.report || !isFilledFile(join(folder, last.report))) fail('the last auditor has no report');
  if (last.findings !== 0) fail(`the last auditor left ${last.findings} finding(s)`);
  if (fixes.some((fix) => !(last.round > fix.round))) fail('a fix came after the last auditor');
};

const checkFolder = () => {
  const ledger = readLedger();
  const [items, fixes, auditors] = [list(ledger.items), list(ledger.fixes), list(ledger.auditors)];
  if (!isFilledFile(join(folder, 'request.md'))) fail('request.md is missing or empty');
  if (!items.length) fail('the ledger has no items');
  const ids = checkIds(items);
  items.forEach(checkItem);
  fixes.forEach((fix) => checkFix(fix, items, ids));
  auditors.forEach(checkAuditor);
  if (final) checkFinal(items, fixes, auditors);

  console.log(STATUSES.map((status) => `${status} ${items.filter((item) => item.status === status).length}`).join(', '));
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(errors.length ? `RESULT: ${errors.length} problem(s)` : 'RESULT: every result has its proof');
  process.exit(errors.length ? 1 : 0);
};

if (command === 'init') initFolder();
else checkFolder();
