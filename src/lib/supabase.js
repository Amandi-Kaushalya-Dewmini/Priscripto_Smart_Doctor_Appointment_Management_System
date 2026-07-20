import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validate environment variables
if (!supabaseUrl) {
  console.error('❌ Missing VITE_SUPABASE_URL in .env file')
  throw new Error('Missing VITE_SUPABASE_URL in .env file')
}

if (!supabaseAnonKey) {
  console.error('❌ Missing VITE_SUPABASE_ANON_KEY in .env file')
  throw new Error('Missing VITE_SUPABASE_ANON_KEY in .env file')
}

// Validate URL format
if (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co')) {
  console.error('❌ Invalid VITE_SUPABASE_URL format:', supabaseUrl)
  throw new Error('Invalid VITE_SUPABASE_URL format. Expected: https://your-project.supabase.co')
}

// Validate key format (JWT tokens have 3 parts separated by dots)
const keyParts = supabaseAnonKey.split('.')
if (keyParts.length !== 3) {
  console.error('❌ Invalid VITE_SUPABASE_ANON_KEY format. Key should be a JWT token with 3 parts separated by dots')
  throw new Error('Invalid VITE_SUPABASE_ANON_KEY format')
}

console.log('✅ Supabase configuration loaded:', {
  url: supabaseUrl,
  keyPrefix: supabaseAnonKey.substring(0, 20) + '...',
  keyLength: supabaseAnonKey.length
})

// Test connection on initialization
let connectionTested = false
export async function testSupabaseConnection() {
  if (connectionTested) return true
  
  try {
    console.log('🔍 Testing Supabase connection...')
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('❌ Supabase connection error:', error.message)
      if (error.message.includes('Invalid API key') || error.message.includes('JWT')) {
        console.error('💡 Tip: Your API key may be invalid or expired. Please check your Supabase dashboard at https://supabase.com/dashboard')
        console.error('   Go to: Settings → API → Copy the "anon" key again')
      }
      return false
    }
    
    console.log('✅ Supabase connection successful!')
    connectionTested = true
    return true
  } catch (err) {
    console.error('❌ Failed to connect to Supabase:', err.message)
    return false
  }
}

// Auto-test connection in development
if (import.meta.env.DEV) {
  testSupabaseConnection().catch(() => {
    // Silently fail in dev, will show in console
  })
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
