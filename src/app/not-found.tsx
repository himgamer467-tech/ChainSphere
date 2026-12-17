import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center p-6 text-center"><div><h1 className="text-3xl font-bold">Page not found</h1><Link href="/" className="btn mt-6">Go home</Link></div></main>;
}
