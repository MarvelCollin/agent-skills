#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const STATES = ['confirmed', 'needs_validation', 'rejected'];
const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const STATUSES = ['open', 'fixed', 'verified', 'not_ready'];
const METHODS = ['http', 'test', 'tool', 'measure', 'source'];
const RESULTS = ['pass', 'not_verified'];
const UNIT_STATUSES = ['planned', 'covered', 'candidate', 'blocked', 'deferred'];
const STAGES = ['hunt', 'verified', 'final'];

const usage = () => {
  console.error('usage: node evidence.mjs init <folder> | check <folder> [--stage hunt|verified|final]');
  process.exit(2);
};

const [command, folderArg, ...rest] = process.argv.slice(2);
if (!command || !folderArg) usage();
const folder = resolve(folderArg);

const stageIndex = rest.indexOf('--stage');
const stage = stageIndex === -1 ? 'final' : rest[stageIndex + 1];
if (!STAGES.includes(stage)) usage();

const initFolder = () => {
  for (const dir of ['baseline', 'evidence', 'rounds']) mkdirSync(join(folder, dir), { recursive: true });
  const files = {
    'scope.md': '# Scope\n\n- Target:\n- Commit:\n- Local URL:\n- Database and backup:\n- Accounts: anonymous, user A, user B, admin\n- Areas:\n- Out of scope:\n',
    'map.md': '# Map\n\n## Routes\n\n| Method | Path | Auth | Role | Handler |\n|---|---|---|---|---|\n\n## Jobs\n\n## Outbound calls\n\n## Hot paths\n',
    'ledger.json': '[]\n',
    'findings.json': '[]\n',
    'passes.json': '[]\n',
    'notes.md': '# Dropped leads\n',
    'progress.md': '# Progress\n',
    'baseline/not-run.txt': '',
  };
  for (const [name, body] of Object.entries(files)) {
    const path = join(folder, name);
    if (!existsSync(path)) writeFileSync(path, body);
  }
  console.log(`initialised ${folder}`);
};

const errors = [];
const notes = [];
const fail = (message) => errors.push(message);

const readJson = (name) => {
  const path = join(folder, name);
  if (!existsSync(path)) { fail(`${name} is missing`); return []; }
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(data)) { fail(`${name} must be a JSON list`); return []; }
    return data;
  } catch (error) {
    fail(`${name} is not valid JSON: ${error.message}`);
    return [];
  }
};

const fileHas = (path, text) => existsSync(path) && readFileSync(path, 'utf8').includes(text);
const nonEmptyDir = (path) => existsSync(path) && statSync(path).isDirectory() && readdirSync(path).length > 0;
const hasRepro = (dir) => existsSync(dir) && readdirSync(dir).some((name) => /^repro\.(sh|ps1|mjs|js|py|ts)$/.test(name));

const checkUnique = (records, name) => {
  const seen = new Set();
  for (const record of records) {
    if (!record.id) continue;
    if (seen.has(record.id)) fail(`${name}: duplicate id ${record.id}`);
    seen.add(record.id);
  }
};

const checkFinding = (finding) => {
  const id = finding.id || '(no id)';
  for (const key of ['id', 'state', 'title', 'evidence']) if (!finding[key]) fail(`${id}: missing ${key}`);
  if (!Array.isArray(finding.check) || !finding.check.length) fail(`${id}: check must list at least one check id`);
  if (!STATES.includes(finding.state)) { fail(`${id}: state must be one of ${STATES.join(', ')}`); return; }
  if (finding.state === 'needs_validation' && !finding.missing) fail(`${id}: needs_validation must say what is missing`);
  if (finding.state === 'rejected' && !finding.reason) fail(`${id}: rejected must give the deciding reason`);
  if (finding.state !== 'confirmed') return;

  const dir = join(folder, finding.evidence || '');
  if (!SEVERITIES.includes(finding.severity)) fail(`${id}: confirmed needs severity ${SEVERITIES.join(', ')}`);
  if (!Array.isArray(finding.trace) || !finding.trace.length) fail(`${id}: confirmed needs a trace`);
  if (!finding.impact) fail(`${id}: confirmed needs impact`);
  if (!existsSync(dir)) { fail(`${id}: evidence folder ${finding.evidence} does not exist`); return; }
  if (!hasRepro(dir)) fail(`${id}: no repro script in ${finding.evidence}`);
  for (const run of ['run-1.txt', 'run-2.txt']) {
    if (!existsSync(join(dir, run))) fail(`${id}: ${run} missing`);
    else if (!fileHas(join(dir, run), 'REACHED')) fail(`${id}: ${run} has no REACHED marker, so it proves nothing`);
  }
  if (stage !== 'hunt' && !existsSync(join(dir, 'verify.txt'))) fail(`${id}: no fresh verifier verdict (verify.txt)`);

  const status = finding.status || 'open';
  if (!STATUSES.includes(status)) fail(`${id}: status must be one of ${STATUSES.join(', ')}`);
  if (status === 'fixed' || status === 'verified') {
    for (const file of ['test-red.txt', 'test-green.txt', 'test-revert.txt', 'repro-after.txt']) {
      if (!existsSync(join(dir, file))) fail(`${id}: ${status} but ${file} is missing`);
    }
    if (existsSync(join(dir, 'repro-after.txt')) && !fileHas(join(dir, 'repro-after.txt'), 'REACHED')) fail(`${id}: repro-after.txt has no REACHED marker`);
  }
  if (stage === 'final' && ['critical', 'high', 'medium'].includes(finding.severity) && !['verified', 'not_ready'].includes(status)) {
    fail(`${id}: ${finding.severity} finding is ${status}, the done bar needs it verified or not_ready`);
  }
};

const checkPass = (pass) => {
  const id = pass.id || '(no id)';
  for (const key of ['id', 'check', 'scope', 'method', 'evidence', 'result']) if (!pass[key]) fail(`${id}: missing ${key}`);
  if (pass.method && !METHODS.includes(pass.method)) fail(`${id}: method must be one of ${METHODS.join(', ')}`);
  if (pass.result && !RESULTS.includes(pass.result)) fail(`${id}: result must be one of ${RESULTS.join(', ')}`);
  if (pass.result === 'not_verified' && !pass.blocker) fail(`${id}: not_verified must name the blocker`);
  const proof = pass.evidence ? join(folder, pass.evidence) : '';
  const proven = proof && existsSync(proof) && (statSync(proof).isFile() ? statSync(proof).size > 0 : nonEmptyDir(proof));
  if (pass.result === 'pass' && pass.evidence && !proven) {
    fail(`${id}: pass without proof, ${pass.evidence} does not exist or is empty`);
  }
  if (pass.method === 'source') notes.push(`${id}: source checked only`);
};

const checkLedger = (units) => {
  for (const unit of units) {
    const id = unit.id || '(no id)';
    if (!unit.id || !unit.area) fail(`ledger ${id}: needs id and area`);
    if (!UNIT_STATUSES.includes(unit.status)) fail(`ledger ${id}: status must be one of ${UNIT_STATUSES.join(', ')}`);
    if ((unit.status === 'blocked' || unit.status === 'deferred') && !unit.reason) fail(`ledger ${id}: ${unit.status} needs a reason`);
    if (stage !== 'hunt' && unit.status === 'planned') fail(`ledger ${id}: still planned`);
  }
};

const checkFolder = () => {
  if (!existsSync(folder)) { console.error(`ERROR: ${folder} does not exist`); process.exit(1); }
  for (const name of ['scope.md', 'map.md']) if (!existsSync(join(folder, name))) fail(`${name} is missing`);
  const findings = readJson('findings.json');
  const passes = readJson('passes.json');
  const ledger = readJson('ledger.json');
  checkUnique(findings, 'findings.json');
  checkUnique(passes, 'passes.json');
  checkUnique(ledger, 'ledger.json');
  findings.forEach(checkFinding);
  passes.forEach(checkPass);
  checkLedger(ledger);

  const confirmed = findings.filter((f) => f.state === 'confirmed');
  const bySeverity = SEVERITIES.map((s) => `${s} ${confirmed.filter((f) => f.severity === s).length}`).join(', ');
  console.log(`stage: ${stage}`);
  console.log(`findings: ${findings.length} (confirmed ${confirmed.length}: ${bySeverity}, needs_validation ${findings.filter((f) => f.state === 'needs_validation').length}, rejected ${findings.filter((f) => f.state === 'rejected').length})`);
  console.log(`passes: ${passes.length} (not_verified ${passes.filter((p) => p.result === 'not_verified').length})`);
  console.log(`ledger units: ${ledger.length}`);
  for (const note of notes) console.log(`NOTE: ${note}`);
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(errors.length ? `RESULT: ${errors.length} problem(s), the records are not proven` : 'RESULT: every record has its proof');
  process.exit(errors.length ? 1 : 0);
};

if (command === 'init') initFolder();
else if (command === 'check') checkFolder();
else usage();
