import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import { Empty, PageHeader } from "@/components/ui";

export default async function Profile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) notFound();
  return <AppShell><PageHeader title={`@${username}`} sub="Public profile" /><Empty title="No public data" text="Profiles load from the database once accounts exist (Phase 2 and 6). This page does not confirm that the user exists." /></AppShell>;
}
