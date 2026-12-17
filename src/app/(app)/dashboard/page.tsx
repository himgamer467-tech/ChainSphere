import MyProfile from "@/components/MyProfile";
import { PageHeader, Tile } from "@/components/ui";
import WalletPanel from "@/components/WalletPanel";
import History from "../payments/History";

export default function Dashboard() {
  return (<>
    <PageHeader title="Dashboard" sub="Your activity across ChainSphere." />
    <div className="space-y-4"><WalletPanel /><MyProfile />
      <div className="grid gap-3 sm:grid-cols-3">
        <Tile href="/payments/send" title="Send" text="Testnet POL" />
        <Tile href="/payments/receive" title="Receive" text="QR code or link" />
        <Tile href="/gamefi/games" title="Play" text="Earn XP" />
      </div>
      <History />
    </div>
  </>);
}
