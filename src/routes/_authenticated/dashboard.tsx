import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FilePlus2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { myApplicationsQuery } from "@/lib/application-queries";
import { formatRupiah, PAYMENT_LABEL, SERVICE_LABEL, STAGES } from "@/lib/pricing";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dasbor — SLO Online" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(myApplicationsQuery()),
  component: Dashboard,
  errorComponent: () => <p className="p-10 text-center">Gagal memuat permohonan.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Tidak ditemukan.</p>,
});

function Dashboard() {
  const { data } = useSuspenseQuery(myApplicationsQuery());
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold text-primary-deep">Dasbor Saya</h1>
          <p className="text-muted-foreground">Pantau status setiap permohonan SLO Anda.</p>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/ajukan"><FilePlus2 className="mr-1 h-4 w-4" />Permohonan baru</Link></Button>
      </div>
      {data.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">Belum ada permohonan. Mulai dengan menekan "Permohonan baru".</div>
      ) : (
        <ul className="mt-8 space-y-3">
          {data.map((a) => (
            <li key={a.id}>
              <Link to="/permohonan/$id" params={{ id: a.id }} className="grid gap-3 rounded-xl border border-border bg-card p-5 shadow-card sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground">{a.code}</p>
                  <p className="truncate font-bold">SLO {a.installation_type} · {SERVICE_LABEL[a.service_type]} · {a.owner_name}</p>
                  <p className="text-sm text-muted-foreground">{a.city}, {a.province} · {formatRupiah(Number(a.total))}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={a.payment_status === "lunas" ? "default" : "secondary"}>{PAYMENT_LABEL[a.payment_status]}</Badge>
                  <Badge variant="outline">{a.stage === 0 ? "Belum diproses" : STAGES[a.stage - 1]}</Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
