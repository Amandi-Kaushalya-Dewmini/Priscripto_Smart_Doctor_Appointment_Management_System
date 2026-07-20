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

const url = `${env.VITE_SUPABASE_URL}/rest/v1/`;
const apikey = env.VITE_SUPABASE_ANON_KEY;

async function fetchSchema() {
  try {
    const res = await fetch(url, {
      headers: {
        'apikey': apikey,
        'Authorization': `Bearer ${apikey}`
      }
    });
    const schema = await res.json();
    fs.writeFileSync('scratch/schema.json', JSON.stringify(schema, null, 2));
    console.log('OpenAPI schema fetched successfully and written to scratch/schema.json');
    
    // Print summary of paths (endpoints & RPCs)
    const paths = Object.keys(schema.paths || {});
    console.log('Available endpoints:', paths.filter(p => !p.startsWith('/rpc/')));
    console.log('Available RPCs:', paths.filter(p => p.startsWith('/rpc/')));
  } catch (err) {
    console.error('Error fetching schema:', err);
  }
}

fetchSchema();
