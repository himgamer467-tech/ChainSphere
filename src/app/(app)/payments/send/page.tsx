import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import SendForm from "./SendForm";

export default function Send() {
  return (<>
    <PageHeader title="Send tokens" sub="Always check the address before sending." />
    <Suspense fallback={<div className="card">Loading…</div>}><SendForm /></Suspense>
  </>);
}
