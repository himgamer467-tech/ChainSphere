"use client";
import { useApp } from "@/components/Providers";
import { PageHeader } from "@/components/ui";
import Practice from "./Practice";
import Ranked from "./Ranked";

export default function Games() {
  const { session } = useApp();
  return (<><PageHeader title="Chain Match" sub="Find all six pairs." />{session ? <Ranked /> : <Practice />}</>);
}
