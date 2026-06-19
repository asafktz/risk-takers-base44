import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const sourceFiles = [
  {
    path: "/Users/ak/Downloads/All Past Event Attendees - Risk Takers - All Attendees.csv",
    defaultEvent: "Risk Takers all past LinkedIn events",
    sourceType: "linkedin_all_past",
  },
  {
    path: "/Users/ak/Downloads/Caroline Wong Event Attendees - LinkedIn Export - Attendees.csv",
    defaultEvent: "Caroline Wong LinkedIn event",
    sourceType: "linkedin_event",
  },
  {
    path: "/Users/ak/Downloads/MASTER_What changes when Anthropic enters the cyber game_ with Rinki Sethi_2025-11-26_2026-02-24 - _What changes when Anthropic enters the cyber game_ with Rinki Sethi_2025-11-26_2026-02-24.csv",
    defaultEvent: "What changes when Anthropic enters the cyber game with Rinki Sethi",
    sourceType: "demio",
  },
  {
    path: "/Users/ak/Downloads/Vendict Webinar_Ravit Dotan 21 - Vendict Webinar_Ravit Dotan 21.csv",
    defaultEvent: "Vendict Webinar with Ravit Dotan",
    sourceType: "linkedin_scrape",
  },
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (char === '"' && next === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [headerRow = [], ...dataRows] = rows.filter((candidate) => candidate.some((cell) => String(cell).trim()));
  const headers = headerRow.map((header) => header.replace(/^\uFEFF/, "").trim());
  return dataRows.map((cells) => Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()])));
}

function csvEscape(value) {
  const raw = value == null ? "" : Array.isArray(value) ? value.join(" | ") : String(value);
  return /[",\n\r]/.test(raw) ? `"${raw.replaceAll('"', '""')}"` : raw;
}

function toCsv(rows, headers) {
  return [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")),
  ].join("\n") + "\n";
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function lower(value) {
  return clean(value).toLowerCase();
}

function normalizeLinkedin(value) {
  const cleaned = clean(value)
    .replace(/^http:\/\//i, "https://")
    .replace(/^https:\/\/www\./i, "https://")
    .replace(/\/$/, "");
  return cleaned;
}

function validEmail(value) {
  const email = lower(value);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function fullName(row) {
  const direct = clean(row["Full Name"]);
  if (direct) return direct;
  return clean([row["First Name"] || row["First name"], row["Last Name"] || row["Last name"]].filter(Boolean).join(" "));
}

function inferCompanyFromTitle(title) {
  const cleaned = clean(title);
  const atMatch = cleaned.match(/\b(?:@|at)\s+([^|,;]+)/i);
  if (atMatch) return clean(atMatch[1]);
  return "";
}

function segmentFor({ title, category }) {
  const text = lower(`${title} ${category}`);
  if (/\b(ciso|cio|cto|cso|chief|ceo|coo|cfo|cmo|founder|co-founder|cofounder|president|vp|vice president|executive)\b/.test(text)) {
    return "Executive / C-suite / Founder";
  }
  if (/\b(security|cyber|soc|appsec|devsecops|infosec|threat|risk manager|security engineer|security architect)\b/.test(text)) {
    return "Security leadership / practitioner";
  }
  if (/\b(governance|grc|compliance|privacy|legal|policy|regulatory|trust|risk)\b/.test(text)) {
    return "Governance / risk / compliance";
  }
  if (/\b(ai|machine learning|ml|data|engineer|developer|architect|product|researcher|technical)\b/.test(text)) {
    return "AI / data / technical builder";
  }
  if (/\b(marketing|growth|gtm|sales|revenue|demand|brand|content|community|partnership)\b/.test(text)) {
    return "Marketing / GTM / revenue";
  }
  if (/\b(advisor|consultant|investor|vc|venture|analyst|mentor)\b/.test(text)) {
    return "Advisor / consultant / investor";
  }
  return "Other / unknown";
}

function canonicalize(row, source) {
  const name = fullName(row);
  const email = validEmail(row["Email address"] || row.Email);
  const linkedinUrl = normalizeLinkedin(row["Profile URL"] || row["Linkedin url"] || row["LinkedIn URL"]);
  const title = clean(row["Job Title"] || row["Job title"] || row.Title);
  const explicitCompany = clean(row["Company name"] || row.Company);
  const company = explicitCompany || inferCompanyFromTitle(title);
  const event = clean(row["Source Event"]) || source.defaultEvent;
  const consentRaw = clean(row["The event organizer may use the above information to send communications about their offerings."]);
  const marketingConsent = consentRaw ? /^true$/i.test(consentRaw) : "";

  const normalized = {
    full_name: name,
    first_name: clean(row["First Name"] || row["First name"]),
    last_name: clean(row["Last Name"] || row["Last name"]),
    email,
    linkedin_url: linkedinUrl,
    job_title: title,
    company,
    company_inferred: explicitCompany ? "false" : company ? "true" : "false",
    location: clean(row.Location || row["Country/Region"]),
    country: clean(row.Country || row["Country/Region"]),
    category: clean(row.Category),
    connection_degree: clean(row.Connection || row["Connection Degree"]),
    company_funding: clean(row["Company Funding"]),
    marketing_consent: marketingConsent,
    join_link: clean(row["Join Link"]),
    lead_id: clean(row.lead_id),
    source_events: [event].filter(Boolean),
    source_files: [path.basename(source.path)],
    source_types: [source.sourceType],
    raw_record_count: 1,
  };
  normalized.audience_segment = segmentFor({ title: normalized.job_title, category: normalized.category });
  return normalized;
}

function attendeeKey(record) {
  if (record.email) return `email:${record.email}`;
  if (record.linkedin_url) return `linkedin:${lower(record.linkedin_url)}`;
  return `name:${lower(record.full_name)}|company:${lower(record.company)}|title:${lower(record.job_title)}`;
}

function mergeValues(left, right) {
  return clean(left) || clean(right);
}

function mergeRecords(existing, incoming) {
  const merged = { ...existing };
  for (const field of [
    "full_name",
    "first_name",
    "last_name",
    "email",
    "linkedin_url",
    "job_title",
    "company",
    "company_inferred",
    "location",
    "country",
    "category",
    "connection_degree",
    "company_funding",
    "join_link",
    "lead_id",
    "audience_segment",
  ]) {
    merged[field] = mergeValues(merged[field], incoming[field]);
  }
  if (merged.marketing_consent !== true) {
    merged.marketing_consent = incoming.marketing_consent === true ? true : merged.marketing_consent;
  }
  for (const field of ["source_events", "source_files", "source_types"]) {
    merged[field] = [...new Set([...(merged[field] || []), ...(incoming[field] || [])].filter(Boolean))];
  }
  merged.raw_record_count = Number(merged.raw_record_count || 0) + Number(incoming.raw_record_count || 1);
  return merged;
}

function importHash(key) {
  return `rt_${crypto.createHash("sha256").update(key).digest("hex").slice(0, 24)}`;
}

function sortObjectCounts(records, field, limit = 20) {
  const counts = new Map();
  for (const record of records) {
    const key = clean(record[field]) || "Unknown";
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

async function main() {
  const byKey = new Map();
  const sourceStats = [];

  for (const source of sourceFiles) {
    const text = await fs.readFile(source.path, "utf8");
    const rows = parseCsv(text);
    let usable = 0;
    for (const row of rows) {
      const record = canonicalize(row, source);
      if (!record.full_name && !record.email && !record.linkedin_url) continue;
      usable += 1;
      const key = attendeeKey(record);
      byKey.set(key, byKey.has(key) ? mergeRecords(byKey.get(key), record) : record);
    }
    sourceStats.push({ file: path.basename(source.path), rows: rows.length, usable });
  }

  const records = [...byKey.entries()].map(([key, record]) => ({
    attendee_key: key,
    import_hash: importHash(key),
    ...record,
  })).sort((a, b) => a.full_name.localeCompare(b.full_name));

  const outputDir = path.join(repoRoot, "data", "attendees");
  await fs.mkdir(outputDir, { recursive: true });

  const headers = [
    "attendee_key",
    "import_hash",
    "full_name",
    "first_name",
    "last_name",
    "email",
    "linkedin_url",
    "job_title",
    "company",
    "company_inferred",
    "location",
    "country",
    "category",
    "audience_segment",
    "connection_degree",
    "company_funding",
    "marketing_consent",
    "join_link",
    "lead_id",
    "source_events",
    "source_files",
    "source_types",
    "raw_record_count",
  ];

  await fs.writeFile(path.join(outputDir, "master-attendees.csv"), toCsv(records, headers), "utf8");
  await fs.writeFile(path.join(outputDir, "master-attendees.json"), JSON.stringify(records, null, 2) + "\n", "utf8");

  const summary = {
    generated_at: new Date().toISOString(),
    source_files: sourceStats,
    source_rows: sourceStats.reduce((sum, stat) => sum + stat.rows, 0),
    usable_source_rows: sourceStats.reduce((sum, stat) => sum + stat.usable, 0),
    unique_attendees: records.length,
    attendees_with_email: records.filter((record) => record.email).length,
    attendees_with_linkedin: records.filter((record) => record.linkedin_url).length,
    attendees_with_company: records.filter((record) => record.company).length,
    attendees_with_title: records.filter((record) => record.job_title).length,
    audience_segments: sortObjectCounts(records, "audience_segment", 20),
    top_companies: sortObjectCounts(records.filter((record) => record.company), "company", 25),
    top_titles_sample: sortObjectCounts(records.filter((record) => record.job_title), "job_title", 25),
  };
  await fs.writeFile(path.join(outputDir, "audience-summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
