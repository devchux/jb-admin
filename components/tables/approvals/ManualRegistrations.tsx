"use client";

import { useEffect, useState } from "react";
import { ChevronRight, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/Pagination";
import { formatTimestamp } from "@/lib/utils";
import { etokenService } from "@/services/etoken";
import type { ManualRegistrationStatus } from "@/types/common";
import type { ManualRegistrationPage } from "@/types/response";
import RegistrationDetails from "./RegistrationDetails";
import { registrationError } from "./registrationError";

const statuses: Record<ManualRegistrationStatus, string> = {
  PENDING_APPROVAL: "Pending approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  DOCUMENTS_SUBMITTED: "Documents submitted",
  SUPERSEDED: "Superseded",
};

export default function ManualRegistrations() {
  const [status, setStatus] =
    useState<ManualRegistrationStatus>("PENDING_APPROVAL");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<ManualRegistrationPage>();
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string>();
  const reload = () => setRefresh((n) => n + 1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => {
      setResult(undefined);
      setError("");
      try {
        const { data } = await etokenService.getRegistrations(
          { status, page: page - 1, size: 20 },
          signal,
        );
        if (signal.aborted) return;
        if (data.status !== "200") throw new Error(data.message);
        if (page > Math.max(1, data.data.totalPages)) {
          setPage(Math.max(1, data.data.totalPages));
          return;
        }
        setResult(data.data);
      } catch (error) {
        if (!signal.aborted) setError(registrationError(error));
      }
    };
    void load();
    return () => controller.abort();
  }, [status, page, refresh]);

  const loading = !result && !error;
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center">
          <div className="w-3 h-8 bg-[#193F7F] rounded-full mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">
            Manual registrations
          </h2>
        </div>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={reload}
          disabled={loading}
        >
          <RefreshCw className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </header>
      <section className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7ECF2] p-4 sm:p-5">
          <Select
            value={status}
            onValueChange={(value) => {
              setPage(1);
              setStatus(value as ManualRegistrationStatus);
            }}
          >
            <SelectTrigger
              aria-label="Registration status"
              className="w-56 rounded-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(statuses).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {result && (
            <p className="text-sm text-slate-500">
              {result.totalElements.toLocaleString()}{" "}
              {result.totalElements === 1 ? "registration" : "registrations"} ·{" "}
              {status === "PENDING_APPROVAL"
                ? "Oldest first"
                : "Recently updated first"}
            </p>
          )}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {[
                "Customer",
                "Request ID",
                "Profile",
                "Branch",
                "Submitted",
                "Status",
                "Details",
              ].map((title) => (
                <TableHead key={title}>{title}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Skeleton
                    className="h-24"
                    role="status"
                    aria-label="Loading registrations"
                  />
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center whitespace-normal"
                  role="alert"
                >
                  {error}{" "}
                  <Button variant="link" onClick={reload}>
                    Retry
                  </Button>
                </TableCell>
              </TableRow>
            ) : !result?.content.length ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-slate-500"
                >
                  No registrations with this status.
                </TableCell>
              </TableRow>
            ) : (
              result.content.map((item, index) => (
                <TableRow
                  key={item.requestId ?? index}
                  className={item.requestId ? "cursor-pointer" : ""}
                  onClick={() => item.requestId && setSelected(item.requestId)}
                >
                  <TableCell className="font-medium">
                    {item.customerName || item.username || "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">
                    {item.requestId || "—"}
                  </TableCell>
                  <TableCell>{item.profileType || "—"}</TableCell>
                  <TableCell>
                    {item.branchName || item.branchCode || "—"}
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {formatTimestamp(
                      item.submittedForApprovalAt ?? item.submittedAt,
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        item.status === "APPROVED"
                          ? "bg-green-100 text-green-800"
                          : item.status === "REJECTED"
                            ? "bg-rose-100 text-rose-800"
                            : item.status === "PENDING_APPROVAL"
                              ? "bg-amber-100 text-amber-800"
                              : ""
                      }
                    >
                      {item.status ? statuses[item.status] : "—"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={!item.requestId}
                      aria-label={"View registration " + (item.requestId ?? "")}
                    >
                      <ChevronRight />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {result && result.totalPages > 1 && (
          <div className="overflow-x-auto">
            <Pagination
              currentPage={page}
              setCurrentPage={setPage}
              totalPages={result.totalPages}
            />
          </div>
        )}
      </section>
      {selected && (
        <RegistrationDetails
          key={selected}
          requestId={selected}
          onClose={() => setSelected(undefined)}
          onReviewed={() => {
            setSelected(undefined);
            reload();
          }}
        />
      )}
    </div>
  );
}
