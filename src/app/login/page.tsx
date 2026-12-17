import Link from "next/link";

export default function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-b from-violet-100 to-white p-4">
      <div className="card fade-in w-full max-w-sm">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Sign-in is not live yet. Google, email and wallet login arrive in Phase 2.</p>
        <fieldset disabled className="mt-4 space-y-3">
          <button className="btn w-full">Continue with Google</button>
          <input className="input" type="email" placeholder="Email" aria-label="Email" />
          <input className="input" type="password" placeholder="Password" aria-label="Password" />
          <button className="btn w-full">Sign in with email</button>
          <button className="btn w-full">Sign in with wallet</button>
        </fieldset>
        <Link href="/dashboard" className="btn-ghost mt-4 w-full">Continue to preview</Link>
      </div>
    </main>
  );
}
