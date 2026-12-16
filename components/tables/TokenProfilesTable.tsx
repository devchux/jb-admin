"use client";
import { useEffect, useState } from "react";
import { useDebounce } from "react-use";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { FunnelIcon } from "lucide-react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import { TableActionPopover } from "@/components/ui/table-action-popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ETokenProfile } from "@/types/common";
import { ETokenProfilesRequest } from "@/types/request";
import { etokenService } from "@/services/etoken";
import Pagination from "../Pagination";
import LoadingIndicator from "../LoadingIndicator";
import TokenDetails from "../modals/TokenDetails";

const colors: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  LOCKED: "bg-red-100 text-red-800",
  PENDING_APPROVAL: "bg-amber-100 text-amber-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  INACTIVE: "bg-gray-100 text-gray-700",
  REJECTED: "bg-red-100 text-red-800",
  EXPIRED: "bg-orange-100 text-orange-800",
};
function label(value?: string) {
  return (
    value
      ?.toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) || "—"
  );
}

interface TokenProfilesTableProps {
  branchCode: string;
  type: string;
  status: string;
  onStatusChange: (status: string) => void;
}

const TokenProfilesTable = ({
  branchCode,
  type,
  status,
  onStatusChange,
}: TokenProfilesTableProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [size, setSize] = useState(10);
  const [profiles, setProfiles] = useState<ETokenProfile[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<ETokenProfile | null>(
    null,
  );
  const [loadingDetails, setLoadingDetails] = useState(false);

  useDebounce(
    () => {
      if (searchTerm.trim() !== search) {
        setCurrentPage(1);
        setSearch(searchTerm.trim());
      }
    },
    500,
    [searchTerm],
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const getProfiles = async () => {
      const params: ETokenProfilesRequest = { page: currentPage - 1, size };
      if (search) params.search = search;
      if (branchCode) params.branchCode = branchCode;
      if (type) params.type = type;
      if (status) params.status = status;
      try {
        setLoading(true);
        setError("");
        const { data } = await etokenService.getProfiles(params, signal);
        if (!data.success) throw new Error(data.message);
        if (signal.aborted) return;
        setProfiles(data.data.content);
        setTotalPages(data.data.totalPages);
      } catch (error) {
        if (signal.aborted) return;
        const message =
          isAxiosError(error) && error.response?.status === 503
            ? "The eToken service is unavailable."
            : "Failed to fetch token profiles";
        setError(message);
        toast.error(message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };
    getProfiles();
    return () => controller.abort();
  }, [currentPage, size, search, branchCode, type, status, retry]);

  const viewDetails = async (tokenId: string) => {
    setShowDropdown(null);
    try {
      setLoadingDetails(true);
      const { data } = await etokenService.getProfile(tokenId);
      if (!data.success) throw new Error(data.message);
      setSelectedProfile(data.data);
    } catch (error) {
      toast.error(
        isAxiosError(error) && error.response?.status === 404
          ? "Token profile not found"
          : "Failed to fetch token details",
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="w-full">
      {(loading || loadingDetails) && <LoadingIndicator />}
      <div className="flex items-center mb-6">
        <div className="w-3 h-8 bg-[#193F7F] rounded-full mr-3" />
        <h2 className="text-xl font-semibold text-gray-900">eToken Profiles</h2>
      </div>
      <div className="flex flex-wrap w-full justify-between items-center gap-4 my-10">
        <div className="flex items-center flex-1 basis-72 min-w-0 h-12 bg-white p-4 border border-[#EEEEEE] rounded-full">
          <MagnifyingGlassIcon className="w-6 h-6 text-[#dddddd]" />
          <div className="h-9 pl-4 border-[#dddddd] border-r" />
          <input
            type="search"
            placeholder="Search by name, account or token ID"
            aria-label="Search profiles"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 min-w-0 pl-6 text-sm focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 h-12 bg-white p-4 border border-[#EEEEEE] rounded-full">
          <span className="text-xs text-gray-500 flex items-center">
            Filter by
            <FunnelIcon className="w-4 h-4 ml-1" />
          </span>
          <div className="h-9 pl-2 border-[#dddddd] border-r" />
          <select
            aria-label="Profile status"
            value={status}
            onChange={(e) => {
              setCurrentPage(1);
              onStatusChange(e.target.value);
            }}
            className="bg-white rounded-lg px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {Object.keys(colors).map((key) => (
              <option key={key} value={key}>
                {label(key)}
              </option>
            ))}
          </select>
        </div>
        <select
          aria-label="Profiles per page"
          className="bg-white border border-[#EEEEEE] rounded-full px-4 h-12 text-sm"
          value={size}
          onChange={(e) => {
            setSize(Number(e.target.value));
            setCurrentPage(1);
          }}
        >
          {[10, 20, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <div role="alert" className="text-center py-8 text-sm">
          {error}{" "}
          <button
            className="underline text-[#193F7F]"
            onClick={() => setRetry((n) => n + 1)}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                {[
                  "S/N",
                  "Token ID",
                  "Customer",
                  "Type",
                  "Account / Corporate ID",
                  "Branch",
                  "Status",
                  "Action",
                ].map((title) => (
                  <TableHead key={title}>{title}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white divide-y divide-gray-200">
              {profiles.map((profile, index) => (
                <TableRow key={profile.tokenId}>
                  <TableCell>{(currentPage - 1) * size + index + 1}</TableCell>
                  <TableCell>{profile.tokenId}</TableCell>
                  <TableCell>
                    {profile.customerName || profile.username || "N/A"}
                  </TableCell>
                  <TableCell>{label(profile.profileType)}</TableCell>
                  <TableCell>
                    {profile.corporateProfileId ||
                      profile.accountNumber ||
                      "N/A"}
                  </TableCell>
                  <TableCell>
                    {profile.branchName || profile.branchCode || "N/A"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors[profile.status]}`}
                    >
                      {label(profile.status)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <TableActionPopover
                      open={showDropdown === profile.tokenId}
                      onOpenChange={(open) =>
                        setShowDropdown(open ? profile.tokenId : null)
                      }
                    >
                      <button
                        onClick={() => viewDetails(profile.tokenId)}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                      >
                        View Details
                      </button>
                    </TableActionPopover>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && !profiles.length && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-10 text-gray-500"
                  >
                    No token profiles found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {totalPages > 0 && (
            <div className="overflow-x-auto">
              <Pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages}
              />
            </div>
          )}
        </>
      )}
      <TokenDetails
        open={!!selectedProfile}
        onOpenChange={(open) => {
          if (!open) setSelectedProfile(null);
        }}
        profile={selectedProfile}
      />
    </div>
  );
};
export default TokenProfilesTable;
