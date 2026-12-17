import {
  ManualRegistrationStatus,
  AppImageCategory,
  ApprovalStatus,
  ApprovalType,
  ApprovalWorkflowState,
  CheckerApprovalRecommendationAction,
  MakerApprovalRecommendationAction,
} from "./common";

export type LoginRequest = {
  username: string;
  password: string;
};

export type RefreshTokenRequest = {
  refreshToken: string;
};

export type ForgotPasswordRequest = {
  username: string;
};

export type ResetPasswordRequest = {
  userId: string;
  password: string;
  otp: string;
};

export type PaginatedRequest = {
  page: number;
  size: number;
  sortBy?: string;
  search?: string;
};

export type AccountActivityDateRequest = {
  dateFilter?:
    | "TODAY"
    | "YESTERDAY"
    | "LAST_7_DAYS"
    | "LAST_30_DAYS"
    | "THIS_MONTH"
    | "CUSTOM_RANGE";
  startDate?: string;
  endDate?: string;
};

export type AccountActivityListRequest = AccountActivityDateRequest & {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: "ASC" | "DESC";
};

export type TransactionListRequest = PaginatedRequest & {
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
};

export type TransactionMetricsRequest = {
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  service?: string;
  status?: string;
};

export type BillPaymentMetricsRequest = {
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
  status?: string;
};

export type OperationsSummaryRequest = {
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
};

export type TransactionStatusDistributionRequest = {
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  service?: string;
};

export type AdminAccessMetricsRequest = {
  noRecentLoginCutoff?: string;
};

export type ReportRequest = {
  reportType: string;
  dateRange: string;
  startDate?: string | null;
  endDate?: string | null;
  serviceType: string;
  statusFilter: string;
  format: string;
};

export type CreateBroadcastNotificationRequest = {
  title: string;
  message: string;
  scheduledAt: string | null;
  type: "BROADCAST" | "GROUP";
  targetGroups: string[];
  targetUsers: string[];
  targetUserId: string;
  draft: boolean;
  channel?: string;
};

export type CreateUserRequest = {
  email: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  roleId: string;
  permissionNames: string[];
};

export type ChangePasswordRequest = {
  oldPassword: string;
  newPassword: string;
};

export type CreateRoleRequest = {
  name: string;
  description: string;
  permissionNames: string[];
};

export type SupportTicketRequest = PaginatedRequest & {
  status?: string;
};

export type RecordMakerApprovalRecommendationRequest = {
  action: (typeof MakerApprovalRecommendationAction)[keyof typeof MakerApprovalRecommendationAction];
  comment: string;
};

export type RecordCheckerApprovalRecommendationRequest = {
  action: (typeof CheckerApprovalRecommendationAction)[keyof typeof CheckerApprovalRecommendationAction];
  comment: string;
};

export type ApprovalListParams = {
  approvalStatus?: ApprovalStatus;
  approvalType?: ApprovalType;
  workflowState?: ApprovalWorkflowState;
  corporateName?: string;
  requestedFrom?: Date;
  requestedTo?: Date;
  limit?: number;
  cursor?: string;
}

export type AppImageListParams = {
  category?: (typeof AppImageCategory)[keyof typeof AppImageCategory];
  active?: "true" | "false";
}

export type ETokenProfilesRequest = PaginatedRequest & {
  branchCode?: string;
  type?: string;
  status?: string;
};

export type ManualRegistrationRequest = Pick<PaginatedRequest, "page" | "size"> & {
  status: ManualRegistrationStatus;
};

export type RegistrationDecision =
  | { action: "approve"; remarks?: string }
  | { action: "reject"; remarks: string };
