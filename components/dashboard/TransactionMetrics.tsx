"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { Banknote, Download, ListTree, TrendingUp } from "lucide-react";
import MetricCard from "@/components/dashboard/MetricCard";
import StatusBar from "@/components/dashboard/StatusBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { dashboardService } from "@/services/dashboard";
import { exportService } from "@/services/export";
import { TransactionMetricsResponse } from "@/types/response";
import { TransactionMetricsRequest } from "@/types/request";
import { downloadBlob, formatCurrencyCompact, formatNumber } from "@/lib/utils";

const dateFilters = [
  "TODAY",
  "YESTERDAY",
  "LAST_7_DAYS",
  "LAST_30_DAYS",
  "THIS_MONTH",
  "CUSTOM_RANGE",
];
const statuses = ["ALL_STATUS", "SUCCESS", "FAILED", "PENDING", "REVERSED"];

const formatLabel = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(" ");

type TransactionMetricsProps = {
  service: string;
  title?: string;
};

const filterClass = "min-h-11 min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-ring";
const rateFormat = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 });

const TransactionMetrics = ({
  service,
  title = "Transaction Metrics",
}: TransactionMetricsProps) => {
  const titleId = useId();
  const [dateFilter, setDateFilter] = useState("TODAY");
  const [status, setStatus] = useState("ALL_STATUS");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [result, setResult] = useState<{
    params: TransactionMetricsRequest;
    data: TransactionMetricsResponse | null;
  } | null>(null);

  const params: TransactionMetricsRequest = useMemo(
    () => ({
      dateFilter,
      service,
      status,
      ...(dateFilter === "CUSTOM_RANGE" && startDate && { startDate }),
      ...(dateFilter === "CUSTOM_RANGE" && endDate && { endDate }),
    }),
    [dateFilter, endDate, service, startDate, status],
  );

  const needsDates = dateFilter === "CUSTOM_RANGE" && (!startDate || !endDate);
  const currentResult = result?.params === params ? result : null;
  const metrics = currentResult?.data;
  const cards = [
    { title: "Transactions", value: metrics && formatNumber(metrics.totalTransactions), icon: ListTree, bgColor: "bg-blue-100", iconColor: "text-blue-600" },
    { title: "Total Value", value: metrics && formatCurrencyCompact(metrics.totalTransactionValue), icon: Banknote, bgColor: "bg-emerald-100", iconColor: "text-emerald-600" },
    {
      title: "Success Rate",
      icon: TrendingUp,
      bgColor: "bg-teal-100",
      iconColor: "text-teal-600",
      value: metrics?.totalTransactions ? `${rateFormat.format(metrics.successRate)}%` : null,
    },
  ];
  const failed = metrics?.failedTransactions ?? 0;
  const pending = metrics?.pendingTransactions ?? 0;
  const reversed = metrics?.reversedTransactions;
  const statusesForDisplay = [
    {
      label: "Successful",
      value: metrics && reversed !== undefined ? metrics.totalTransactions - failed - pending - reversed : undefined,
      color: "bg-emerald-500",
    },
    { label: "Failed", value: metrics?.failedTransactions, color: "bg-red-500" },
    { label: "Pending", value: metrics?.pendingTransactions, color: "bg-orange-500" },
    { label: "Reversed", value: reversed, color: "bg-violet-500" },
  ];
  const showBar = Boolean(metrics?.totalTransactions) &&
    statusesForDisplay.every(({ value }) => value !== undefined && value >= 0);

  const handleExport = async () => {
    try {
      const response = await exportService.transactionDashboardMetrics(params);
      downloadBlob(response.data, "transaction_dashboard_metrics.csv");
    } catch {
      toast.error("Failed to export transaction metrics");
    }
  };

  useEffect(() => {
    if (needsDates) return;

    let ignore = false;
    dashboardService.getTransactionMetrics(params).then(
      ({ data }) => {
        if (!ignore) setResult({ params, data });
      },
      () => {
        if (!ignore) setResult({ params, data: null });
      },
    );

    return () => {
      ignore = true;
    };
  }, [needsDates, params]);

  return (
    <Card aria-labelledby={titleId} className="min-w-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <div>
          <h2 id={titleId} className="text-lg font-semibold text-foreground">{title}</h2>
          <CardDescription>
            {dateFilter === "CUSTOM_RANGE" && startDate && endDate ? `${startDate} to ${endDate}` : formatLabel(dateFilter)}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Metrics date range"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={filterClass}
          >
            {dateFilters.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </select>
          {dateFilter === "CUSTOM_RANGE" && (
            <>
              <Input
                type="date"
                aria-label="Metrics start date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-auto"
              />
              <Input
                type="date"
                aria-label="Metrics end date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-11 w-auto"
              />
            </>
          )}
          <select
            aria-label="Metrics status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={filterClass}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "ALL_STATUS" ? "All statuses" : formatLabel(item)}
              </option>
            ))}
          </select>
          <Button type="button" variant="outline" onClick={handleExport} disabled={needsDates} className="h-11">
            <Download data-icon="inline-start" />
            Export Metrics
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid gap-4 px-4 sm:grid-cols-3 sm:px-6">
        {cards.map(({ value, ...card }) => (
          <MetricCard key={card.title} {...card} value={value ?? "—"} />
        ))}
      </CardContent>

      <Separator />

      <CardContent className="px-4 sm:px-6">
        <h3 className="text-sm font-semibold">Status breakdown</h3>
        {showBar && metrics && (
          <div className="mt-3">
            <StatusBar segments={statusesForDisplay.map(({ label, value, color }) => ({
              label,
              color,
              width: ((value ?? 0) / metrics.totalTransactions) * 100,
            }))} />
          </div>
        )}
        {metrics ? (
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statusesForDisplay.map(({ label, value, color }) => (
              <div key={label} className="flex flex-wrap items-center gap-x-2 text-sm">
                <span aria-hidden="true" className={`size-2 rounded-full ${color}`} />
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold tabular-nums text-foreground">{value == null || value < 0 ? "—" : formatNumber(value)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p role="status" className="mt-2 text-sm text-muted-foreground">
            {needsDates ? "Choose a start and end date." : currentResult ? "Metrics are unavailable." : "Loading metrics…"}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default TransactionMetrics;
