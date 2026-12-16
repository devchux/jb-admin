"use client";
import { useEffect, useState } from "react";
import { Building2, Clock3, KeyRound, Lock, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { useDebounce } from "react-use";
import MetricCard from "./MetricCard";
import { etokenService } from "@/services/etoken";
import { ETokenSummary } from "@/types/response";
import { formatNumber } from "@/lib/utils";

interface TokenMetricsProps {
  branchCode: string;
  onBranchChange: (code: string) => void;
  onSelect: (type: string, status: string) => void;
}

const TokenMetrics = ({
  branchCode,
  onBranchChange,
  onSelect,
}: TokenMetricsProps) => {
  const [branch, setBranch] = useState("");
  const [metrics, setMetrics] = useState<ETokenSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useDebounce(() => onBranchChange(branch.trim()), 500, [branch]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const getMetrics = async () => {
      try {
        setLoading(true);
        setMetrics(null);
        const { data } = await etokenService.getSummary(branchCode, signal);
        if (!data.success) throw new Error(data.message);
        if (!signal.aborted) setMetrics(data.data);
      } catch {
        if (!signal.aborted) {
          toast.error("Token counts unavailable", {
            action: { label: "Retry", onClick: () => setRetry((n) => n + 1) },
          });
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };
    getMetrics();
    return () => controller.abort();
  }, [branchCode, retry]);

  const cards = [
    {
      title: "Total Profiles",
      value: metrics?.total,
      icon: KeyRound,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
      type: "",
      status: "",
    },
    {
      title: "Active Retail",
      value: metrics?.activeRetail,
      icon: UserCheck,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
      type: "RETAIL",
      status: "ACTIVE",
    },
    {
      title: "Active Corporate",
      value: metrics?.activeCorporate,
      icon: Building2,
      bgColor: "bg-teal-100",
      iconColor: "text-teal-600",
      type: "CORPORATE",
      status: "ACTIVE",
    },
    {
      title: "Pending Approval",
      value: metrics?.pendingApproval,
      icon: Clock3,
      bgColor: "bg-amber-100",
      iconColor: "text-amber-600",
      type: "",
      status: "PENDING_APPROVAL",
    },
    {
      title: "Locked Profiles",
      value: metrics?.locked,
      icon: Lock,
      bgColor: "bg-red-100",
      iconColor: "text-red-600",
      type: "",
      status: "LOCKED",
    },
  ];

  return (
    <div className="mb-8 relative">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <div className="flex items-center">
          <div className="w-3 h-8 bg-[#193F7F] rounded-full mr-3" />
          <h1 className="text-xl font-semibold text-gray-900">
            Token Management
          </h1>
        </div>
        <input
          aria-label="Branch code"
          placeholder="Branch code (all branches)"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="bg-white border border-[#EEEEEE] rounded-full px-4 py-3 text-sm"
        />
      </div>
      <div
        aria-busy={loading}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        {cards.map(({ type, status, value, ...card }) => (
          <button
            key={card.title}
            type="button"
            className="text-left rounded-xl [&>div]:h-full hover:ring-2 hover:ring-[#193F7F]"
            onClick={() => onSelect(type, status)}
          >
            <MetricCard {...card} value={formatNumber(value ?? 0)} />
          </button>
        ))}
      </div>
    </div>
  );
};
export default TokenMetrics;
