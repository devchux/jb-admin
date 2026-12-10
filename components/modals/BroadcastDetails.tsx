"use client";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BroadcastHistoryRecord, Notification } from "@/types/common";
import { formatTimestamp } from "@/lib/utils";

interface BroadcastDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  broadcast: BroadcastHistoryRecord | Notification | null;
}

const BroadcastDetails = ({
  open,
  onOpenChange,
  broadcast,
}: BroadcastDetailsProps) => {
  if (!broadcast) return null;

  const formatDate = (value: string | null | undefined) =>
    value ? formatTimestamp(value, "DD/MM/YYYY • hh:mm A") : "—";
  const status = broadcast.status || (
    broadcast.failed ? "FAILED" :
      broadcast.sent ? "SENT" :
        broadcast.draft ? "DRAFT" :
          broadcast.scheduledAt ? "SCHEDULED" : "PENDING"
  );
  const details = [
    ["Broadcast ID", broadcast.id],
    ["Audience", broadcast.audience === "ALL_USERS" ? "All mobile app users" : broadcast.audience || broadcast.type],
    ["Created by", broadcast.createdBy],
    ["Channel", (broadcast.channel || "IN_APP").split(",").map((channel) => channel.trim()).join(", ")],
    ["Status", status],
    ...(broadcast.createdAt ? [["Created at", formatDate(broadcast.createdAt)]] : []),
    ["Scheduled for", formatDate(broadcast.scheduledAt)],
    ["Sent at", formatDate(broadcast.sentAt)],
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-[560px] p-0 overflow-hidden bg-white gap-0 rounded-[28px] max-h-[90vh] overflow-y-auto"
      >
        <div className="p-8 pb-10">
          <div className="flex items-start justify-between mb-8">
            <div>
              <DialogTitle className="text-[22px] font-semibold text-[#0B1527] mb-2 leading-none">
                Broadcast Details
              </DialogTitle>
              <DialogDescription className="text-[14px] text-[#4E7397] leading-none">
                {broadcast.title}
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button type="button" aria-label="Close broadcast details" className="h-11 w-11 rounded-[14px] bg-[#EEF2F6] text-[#0F2851] flex items-center justify-center hover:bg-[#E2E8F0] transition-colors shrink-0">
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </DialogClose>
          </div>

          <div className="h-px bg-[#EEF2F6] mb-8" />

          <dl className="rounded-xl bg-[#f1f1f1] p-5 mb-4 space-y-3">
            {details.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4">
                <dt className="text-sm text-[#4E7397]">{label}</dt>
                <dd className="text-right text-sm font-medium text-[#111827] wrap-anywhere">
                  {value || "—"}
                </dd>
              </div>
            ))}
          </dl>

          <div className="rounded-xl bg-[#f1f1f1] p-5 mb-8">
            <h3 className="text-sm text-[#4E7397] mb-3">
              {broadcast.message || !broadcast.messagePreview ? "Message" : "Message preview"}
            </h3>
            <p className="text-sm text-[#111827] leading-relaxed whitespace-pre-wrap wrap-anywhere">
              {broadcast.message || broadcast.messagePreview || "—"}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <DialogClose asChild>
              <Button
                type="button"
                className="rounded-full px-8 h-12 bg-[#EEF2F6] text-[#0F2851] hover:bg-[#E2E8F0] shadow-none font-semibold text-[15px]"
              >
                Close
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BroadcastDetails;
