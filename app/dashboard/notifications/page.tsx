"use client";
import BroadcastMetrics from "@/components/dashboard/BroadcastMetrics";
import BroadcastHistory from "@/components/tables/notifications/History";
import Notifications from "@/components/tables/notifications/Notifications";
import AppImages from "@/components/tables/notifications/AppImages";
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DashboardTabsList, DashboardTabsTrigger } from "@/components/dashboard/DashboardTabs";
import { usePermissions } from "@/hooks/use-permissions";

const Page = () => {
  const [activeTab, setActiveTab] = useState("history");
  const { hasPermission } = usePermissions();

  const tabs = [
    { id: "history", label: "Broadcast History", Table: BroadcastHistory, visible: hasPermission("notification:read") },
    { id: "notifications", label: "My Notifications", Table: Notifications, visible: hasPermission("notification:read") },
    { id: "app-images", label: "App Images", Table: AppImages, visible: hasPermission("image:read") },
  ].filter(({ visible }) => visible);
  const selectedTab = tabs.find(({ id }) => id === activeTab)?.id ?? tabs[0]?.id ?? "";

  return (
    <>
      <BroadcastMetrics />
      <Tabs value={selectedTab} onValueChange={setActiveTab} className="gap-6">
        <DashboardTabsList aria-label="Notification sections">
          {tabs.map(({ id, label }) => (
            <DashboardTabsTrigger key={id} value={id}>
              {label}
            </DashboardTabsTrigger>
          ))}
        </DashboardTabsList>
        {tabs.map(({ id, Table }) => (
          <TabsContent key={id} value={id} className="min-w-0">
            <div className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
              <Table />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
};

export default Page;
