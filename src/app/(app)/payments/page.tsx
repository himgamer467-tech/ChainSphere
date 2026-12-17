import { PageHeader, Tile } from "@/components/ui";
import WalletPanel from "@/components/WalletPanel";
import Balance from "./Balance";
import History from "./History";

export default function Payments() {
  return (<>
    <PageHeader title="Payments" sub="Testnet POL on Polygon Amoy. Never use real funds." />
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2"><Tile href="/payments/send" title="Send" text="Send test POL" /><Tile href="/payments/receive" title="Receive" text="QR code and payment link" /></div>
      <WalletPanel /><Balance /><History />
    </div>
  </>);
}
