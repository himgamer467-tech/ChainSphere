"use client";
import ProfileView, { type Profile } from "@/components/ProfileView";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/useData";

export default function PublicProfile({ username }: { username: string }) {
  const { data, error, loading } = useData<Profile | null>(() => supabase!.rpc("get_profile", { p_username: username }), [username]);
  if (!supabase) return <section className="card text-sm">Profiles need the backend to be configured.</section>;
  if (error) return <p role="alert" className="card text-red-600">{error}</p>;
  if (loading) return <section className="card">Loading…</section>;
  return data ? <ProfileView p={data} /> : <section className="card">No user named @{username}.</section>;
}
