import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env manually
const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...val] = line.split('=');
  if (key && val.length) {
    env[key.trim()] = val.join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkTable() {
  console.log('Testing connection with URL:', supabaseUrl);
  
  // Try querying doctor_schedules
  const { data, error } = await supabase
    .from('doctor_schedules')
    .select('*')
    .limit(1);

  if (error) {
    console.log('doctor_schedules table query error:', error.message, error.code);
  } else {
    console.log('doctor_schedules table exists! Data:', data);
  }

  // Let's also check default schedule table
  const { data: schedData, error: schedErr } = await supabase
    .from('schedule')
    .select('*')
    .limit(1);
    
  if (schedErr) {
    console.log('schedule table query error:', schedErr.message);
  } else {
    console.log('schedule table exists! Data:', schedData);
  }
}

checkTable();
