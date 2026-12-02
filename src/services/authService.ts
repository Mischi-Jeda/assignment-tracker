import { supabase } from "@/lib/supabase";

export const authService = {
  async getCurrentUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return profile ? { ...user, ...profile } : user;
  },

  async updateProfile(userId: string, updates: { name: string }) {
    const { error: authError } = await supabase.auth.updateUser({
      data: { username: updates.name },
    });
    if (authError) throw authError;

    const { error } = await supabase
      .from("profiles")
      .update({ name: updates.name }) // change to your real column name
      .eq("id", userId);
    if (error) throw error;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
};
