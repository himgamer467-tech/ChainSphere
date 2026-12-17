"use client";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import Gate from "./Gate";
import ProfileView, { type Profile } from "./ProfileView";
import { useApp } from "./Providers";

function Inner() {
  const uid = useApp().session!.user.id;
  const { data, error, loading } = useData<Profile>(async () => {
    const me = await supabase!.from("profiles").select("username").eq("id", uid).single();
    return me.error ? me : supabase!.rpc("get_profile", { p_username: me.data.username });
  }, [uid]);
  if (error) return <p role="alert" className="card text-red-600">{error}</p>;
  if (loading || !data) return <section className="card">Loading…</section>;
  return <ProfileView p={data} />;
}
export default function MyProfile() { return <Gate what="Your profile"><Inner /></Gate>; }
