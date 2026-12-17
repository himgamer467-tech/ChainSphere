import { Empty, PageHeader } from "@/components/ui";
import Link from "next/link";

export default function Settings() {
  return (<><PageHeader title="Settings" sub="Account and preferences." />
    <div className="grid gap-4"><Empty title="Account" text="Profile editing arrives with sign-in in Phase 2." /><Empty title="Appearance" text="Light theme (default)." /></div>
    <Link href="/login" className="btn-ghost mt-4">Go to sign-in</Link></>);
}
