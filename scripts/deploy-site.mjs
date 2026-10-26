import fs from 'node:fs';
import { parseEnv } from 'node:util';
import { spawnSync } from 'node:child_process';

const local = ['.env', '.env.local'].reduce((values, path) => (
  fs.existsSync(path) ? { ...values, ...parseEnv(fs.readFileSync(path, 'utf8')) } : values
), {});
const keys = ['VITE_BASE44_APP_ID', 'VITE_BASE44_APP_BASE_URL'];
const args = ['deploy', '--prod', '--yes'];

// These two Vite settings are public browser configuration, never auth tokens.
for (const key of keys) {
  const value = process.env[key] || local[key];
  if (!value) throw new Error(`Missing public site configuration: ${key}`);
  args.push('--build-env', `${key}=${value}`);
}

if (!process.argv.includes('--execute')) {
  console.log(`Production deploy preflight passed. Public build settings: ${keys.join(', ')}. Add --execute to deploy.`);
} else {
  const result = spawnSync('vercel', args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
