import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...val] = line.split('=');
  if (key && val.length) {
    env[key.trim()] = val.join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function testColumn() {
  const { data, error } = await supabase
    .from('doctor_schedules')
    .select('available_date')
    .limit(1);

  if (error) {
    console.log('Error selecting available_date:', error.message, error.code);
  } else {
    console.log('Success! available_date column exists. Data:', data);
  }
}

testColumn();
