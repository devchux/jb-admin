import React from "react";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { ETokenProfile } from "@/types/common";
import { formatTimestamp } from "@/lib/utils";

interface TokenDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ETokenProfile | null;
}

const groups: Record<string, Partial<Record<keyof ETokenProfile, string>>> = {
  Customer: {
    customerName: "Name",
    username: "Username",
    email: "Email",
    phoneNumber: "Phone",
    cif: "CIF",
    accountNumber: "Account number",
    corporateProfileId: "Corporate profile ID",
    branchName: "Branch",
    branchCode: "Branch code",
  },
  Token: {
    profileType: "Profile type",
    status: "Status",
    registrationStatus: "Registration status",
    tokenProvisioned: "Provisioned",
    tokenProvisionedAt: "Provisioned on",
  },
  Device: {
    deviceBound: "Device bound",
    deviceModel: "Model",
    osVersion: "OS version",
    appVersion: "App version",
    biometricEnabled: "Biometrics enabled",
  },
  Activity: {
    lastLogin: "Last login",
    createdAt: "Created",
    updatedAt: "Updated",
  },
};

const TokenDetails = ({ open, onOpenChange, profile }: TokenDetailsProps) => {
  if (!profile) return null;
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
                Token Details
              </DialogTitle>
              <DialogDescription className="text-[14px] text-[#4E7397] leading-none">
                {profile.tokenId}
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button
                aria-label="Close"
                className="h-11 w-11 rounded-[14px] bg-[#EEF2F6] text-[#0F2851] flex items-center justify-center hover:bg-[#E2E8F0] transition-colors shrink-0"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </DialogClose>
          </div>

          <div className="h-px bg-[#EEF2F6] mb-4" />

          {Object.entries(groups).map(([title, fields]) => (
            <section key={title}>
              <h2 className="text-[18px] font-bold text-[#111827] mb-4">
                {title}
              </h2>
              <dl className="bg-[#f1f1f1] rounded-[12px] p-3 space-y-1 mb-8">
                {(Object.keys(fields) as (keyof ETokenProfile)[]).map((key) => {
                  const value = profile[key];
                  if (
                    value == null &&
                    (key === "accountNumber" || key === "corporateProfileId")
                  )
                    return null;
                  let display = value ?? "N/A";
                  if (typeof value === "boolean")
                    display = value ? "Yes" : "No";
                  else if (key.endsWith("At") || key === "lastLogin")
                    display = formatTimestamp(value, "DD/MM/YYYY • hh:mma");
                  else if (key === "status" || key === "registrationStatus")
                    display = value?.replaceAll("_", " ") ?? "N/A";
                  return (
                    <div
                      key={key}
                      className="flex justify-between items-start gap-3 py-3"
                    >
                      <dt className="text-[#4E7397] text-[13px]">
                        {fields[key]}
                      </dt>
                      <dd className="text-[#111827] text-[14px] text-right font-medium break-all">
                        {display}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default TokenDetails;
