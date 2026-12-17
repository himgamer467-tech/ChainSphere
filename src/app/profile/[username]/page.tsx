import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import { PageHeader } from "@/components/ui";
import PublicProfile from "./PublicProfile";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) notFound();
  return <AppShell><PageHeader title="Profile" sub="Public profile" /><PublicProfile username={username} /></AppShell>;
}
