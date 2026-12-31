import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import AuditTable from "./audit-table";

export const metadata = { title: "Audit Log" };

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { t: "desc" }, take: 500 });

  return (
    <AdminShell active="audit" title="Audit Log" crumb="System / Audit">
      <AuditTable logs={logs.map((l) => ({ id: l.id, t: l.t.toISOString(), actor: l.actor, action: l.action, detail: l.detail }))} />
    </AdminShell>
  );
}
