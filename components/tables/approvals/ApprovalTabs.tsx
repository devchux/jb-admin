"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  DashboardTabsList,
  DashboardTabsTrigger,
} from "@/components/dashboard/DashboardTabs";
import { usePermissions } from "@/hooks/use-permissions";
import ApprovalWorkspace from "./ApprovalWorkspace";
import ManualRegistrations from "./ManualRegistrations";

const workflows = [
  {
    id: "corporate",
    label: "Corporate Approval",
    permission: "corporate-approval:read",
    Component: ApprovalWorkspace,
  },
  {
    id: "etoken",
    label: "E-Token Registration",
    permission: "etoken-manual-registration:read",
    Component: ManualRegistrations,
  },
] as const;

export default function ApprovalTabs() {
  const { hasPermission } = usePermissions();
  const [selected, setSelected] = useState("");
  const tabs = workflows.filter((tab) => hasPermission(tab.permission));
  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0];
  if (!active) return null;
  return (
    <Tabs
      value={active.id}
      onValueChange={setSelected}
      className="min-w-0 gap-5"
    >
      <DashboardTabsList aria-label="Approval workflows">
        {tabs.map((tab) => (
          <DashboardTabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </DashboardTabsTrigger>
        ))}
      </DashboardTabsList>
      {tabs.map(({ id, Component }) => (
        <TabsContent key={id} value={id} className="min-w-0">
          <Card>
            <CardContent className="px-4 sm:px-6">
              <Component />
            </CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}
