import { supabase } from "./supabase";

// ============================================================
// SIGN UP
// role: "patient" | "doctor" | "admin"
// ============================================================
export const signUpUser = async (email, password, full_name, role = "patient", phone = "") => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        role,
        phone,
      },
    },
  });

  return { data, error };
};

// ============================================================
// LOGIN
// ============================================================
export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
};

// ============================================================
// LOGOUT
// ============================================================
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

// ============================================================
// GET CURRENT USER + ROLE
// ============================================================
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return { user: null, role: null, profile: null };

  const role = user.user_metadata?.role;



  // Role අනුව profile table එකෙන් data ගන්නවා
  let profile = null;

  if (role === "patient") {
    const { data } = await supabase
      .from("patient")
      .select("*")
      .eq("auth_id", user.id)
      .single();
    profile = data;

  } else if (role === "doctor") {
    const { data } = await supabase
      .from("doctors")
      .select("*")
      .eq("auth_id", user.id)
      .single();
    profile = data;

  } else if (role === "admin") {
    const { data } = await supabase
      .from("admin")
      .select("*")
      .eq("auth_id", user.id)
      .maybeSingle();
    profile = data;
  }

  return { user, role, profile };
};

// ============================================================
// AUTH STATE CHANGE LISTENER
// Usage: const { data: { subscription } } = onAuthStateChange((user) => { ... })
// ============================================================
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
};
