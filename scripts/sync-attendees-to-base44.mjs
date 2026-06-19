import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@base44/sdk";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inputPath = path.join(repoRoot, "data", "attendees", "master-attendees.json");
const appId = process.env.VITE_BASE44_APP_ID || "695b5a111214c1e0b6066ef6";
const serverUrl = process.env.BASE44_SERVER_URL || "https://base44.app";
const args = new Map(process.argv.slice(2).map((arg) => {
  const [key, value] = arg.split("=");
  return [key.replace(/^--/, ""), value ?? true];
}));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function asArray(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function conciseDescription(record) {
  const parts = [
    record.job_title ? `Title: ${record.job_title}` : "",
    record.company ? `Company: ${record.company}${record.company_inferred === "true" ? " (inferred)" : ""}` : "",
    record.category ? `Source category: ${record.category}` : "",
    record.audience_segment ? `Audience segment: ${record.audience_segment}` : "",
    record.source_events?.length ? `Events: ${record.source_events.join(" | ")}` : "",
    record.source_files?.length ? `Sources: ${record.source_files.join(" | ")}` : "",
  ].filter(Boolean);
  return parts.join("\n").slice(0, 1000);
}

function toAttendeePayload(record) {
  const fallbackEmail = record.email || `${record.import_hash}@no-email.risktakers.local`;
  return {
    full_name: record.full_name || "Unknown attendee",
    email: fallbackEmail,
    linkedin_url: record.linkedin_url || null,
    job_title: record.job_title || null,
    company: record.company || null,
    location: record.location || null,
    country: record.country || null,
    category: record.category || null,
    connection_degree: record.connection_degree || null,
    source_events: asArray(record.source_events),
    source_files: asArray(record.source_files),
    marketing_consent: record.marketing_consent === true,
    audience_segment: record.audience_segment || null,
    episode_ids: [],
    hash: record.import_hash,
    join_link: record.join_link || null,
    subscription_type: "episode",
    description: conciseDescription(record),
  };
}

async function main() {
  const allRecords = JSON.parse(await fs.readFile(inputPath, "utf8"));
  const offset = Number.parseInt(args.get("offset") || "0", 10);
  const limit = args.has("limit") ? Number.parseInt(args.get("limit"), 10) : allRecords.length;
  const batchSize = Number.parseInt(args.get("batch-size") || "25", 10);
  const delayMs = Number.parseInt(args.get("delay-ms") || "1500", 10);
  const records = allRecords.slice(offset, offset + limit);
  const base44 = createClient({ appId, serverUrl, requiresAuth: false });
  const results = [];

  for (let start = 0; start < records.length; start += batchSize) {
    const batch = records.slice(start, start + batchSize);
    const payloads = batch.map(toAttendeePayload);
    let created = null;
    let lastError = null;

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        created = await base44.entities.Attendee.bulkCreate(payloads);
        break;
      } catch (error) {
        lastError = error;
        const message = error?.message || String(error);
        if (!/429|502|503|504|rate/i.test(message) || attempt === 3) break;
        await sleep(delayMs * attempt * 2);
      }
    }

    if (created) {
      const createdRows = Array.isArray(created) ? created : [];
      batch.forEach((record, index) => {
        results.push({ import_hash: record.import_hash, status: "created", id: createdRows[index]?.id || null });
      });
      console.log(`Created ${Math.min(start + batch.length, records.length)}/${records.length}`);
    } else {
      const errorMessage = lastError?.message || String(lastError);
      batch.forEach((record) => {
        results.push({ import_hash: record.import_hash, status: "error", error: errorMessage });
      });
      console.log(`Batch failed at ${start + 1}-${start + batch.length}: ${errorMessage}`);
    }

    await sleep(delayMs);
  }

  const outputPath = path.join(repoRoot, "data", "attendees", "base44-sync-results.json");
  await fs.writeFile(outputPath, JSON.stringify({
    synced_at: new Date().toISOString(),
    app_id: appId,
    source_total: allRecords.length,
    offset,
    limit,
    batch_size: batchSize,
    delay_ms: delayMs,
    attempted: records.length,
    created: results.filter((result) => result.status === "created").length,
    errors: results.filter((result) => result.status === "error").length,
    results,
  }, null, 2) + "\n", "utf8");
  console.log(JSON.stringify({ attempted: records.length, created: results.filter((result) => result.status === "created").length, errors: results.filter((result) => result.status === "error").length, outputPath }, null, 2));
  process.exit(results.some((result) => result.status === "error") ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
