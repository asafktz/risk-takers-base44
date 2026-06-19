#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const BASE_URL = "https://prosp.ai/api/v1";
const OUT_DIR = "/Users/ak/Documents/Risk Takers/outreach/accepted-first-degree-wong-chiara-2026-06-17";
const QUEUE_PATH = `${OUT_DIR}/accepted-stage-check-queue.jsonl`;
const STATE_PATH = `${OUT_DIR}/accepted-stage-check-state.json`;
const RESULTS_PATH = `${OUT_DIR}/accepted-stage-check-results.jsonl`;
const ACCEPTED_PATH = `${OUT_DIR}/accepted-first-degree-leads.jsonl`;

function keyFromKeychain() {
  const result = spawnSync(
    "security",
    ["find-generic-password", "-s", "codex-prosp-api", "-a", "asaf", "-w"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );
  return result.status === 0 ? result.stdout.trim() : "";
}

function requireKey() {
  const key = process.env.PROSP_API_KEY || keyFromKeychain();
  if (!key) throw new Error("PROSP_API_KEY is missing.");
  return key;
}

function readJsonl(file) {
  return readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function readState() {
  if (!existsSync(STATE_PATH)) return { checked: {}, accepted: {} };
  return JSON.parse(readFileSync(STATE_PATH, "utf8"));
}

function writeState(state) {
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

function keyFor(row) {
  return `${row.campaign_id}|${row.linkedin_url}`;
}

function isAccepted(stage) {
  const text = JSON.stringify(stage || {}).toLowerCase();
  return text.includes("invite_accepted") || text.includes("accepted") || text.includes("1st") || text.includes("first-degree");
}

async function post(endpoint, payload) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: requireKey(), ...payload })
  });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { text };
  }
  return { ok: response.ok, status: response.status, body };
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const limit = Number(process.argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1] || "20");
  const delayMs = Number(process.argv.find((arg) => arg.startsWith("--delay-ms="))?.split("=")[1] || "15000");
  const queue = readJsonl(QUEUE_PATH);
  const state = readState();
  const batch = queue.filter((row) => !state.checked[keyFor(row)]).slice(0, limit);
  const summary = { limit, delayMs, checked_this_run: 0, accepted_this_run: 0, failed_this_run: 0, remaining_after_run: 0 };

  for (const row of batch) {
    const result = await post("/campaigns/lead-stage", {
      campaign_id: row.campaign_id,
      linkedinUrl: row.linkedin_url
    });
    const record = {
      checked_at: new Date().toISOString(),
      ...row,
      http_status: result.status,
      ok: result.ok,
      stage: result.body?.data || null,
      message: result.body?.message || result.body?.error?.message || ""
    };
    const accepted = result.ok && isAccepted(record.stage);
    state.checked[keyFor(row)] = { checked_at: record.checked_at, ok: result.ok, http_status: result.status, accepted };
    if (accepted) {
      state.accepted[keyFor(row)] = record;
      appendFileSync(ACCEPTED_PATH, `${JSON.stringify(record)}\n`);
      summary.accepted_this_run += 1;
    }
    if (!result.ok) summary.failed_this_run += 1;
    appendFileSync(RESULTS_PATH, `${JSON.stringify(record)}\n`);
    summary.checked_this_run += 1;
    writeState(state);
    if (result.status === 429 || result.status === 403) break;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  summary.remaining_after_run = queue.filter((row) => !state.checked[keyFor(row)]).length;
  writeState(state);
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
