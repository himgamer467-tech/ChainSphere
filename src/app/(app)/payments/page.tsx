import { Empty, PageHeader, Tile } from "@/components/ui";

export default function Payments() {
  return (<>
    <PageHeader title="Payments" sub="Testnet POL on Polygon Amoy. Never use real funds." />
    <div className="grid gap-3 sm:grid-cols-2">
      <Tile href="/payments/send" title="Send" text="Prepare and check a payment" />
      <Tile href="/payments/receive" title="Receive" text="QR code and payment link" />
    </div>
    <div className="mt-4 grid gap-4">
      <Empty title="Balance" text="Connect-wallet support arrives in Phase 3." />
      <Empty title="Transaction history" text="No transactions. Only receipts verified on-chain will appear here." />
    </div>
  </>);
}
