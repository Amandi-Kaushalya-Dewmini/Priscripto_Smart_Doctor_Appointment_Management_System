// supabase/functions/_shared/types.d.ts
// Type declarations for external URL imports used in Edge Functions
declare module "https://deno.land/std@0.168.0/http/server.ts" {
  export const serve: any;
}

declare module "https://esm.sh/@supabase/supabase-js@2" {
  export function createClient(url: string, key: string): any;
  export type SupabaseClient = any;
}
