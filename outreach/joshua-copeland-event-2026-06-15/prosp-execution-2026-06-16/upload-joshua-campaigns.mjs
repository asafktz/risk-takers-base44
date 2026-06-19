#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const BASE_URL = "https://prosp.ai/api/v1";
const ROOT = "/Users/ak/Documents/Risk Takers/outreach/joshua-copeland-event-2026-06-15";
const SPLITS = `${ROOT}/prosp-splits-by-sender`;
const OUT = `${ROOT}/prosp-execution-2026-06-16`;
const EVENT_URL = "https://www.linkedin.com/events/7449715942160371713";
const MESSAGE_TEMPLATE = (firstName) =>
  `Hey ${firstName}, saw you liked Joshua Copeland's post - we're actually interviewing him in the upcoming session so I thought I'd share an invite. We're going to talk about why using AI to cut headcount is playing small, what cyber teams should do with the time AI gives back, and how leaders can build real capability instead of just shrinking teams: ${EVENT_URL}`;

const CAMPAIGNS = {
  asaf: {
    sender: "Asaf",
    csv: `${SPLITS}/joshua-copeland-event-prosp-asaf-2026-06-15.csv`,
    campaign_id: "1ad5e0a6-f909-4152-a8ed-9cacd5f64fb6",
    campaign_name: "Joshua Copeland- Asaf",
    list_id: "812c1a47-6833-486a-b022-d7bda0849381",
    list_name: "Joshua Copeland - Asaf"
  },
  aviad: {
    sender: "Aviad",
    csv: `${SPLITS}/joshua-copeland-event-prosp-aviad-2026-06-15.csv`,
    campaign_id: "f75f5cb6-d34f-4d48-af2c-e1ec2e3c71c8",
    campaign_name: "Joshua Copeland - Aviad",
    list_id: "5c13d679-e3b5-45db-9d70-9773b03797cd",
    list_name: "Joshua Copeland - Aviad"
  },
  ariel: {
    sender: "Ariel",
    csv: `${SPLITS}/joshua-copeland-event-prosp-ariel-2026-06-15.csv`,
    campaign_id: "af4c262b-dfb0-4ab3-b4e6-73b045a668bd",
    campaign_name: "Joshua Copeland - Ariel",
    list_id: "45e64bf0-2ea8-4856-8bb5-6d5681d21767",
    list_name: "Joshua Copeland - Ariel"
  },
  ina: {
    sender: "Ina",
    csv: `${SPLITS}/joshua-copeland-event-prosp-ina-2026-06-15.csv`,
    campaign_id: "d2e675ff-91ad-416f-a163-7fc5db9c48ce",
    campaign_name: "Joshua Copeland- Inna",
    list_id: "679caf88-82ea-416c-9c0f-390c9514c4ef",
    list_name: "Joshua Copeland - Inna"
  }
};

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

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(value);
      value = "";
    } else if (char === "\n") {
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else if (char !== "\r") {
      value += char;
    }
  }
  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }
  const [headers, ...body] = rows;
  return body
    .filter((items) => items.some((item) => item !== ""))
    .map((items) => Object.fromEntries(headers.map((header, index) => [header, items[index] ?? ""])));
}

function csvEscape(value) {
  const stringValue = String(value ?? "");
  return /[",\n\r]/.test(stringValue) ? `"${stringValue.replaceAll('"', '""')}"` : stringValue;
}

function writeCsv(file, rows) {
  if (!rows.length) {
    writeFileSync(file, "");
    return;
  }
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvEscape(row[header])).join(","));
  }
  writeFileSync(file, `${lines.join("\n")}\n`);
}

function normalizeLinkedInUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function firstName(row) {
  const fromMessage = String(row.message || "").match(/^Hey\s+([^,]+),/i)?.[1]?.trim();
  if (fromMessage) return fromMessage;
  const cleaned = String(row.person || "")
    .replace(/^(Dr\.?|Mr\.?|Ms\.?|Mrs\.?)\s+/i, "")
    .trim();
  return cleaned.split(/\s+/)[0] || "there";
}

function rowsFor(config) {
  return parseCsv(readFileSync(config.csv, "utf8")).filter(
    (row) => normalizeLinkedInUrl(row.linkedin_url) && String(row.prosp_ready || "").toLowerCase().includes("yes")
  );
}

function payloadFor(row, config) {
  const first = firstName(row);
  return {
    linkedin_url: normalizeLinkedInUrl(row.linkedin_url),
    list_id: config.list_id,
    campaign_id: config.campaign_id,
    data: {
      message: MESSAGE_TEMPLATE(first),
      first_name: first,
      full_name: row.person || "",
      current_company: row.current_company || "",
      current_role: row.current_role || "",
      assigned_sender: config.sender,
      event_url: EVENT_URL,
      seniority_tier: row.seniority_tier || "",
      seniority_score: row.seniority_score || "",
      source_post_url: row.source_post_url || "",
      source_post_theme: row.source_post_theme || "",
      source_post_date: row.source_post_date || "",
      event_signal: row.event_signal || "",
      qualification_notes: row.qualification_notes || ""
    }
  };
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
  return { ok: response.ok, status: response.status, endpoint, body };
}

async function postWithRetry(endpoint, payload) {
  let result;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    result = await post(endpoint, payload);
    if (result.ok || ![429, 500, 502, 503, 504].includes(result.status)) return result;
    const waitMs = [15_000, 30_000, 60_000, 120_000][attempt];
    console.error(`Transient Prosp ${result.status} on ${endpoint}; retrying in ${waitMs / 1000}s`);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
  return result;
}

async function campaignLeads(config) {
  const result = await post("/campaigns/leads", { campaign_id: config.campaign_id });
  const data = Array.isArray(result.body?.data) ? result.body.data : [];
  return new Set(
    data
      .map((lead) => normalizeLinkedInUrl(lead.linkedinUrl || lead.linkedin_url || lead.profileUrl || lead.url))
      .filter(Boolean)
  );
}

function selectedCampaigns(senderArg) {
  if (!senderArg || senderArg === "all") return Object.entries(CAMPAIGNS);
  if (!CAMPAIGNS[senderArg]) throw new Error(`Unknown sender: ${senderArg}`);
  return [[senderArg, CAMPAIGNS[senderArg]]];
}

function appendResult(record) {
  appendFileSync(path.join(OUT, "upload-results.jsonl"), `${JSON.stringify(record)}\n`);
}

async function prepare() {
  mkdirSync(OUT, { recursive: true });
  const manifest = [];
  const revisedRows = [];
  for (const [key, config] of Object.entries(CAMPAIGNS)) {
    const rows = rowsFor(config);
    for (const row of rows) {
      const payload = payloadFor(row, config);
      manifest.push({
        sender_key: key,
        sender: config.sender,
        campaign_name: config.campaign_name,
        campaign_id: config.campaign_id,
        list_name: config.list_name,
        list_id: config.list_id,
        linkedin_url: payload.linkedin_url,
        person: row.person,
        message: payload.data.message
      });
      revisedRows.push({
        assigned_sender: config.sender,
        campaign_name: config.campaign_name,
        list_name: config.list_name,
        linkedin_url: payload.linkedin_url,
        person: row.person,
        current_role: row.current_role,
        current_company: row.current_company,
        message: payload.data.message,
        source_post_url: row.source_post_url,
        seniority_score: row.seniority_score
      });
    }
  }
  writeFileSync(path.join(OUT, "upload-manifest.jsonl"), manifest.map((row) => JSON.stringify(row)).join("\n") + "\n");
  writeCsv(path.join(OUT, "joshua-copeland-prosp-revised-message-upload.csv"), revisedRows);
  writeFileSync(
    path.join(OUT, "campaign-map.json"),
    JSON.stringify(
      Object.fromEntries(
        Object.entries(CAMPAIGNS).map(([key, config]) => [
          key,
          {
            sender: config.sender,
            csv: config.csv,
            campaign_id: config.campaign_id,
            campaign_name: config.campaign_name,
            list_id: config.list_id,
            list_name: config.list_name,
            rows: rowsFor(config).length
          }
        ])
      ),
      null,
      2
    )
  );
  console.log(JSON.stringify({ prepared: manifest.length, output_dir: OUT }, null, 2));
}

async function upload({ senderArg, limit, delayMs }) {
  mkdirSync(OUT, { recursive: true });
  const summary = {};
  for (const [key, config] of selectedCampaigns(senderArg)) {
    const existing = await campaignLeads(config);
    const rows = rowsFor(config);
    let seen = 0;
    summary[key] = { total: rows.length, skipped_existing: 0, success: 0, existing_added: 0, failed: 0 };
    for (const row of rows) {
      if (limit && seen >= limit) break;
      const payload = payloadFor(row, config);
      if (existing.has(payload.linkedin_url)) {
        summary[key].skipped_existing += 1;
        continue;
      }
      seen += 1;
      let result = await postWithRetry("/leads", payload);
      let finalStatus = "success";
      if (!result.ok && result.status === 403) {
        const retry = await postWithRetry("/leads/campaign", {
          linkedin_url: payload.linkedin_url,
          campaign_id: payload.campaign_id
        });
        if (retry.ok) {
          finalStatus = "existing_added";
          result = retry;
        }
      }
      if (result.ok && finalStatus === "success") {
        summary[key].success += 1;
        existing.add(payload.linkedin_url);
      } else if (result.ok && finalStatus === "existing_added") {
        summary[key].existing_added += 1;
        existing.add(payload.linkedin_url);
      } else {
        summary[key].failed += 1;
        finalStatus = "failed";
      }
      appendResult({
        at: new Date().toISOString(),
        sender_key: key,
        campaign_name: config.campaign_name,
        linkedin_url: payload.linkedin_url,
        person: row.person,
        status: finalStatus,
        http_status: result.status,
        response: result.body
      });
      const processed =
        summary[key].success + summary[key].existing_added + summary[key].failed + summary[key].skipped_existing;
      if (processed % 25 === 0 || processed === rows.length || (limit && seen >= limit)) {
        console.error(
          `${config.sender}: ${processed}/${rows.length} processed; success=${summary[key].success}; existing_added=${summary[key].existing_added}; skipped=${summary[key].skipped_existing}; failed=${summary[key].failed}`
        );
      }
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  writeFileSync(path.join(OUT, `upload-summary-${Date.now()}.json`), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

async function start(senderArg) {
  const results = {};
  for (const [key, config] of selectedCampaigns(senderArg)) {
    results[key] = await post("/campaigns/start", { campaign_id: config.campaign_id });
  }
  writeFileSync(path.join(OUT, `start-results-${Date.now()}.json`), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

async function verify(senderArg) {
  const results = {};
  for (const [key, config] of selectedCampaigns(senderArg)) {
    const [status, leads] = await Promise.all([
      post("/campaigns/status", { campaign_id: config.campaign_id }),
      post("/campaigns/leads", { campaign_id: config.campaign_id })
    ]);
    results[key] = {
      campaign_name: config.campaign_name,
      campaign_id: config.campaign_id,
      list_name: config.list_name,
      list_id: config.list_id,
      is_active: status.body?.data?.is_active ?? null,
      lead_count: Array.isArray(leads.body?.data) ? leads.body.data.length : 0,
      status_response: status.body?.message || "",
      leads_response: leads.body?.message || ""
    };
  }
  writeFileSync(path.join(OUT, `verify-results-${Date.now()}.json`), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

const command = process.argv[2] || "help";
const getArg = (name, fallback = "") => {
  const prefix = `--${name}=`;
  const value = process.argv.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : fallback;
};

try {
  if (command === "prepare") {
    await prepare();
  } else if (command === "upload") {
    await upload({
      senderArg: getArg("sender", "all"),
      limit: Number(getArg("limit", "0")),
      delayMs: Number(getArg("delay-ms", "750"))
    });
  } else if (command === "start") {
    await start(getArg("sender", "all"));
  } else if (command === "verify") {
    await verify(getArg("sender", "all"));
  } else if (command === "all") {
    await prepare();
    await upload({
      senderArg: getArg("sender", "all"),
      limit: Number(getArg("limit", "0")),
      delayMs: Number(getArg("delay-ms", "750"))
    });
    await start(getArg("sender", "all"));
    await verify(getArg("sender", "all"));
  } else {
    console.log("Usage: node upload-joshua-campaigns.mjs prepare|upload|start|verify|all [--sender=asaf|aviad|ariel|ina|all] [--limit=N] [--delay-ms=N]");
  }
} catch (error) {
  console.error(error.stack || error.message);
  process.exit(1);
}
