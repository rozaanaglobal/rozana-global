import pkg from 'pg';
const { Pool } = pkg;
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf8');
envContent.split('\n').forEach(line => {
  const [key, ...vals] = line.split('=');
  if (key && vals.length) process.env[key.trim()] = vals.join('=').trim().replace(/^"|"$/g, '');
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Fetch live KWD→INR rate
let liveRate = 307.59; // fallback from Google
try {
  const res = await fetch('https://api.exchangerate-api.com/v4/latest/KWD');
  const data = await res.json();
  liveRate = data.rates?.INR || liveRate;
  console.log(`📡 Live rate fetched: 1 KWD = ${liveRate} INR`);
} catch {
  console.log(`⚠️  Could not fetch live rate, using ${liveRate}`);
}

// Upsert into DB
await pool.query(`
  INSERT INTO "CurrencyRate" (id, code, rate, "updatedAt")
  VALUES (gen_random_uuid(), 'KWD', $1, NOW())
  ON CONFLICT (code) DO UPDATE SET rate = $1, "updatedAt" = NOW()
`, [liveRate]);

console.log(`✅ CurrencyRate updated to 1 KWD = ${liveRate} INR`);
await pool.end();
