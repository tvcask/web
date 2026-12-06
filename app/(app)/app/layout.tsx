import { AppShell } from "@/components/app-shell/app-shell";
import { Providers } from "@/components/providers";
import { requireUser } from "@/lib/auth/session";
import { getLatestImport } from "@/lib/data";

export default async function ProtectedLayout({
  children,
  modal
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  // In parallel: every app page waits on this layout. Signed out, the import
  // call fails to null and requireUser redirects.
  const [user, latestImport] = await Promise.all([requireUser(), getLatestImport().catch(() => null)]);
  return (
    <Providers>
      <AppShell user={user} modal={modal} latestImport={latestImport}>
        {children}
      </AppShell>
    </Providers>
  );
}
