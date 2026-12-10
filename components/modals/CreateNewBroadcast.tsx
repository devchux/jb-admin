"use client";

import React, { useEffect, useState } from "react";
import { X, Calendar, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import SuccessModal from "@/components/modals/Success";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { notificationService } from "@/services/notification";
import { toast } from "sonner";
import { AxiosError } from "axios";
const broadcastChannels = [
  { value: "IN_APP", label: "In-app" },
  { value: "EMAIL", label: "Email" },
  { value: "PUSH_NOTIFICATION", label: "Push notification" },
] as const;

const broadcastSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    message: z.string().min(1, "Message is required"),
    channels: z
      .array(z.enum(["IN_APP", "EMAIL", "PUSH_NOTIFICATION"]))
      .min(1, "Select at least one channel"),
    isScheduled: z.boolean(),
    scheduledDate: z.string().optional(),
    scheduledTime: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isScheduled) {
      return;
    }

    if (!data.scheduledDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledDate"],
        message: "Scheduled date is required",
      });
    }

    if (!data.scheduledTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledTime"],
        message: "Scheduled time is required",
      });
    }

    if (!data.scheduledDate || !data.scheduledTime) {
      return;
    }

    const scheduledAt = new Date(`${data.scheduledDate}T${data.scheduledTime}`);

    if (Number.isNaN(scheduledAt.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledDate"],
        message: "Enter a valid schedule date and time",
      });
      return;
    }

    if (scheduledAt <= new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledDate"],
        message: "Schedule must be set to a future date and time",
      });
    }
  });

type BroadcastFormValues = z.infer<typeof broadcastSchema>;

interface CreateNewBroadcastProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

const CreateNewBroadcast = ({
  open,
  onOpenChange,
  onSuccess,
}: CreateNewBroadcastProps) => {
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successTitle, setSuccessTitle] = useState("");
  const [dateInputType, setDateInputType] = useState<"text" | "date">("text");
  const [timeInputType, setTimeInputType] = useState<"text" | "time">("text");

  const form = useForm<BroadcastFormValues>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: {
      title: "",
      message: "",
      channels: ["IN_APP"],
      isScheduled: false,
      scheduledDate: "",
      scheduledTime: "",
    },
  });

  const isScheduled = form.watch("isScheduled");
  const scheduledDate = form.watch("scheduledDate");
  const scheduledTime = form.watch("scheduledTime");

  useEffect(() => {
    setDateInputType(scheduledDate ? "date" : "text");
  }, [scheduledDate]);

  useEffect(() => {
    setTimeInputType(scheduledTime ? "time" : "text");
  }, [scheduledTime]);

  const onBroadcast = async (data: BroadcastFormValues, isDraft: boolean) => {
    try {
      setLoading(true);

      // Combine date and time to ISO if needed
      let scheduledAt = null;
      if (data.isScheduled && data.scheduledDate && data.scheduledTime) {
        scheduledAt = new Date(
          `${data.scheduledDate}T${data.scheduledTime}`,
        ).toISOString();
      }

      await notificationService.createBroadcast({
        title: data.title,
        message: data.message,
        scheduledAt,
        channel: data.channels.join(","),
        type: "BROADCAST",
        targetGroups: [],
        targetUsers: [],
        targetUserId: "",
        draft: isDraft,
      });
      if (isDraft) {
        setSuccessTitle("Broadcast draft saved");
      } else {
        setSuccessTitle(scheduledAt ? "Broadcast scheduled" : "Broadcast submitted");
      }
      setShowSuccess(true);
      form.reset();
      setDateInputType("text");
      setTimeInputType("text");
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || "Failed to create broadcast");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: BroadcastFormValues) => onBroadcast(data, false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-[652px] p-0 overflow-hidden bg-white gap-0 rounded-[28px] max-h-[90vh] overflow-y-auto border-0"
      >
        <div className="px-8 py-9">
          <div className="flex items-start justify-between mb-10">
            <div>
              <DialogTitle className="text-[22px] font-semibold text-[#151B28] mb-2 leading-none tracking-[-0.02em]">
                Send New Broadcast
              </DialogTitle>
              <DialogDescription className="text-[14px] text-[#4E7397] leading-none">
                Fill details to send broadcast message
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button className="h-14 w-14 rounded-[16px] bg-[#E8EDF5] text-[#193F7F] flex items-center justify-center hover:bg-[#DDE5F0] transition-colors shrink-0">
                <X className="h-6 w-6" strokeWidth={1.5} />
              </button>
            </DialogClose>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-7">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#94A3B8] font-medium text-[13px] block mb-2">
                      Title
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Title"
                        className="h-[52px] rounded-[10px] border-[#DCE5F0] text-[#2A3140] px-4 text-[15px] font-normal placeholder:text-[#2A3140] focus-visible:ring-1 focus-visible:ring-[#193F7F] focus-visible:border-[#193F7F]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#94A3B8] font-medium text-[13px] block mb-2">
                      Message Body
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Message here..."
                        className="min-h-[146px] rounded-[10px] resize-none border-[#DCE5F0] text-[#2A3140] px-4 py-4 text-[15px] leading-[1.55] font-normal placeholder:text-[#2A3140] focus-visible:ring-1 focus-visible:ring-[#193F7F] focus-visible:border-[#193F7F]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="channels"
                render={({ field }) => (
                  <fieldset>
                    <legend className="text-[#94A3B8] font-medium text-[13px] mb-3">
                      Delivery channels
                    </legend>
                    <div className="flex flex-wrap gap-x-6 gap-y-3">
                      {broadcastChannels.map(({ value, label }) => (
                        <label key={value} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={field.value.includes(value)}
                            onChange={(event) => {
                              field.onChange(
                                event.target.checked
                                  ? [...field.value, value]
                                  : field.value.filter((channel) => channel !== value),
                              );
                            }}
                            className="h-5 w-5 accent-[#193F7F]"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                    <FormMessage className="mt-2" />
                  </fieldset>
                )}
              />

              <div className="h-px bg-[#E9EEF5]" />

              <div className="space-y-6">


                <div>
                  <label className="text-[#94A3B8] font-medium text-[13px] block mb-4">
                    Broadcast Channel
                  </label>
                  <FormField
                    control={form.control}
                    name="isScheduled"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-3 space-y-0 mb-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="rounded-[6px] data-[state=checked]:bg-[#193F7F] data-[state=checked]:border-[#193F7F] border-[#C3D0DF] h-5 w-5"
                          />
                        </FormControl>
                        <FormLabel className="text-[15px] font-medium text-[#2A3140] cursor-pointer">
                          Schedule Send
                        </FormLabel>
                      </FormItem>
                    )}
                  />

                  {isScheduled && (
                    <div className="flex items-center gap-4">
                      <FormField
                        control={form.control}
                        name="scheduledDate"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#4E7397]" />
                                <Input
                                  {...field}
                                  type={dateInputType}
                                  placeholder="Select Date"
                                  onFocus={() => setDateInputType("date")}
                                  onBlur={() =>
                                    setDateInputType(
                                      field.value ? "date" : "text",
                                    )
                                  }
                                  className="h-14 pl-12 rounded-[10px] border-[#DCE5F0] text-[#2A3140] text-[15px] block placeholder:text-[#2A3140] focus-visible:ring-1 focus-visible:ring-[#193F7F] focus-visible:border-[#193F7F]"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="scheduledTime"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <div className="relative">
                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#4E7397]" />
                                <Input
                                  {...field}
                                  type={timeInputType}
                                  placeholder="Select Time"
                                  onFocus={() => setTimeInputType("time")}
                                  onBlur={() =>
                                    setTimeInputType(
                                      field.value ? "time" : "text",
                                    )
                                  }
                                  className="h-14 pl-12 rounded-[10px] border-[#DCE5F0] text-[#2A3140] text-[15px] block placeholder:text-[#2A3140] focus-visible:ring-1 focus-visible:ring-[#193F7F] focus-visible:border-[#193F7F]"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-10 flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full px-8 h-10 min-w-[136px] bg-[#E7EDF6] text-[#1F2937] hover:bg-[#DDE5F0] shadow-none font-medium text-[15px]"
                  disabled={loading}
                  onClick={form.handleSubmit((data) => onBroadcast(data, true))}
                >
                  Save Draft
                </Button>
                <Button
                  isLoading={loading}
                  type="submit"
                  className="rounded-full px-8 h-10 min-w-[170px] bg-[#193F7F] text-white hover:bg-[#132A55] shadow-none font-medium text-[15px]"
                >
                  {isScheduled ? "Schedule Broadcast" : "Send Broadcast"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>

      <SuccessModal
        open={showSuccess}
        onOpenChange={setShowSuccess}
        title={successTitle}
        description="You can find this announcement in Broadcast History."
        onDone={() => {
          setShowSuccess(false);
          onOpenChange?.(false);
          onSuccess?.();
        }}
      />
    </Dialog>
  );
};

export default CreateNewBroadcast;
