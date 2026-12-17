import type { Metadata } from "next";
import ApprovalTabs from "@/components/tables/approvals/ApprovalTabs";
import PermissionGuard from "@/components/PermissionGuard";

export const metadata: Metadata = {
  title: "Approvals",
  description: "Review and manage pending administrative approvals.",
};

export default function ApprovalsPage() {
  return (
    <PermissionGuard
      permissions={[
        "corporate-approval:read",
        "etoken-manual-registration:read",
      ]}
    >
      <div className="flex min-w-0 flex-col gap-5">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Approvals
          </h1>
        </header>
        <ApprovalTabs />
      </div>
    </PermissionGuard>
  );
}
