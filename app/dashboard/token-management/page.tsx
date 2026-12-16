"use client";

import { useState } from "react";
import PermissionGuard from "@/components/PermissionGuard";
import TokenMetrics from "@/components/dashboard/TokenMetrics";
import TokenProfilesTable from "@/components/tables/TokenProfilesTable";

const tabs = [
  { id: "", label: "All Profiles" },
  { id: "RETAIL", label: "Retail" },
  { id: "CORPORATE", label: "Corporate" },
];

const Page = () => {
  const [branchCode, setBranchCode] = useState("");
  const [activeTab, setActiveTab] = useState("");
  const [status, setStatus] = useState("");
  const [selection, setSelection] = useState(0);

  const handleMetricClick = (type: string, status: string) => {
    setActiveTab(type);
    setStatus(status);
    setSelection((previous) => previous + 1);
  };

  return (
    <PermissionGuard permissions={["etoken-manual-registration:read"]}>
      <TokenMetrics
        branchCode={branchCode}
        onBranchChange={setBranchCode}
        onSelect={handleMetricClick}
      />
      <nav
        aria-label="Profile type"
        className="flex flex-wrap mb-6 bg-[#E7ECF2] p-2 rounded-full"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-pressed={tab.id === activeTab}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-6 py-[11px] rounded-full text-sm ${activeTab === tab.id ? "bg-[#193F7F] text-white font-semibold" : "text-[#193F7F]"}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-100">
        <TokenProfilesTable
          key={JSON.stringify([selection, branchCode, activeTab])}
          branchCode={branchCode}
          type={activeTab}
          status={status}
          onStatusChange={setStatus}
        />
      </div>
    </PermissionGuard>
  );
};
export default Page;
