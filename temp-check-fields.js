import { supabase } from './src/lib/supabase.js';
(async () => {
  try {
    const r = await supabase.from('doctors').select('id, full_name, specialization, available, profile_image').limit(1);
    console.log(JSON.stringify(r, null, 2));
  } catch (e) {
    console.error('ERR', e);
  }
})();
