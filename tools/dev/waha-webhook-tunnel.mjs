#!/usr/bin/env node
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Load simple KEY=VALUE entries from root .env without overriding existing process.env
function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    if (process.env[key] !== undefined) continue;
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadDotEnv();

const host = (process.env.WAHA_WEBHOOK_TUNNEL_HOST || 'ubuntu@padua').trim();
const bindHost = (process.env.WAHA_WEBHOOK_TUNNEL_BIND || '172.17.0.1').trim();
const remotePort = (process.env.WAHA_WEBHOOK_TUNNEL_REMOTE_PORT || '14000').trim();
const localPort = (process.env.WAHA_WEBHOOK_TUNNEL_LOCAL_PORT || process.env.API_PORT || '4000').trim();
const enabled = (process.env.WAHA_WEBHOOK_TUNNEL_ENABLED || 'true').trim().toLowerCase() !== 'false';

const args = new Set(process.argv.slice(2));
const isEnsure = args.has('--ensure');
const isStop = args.has('--stop');

const forwardSpec = bindHost
  ? `${bindHost}:${remotePort}:127.0.0.1:${localPort}`
  : `${remotePort}:127.0.0.1:${localPort}`;
const escapedHost = host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matchRegex = new RegExp(
  `\\bssh\\b.*-R\\s+(?:[^\\s:]+:)?${remotePort}:(?:127\\.0\\.0\\.1:|localhost:)?${localPort}\\b.*${escapedHost}`,
);

function findRunningPids() {
  try {
    const out = execFileSync('ps', ['-eo', 'pid=,args='], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const pids = [];
    for (const line of out.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const spaceIdx = trimmed.search(/\s/);
      if (spaceIdx <= 0) continue;
      const pid = Number(trimmed.slice(0, spaceIdx));
      const cmd = trimmed.slice(spaceIdx + 1);
      if (Number.isInteger(pid) && pid > 0 && pid !== process.pid && matchRegex.test(cmd)) {
        pids.push(pid);
      }
    }
    return pids;
  } catch {
    return [];
  }
}

if (isStop) {
  const pids = findRunningPids();
  if (pids.length === 0) {
    console.log(`[waha-tunnel] No active tunnel found (${forwardSpec} via ${host}).`);
    process.exit(0);
  }
  for (const pid of pids) {
    try {
      process.kill(pid, 'SIGTERM');
      console.log(`[waha-tunnel] Stopped tunnel PID ${pid} (${forwardSpec} via ${host}).`);
    } catch (err) {
      console.warn(`[waha-tunnel] Failed to stop PID ${pid}: ${err.message}`);
    }
  }
  process.exit(0);
}

if (!enabled && isEnsure) {
  console.log('[waha-tunnel] Disabled via WAHA_WEBHOOK_TUNNEL_ENABLED=false.');
  process.exit(0);
}

const existingPids = findRunningPids();
if (existingPids.length > 0) {
  console.log(
    `[waha-tunnel] Already running (PID ${existingPids.join(', ')}) — remote ${remotePort} -> local ${localPort} via ${host}.`,
  );
  process.exit(0);
}

const sshArgs = [
  '-N',
  '-o',
  'ExitOnForwardFailure=yes',
  '-o',
  'ServerAliveInterval=30',
  '-o',
  'ServerAliveCountMax=3',
  '-R',
  forwardSpec,
  host,
];

if (isEnsure) {
  let exitedEarly = false;
  let exitCode = 0;

  const child = spawn('ssh', sshArgs, {
    detached: true,
    stdio: 'ignore',
  });

  child.on('error', (err) => {
    exitedEarly = true;
    console.warn(`[waha-tunnel] Could not start SSH tunnel: ${err.message}. Continuing pnpm dev.`);
    process.exit(0);
  });

  child.on('exit', (code) => {
    exitedEarly = true;
    exitCode = code ?? 1;
  });

  setTimeout(() => {
    if (exitedEarly) {
      console.warn(
        `[waha-tunnel] SSH tunnel exited early (code ${exitCode}). Check connectivity to ${host} or run "pnpm waha:tunnel" manually. Continuing pnpm dev.`,
      );
      process.exit(0);
    }
    child.unref();
    console.log(
      `[waha-tunnel] Started background tunnel (PID ${child.pid}) — remote ${remotePort} -> local ${localPort} via ${host}.`,
    );
    process.exit(0);
  }, 1200);
} else {
  console.log(`[waha-tunnel] Connecting: ssh -N -R ${forwardSpec} ${host} (Ctrl+C to stop)...`);
  const child = spawn('ssh', sshArgs, { stdio: 'inherit' });
  child.on('error', (err) => {
    console.error(`[waha-tunnel] Failed to start ssh: ${err.message}`);
    process.exit(1);
  });
  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}
