import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/hooks/use-permissions";
import { formatTimestamp } from "@/lib/utils";
import { etokenService } from "@/services/etoken";
import type { ManualRegistration } from "@/types/common";
import RegistrationImage from "./RegistrationImage";
import { registrationError } from "./registrationError";

interface RegistrationDetailsProps {
  requestId: string;
  onClose: () => void;
  onReviewed: () => void;
}

export default function RegistrationDetails({
  requestId,
  onClose,
  onReviewed,
}: RegistrationDetailsProps) {
  const { hasPermission } = usePermissions();
  const [details, setDetails] = useState<ManualRegistration>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [action, setAction] = useState<"approve" | "reject">();
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => {
      setError("");
      try {
        const { data } = await etokenService.getRegistration(requestId, signal);
        if (data.status !== "200") throw new Error(data.message);
        if (!signal.aborted) setDetails(data.data);
      } catch (error) {
        if (!signal.aborted) setError(registrationError(error));
      }
    };
    void load();
    return () => controller.abort();
  }, [requestId, retry]);

  const canReview =
    details?.status === "PENDING_APPROVAL" &&
    hasPermission("etoken-manual-registration:approve");
  const rejecting = action === "reject";
  const invalid = remarks.length > 500 || (rejecting && !remarks.trim());
  const submit = async () => {
    if (!canReview || !action || invalid || inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    try {
      const { data } = await etokenService.reviewRegistration(requestId, {
        action,
        remarks: remarks.trim(),
      });
      if (data.status !== "200") throw new Error(data.message);
      toast.success(data.message);
      onReviewed();
    } catch (error) {
      toast.error(registrationError(error));
      if (
        isAxiosError(error) &&
        [409, 404].includes(error.response?.status ?? 0)
      )
        onReviewed();
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const fields = details
    ? [
        ["Customer", details.customerName],
        ["Profile type", details.profileType],
        ["Username", details.username],
        ["Token ID", details.tokenId],
        ["Account number", details.accountNumber],
        ["Corporate profile ID", details.corporateProfileId],
        ["CIF", details.cif],
        ["Email", details.email],
        ["Phone", details.phoneNumber],
        ["Branch", details.branchName],
        ["Branch code", details.branchCode],
        ["Device", details.deviceModel],
        ["Operating system", details.osVersion],
        [
          "Registration state",
          details.registrationStatus?.replaceAll("_", " "),
        ],
        [
          "Documents submitted",
          details.submittedAt && formatTimestamp(details.submittedAt),
        ],
        [
          "Queued for approval",
          details.submittedForApprovalAt &&
            formatTimestamp(details.submittedForApprovalAt),
        ],
        ["Reviewed by", details.reviewedBy],
        [
          "Reviewed at",
          details.reviewedAt && formatTimestamp(details.reviewedAt),
        ],
        ["Review remarks", details.reviewRemarks],
      ]
    : [];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !inFlight.current) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!submitting}
        className="max-h-[92dvh] overflow-y-auto p-0 sm:max-w-4xl"
      >
        <DialogHeader className="border-b px-6 py-5 sm:px-8">
          <DialogTitle>E-Token registration</DialogTitle>
          <DialogDescription>
            {requestId}
            {details?.status && " · " + details.status.replaceAll("_", " ")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 px-6 sm:px-8">
          {error ? (
            <div role="alert">
              {error}
              <Button variant="link" onClick={() => setRetry((n) => n + 1)}>
                Retry
              </Button>
            </div>
          ) : !details ? (
            <Skeleton className="h-64" />
          ) : (
            <>
              <dl className="grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map(
                  ([name, value]) =>
                    value && (
                      <div
                        key={name}
                        className={
                          name === "Review remarks" ? "col-span-full" : ""
                        }
                      >
                        <dt className="text-xs text-slate-500">{name}</dt>
                        <dd className="break-words text-sm font-medium text-slate-900">
                          {value}
                        </dd>
                      </div>
                    ),
                )}
              </dl>
              <div className="grid gap-4 sm:grid-cols-2">
                <RegistrationImage requestId={requestId} kind="selfie" />
                <RegistrationImage requestId={requestId} kind="signature" />
              </div>
              {canReview && (
                <section>
                  <h3 className="mb-3 font-semibold">Review decision</h3>
                  <div className="flex gap-3">
                    {(["approve", "reject"] as const).map((choice) => (
                      <Button
                        key={choice}
                        disabled={submitting}
                        aria-pressed={action === choice}
                        variant={action === choice ? "default" : "outline"}
                        className={
                          "rounded-full " +
                          (action !== choice
                            ? ""
                            : choice === "approve"
                              ? "bg-[#193F7F] hover:bg-[#132A55]"
                              : "bg-rose-600 hover:bg-rose-700")
                        }
                        onClick={() => {
                          if (action !== choice) {
                            setAction(choice);
                            setRemarks("");
                          }
                        }}
                      >
                        {choice === "approve" ? (
                          <>
                            <CheckCircle2 />
                            Approve
                          </>
                        ) : (
                          <>
                            <XCircle />
                            Reject
                          </>
                        )}
                      </Button>
                    ))}
                  </div>
                  {action && (
                    <div className="mt-4 space-y-2">
                      <label className="text-sm font-medium" htmlFor="remarks">
                        {rejecting
                          ? "Rejection reason (required)"
                          : "Approval remarks (optional)"}
                      </label>
                      <p
                        id="decision-impact"
                        className="text-sm text-slate-600"
                      >
                        {rejecting
                          ? "The customer will receive this reason. Explain what they need to correct."
                          : "Confirming approval activates this customer’s eToken."}
                      </p>
                      <Textarea
                        id="remarks"
                        aria-describedby="decision-impact"
                        disabled={submitting}
                        required={rejecting}
                        value={remarks}
                        rows={4}
                        maxLength={500}
                        onChange={(event) => setRemarks(event.target.value)}
                      />
                      <p className="text-right text-xs text-slate-500">
                        {remarks.length}/500
                      </p>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
        <DialogFooter className="sticky bottom-0 border-t bg-white px-6 py-4 sm:px-8">
          <Button variant="outline" disabled={submitting} onClick={onClose}>
            Close
          </Button>
          {canReview && action && (
            <Button
              disabled={invalid || submitting}
              isLoading={submitting}
              onClick={submit}
              className={
                rejecting
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-[#193F7F] hover:bg-[#132A55]"
              }
            >
              {rejecting ? "Confirm rejection" : "Confirm approval"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
