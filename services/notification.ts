import {
  CreateBroadcastNotificationRequest,
  PaginatedRequest,
} from "@/types/request";
import { apiService } from "./api";
import {
  BroadcastMetricsResponse,
  BroadcastHistoryResponse,
  NotificationListResponse,
} from "@/types/response";
import { AxiosResponse } from "axios";

class NotificationService {
  getAllNotifications(
    request: PaginatedRequest,
  ): Promise<AxiosResponse<NotificationListResponse>> {
    return apiService.get("base", "/api/admin/notifications", request);
  }

  getUserNotifications(
    userId: string,
    request: PaginatedRequest,
  ): Promise<AxiosResponse<NotificationListResponse>> {
    return apiService.get(
      "base",
      `/api/admin/notifications/user/${userId}`,
      request,
    );
  }

  createBroadcast(
    request: CreateBroadcastNotificationRequest,
  ): Promise<AxiosResponse<Notification>> {
    return apiService.post("base", "/api/admin/notifications/broadcast", request);
  }

  getBroadcastMetrics(): Promise<AxiosResponse<BroadcastMetricsResponse>> {
    return apiService.get("base", "/api/admin/notifications/broadcast/metrics");
  }

  getBroadcastList(
    request: PaginatedRequest,
  ): Promise<AxiosResponse<BroadcastHistoryResponse>> {
    return apiService.get(
      "base",
      "/api/admin/notifications/broadcast/list",
      request,
    );
  }
}

export const notificationService = new NotificationService();
