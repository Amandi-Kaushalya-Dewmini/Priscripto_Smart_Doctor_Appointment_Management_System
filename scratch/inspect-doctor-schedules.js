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

async function inspectColumns() {
  // Let's insert a test row or look at the table metadata if possible
  // By querying all rows in doctor_schedules and inspecting their keys
  const { data, error } = await supabase
    .from('doctor_schedules')
    .select('*');

  if (error) {
    console.error('Error fetching:', error);
    return;
  }
  
  if (data && data.length > 0) {
    console.log('Sample row keys:', Object.keys(data[0]));
    console.log('Sample row data:', data[0]);
  } else {
    console.log('No rows in doctor_schedules');
  }
}

inspectColumns();
