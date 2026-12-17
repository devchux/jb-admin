import {
  ManualRegistration,
  AppUser,
  ETokenProfile,
  AuditLog,
  GeneratedReport,
  Notification,
  BroadcastHistoryRecord,
  ReportPreviewRow,
  SupportTicket,
  Transaction,
  User,
  RegisteredAppUser,
  DeviceRegistration,
  AccountCreation,
  ApprovalStatus,
  Approval,
  ApprovalType,
  ApprovalWorkflowState,
} from "./common";

export type PaginatedResponse<T> = {
  totalElements: number;
  totalPages: number;
  pageable: {
    pageNumber: number;
    pageSize: number;
    paged: boolean;
    offset: number;
    sort: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    unpaged: boolean;
  };
  size: number;
  content: T[];
  number: number;
  sort: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
};

export type LoginResponse = {
  status: string;
  message: string;
  data: {
    user: User;
    access_token: string;
    expires_in: number;
    refresh_expires_in: number;
    refresh_token: string;
    token_type: string;
    "not-before-policy": number;
    session_state: string;
    scope: string;
  };
};

export type BroadcastHistoryResponse = PaginatedResponse<BroadcastHistoryRecord>;

export type NotificationListResponse = PaginatedResponse<Notification>;

export type GeneratedReportListResponse = PaginatedResponse<GeneratedReport>;

export type UserListResponse = PaginatedResponse<User>;

export type AppUserListResponse = PaginatedResponse<AppUser>;

export type RegisteredAppUserListResponse =
  PaginatedResponse<RegisteredAppUser>;

export type DeviceRegistrationListResponse =
  PaginatedResponse<DeviceRegistration>;

export type AccountCreationListResponse = PaginatedResponse<AccountCreation>;

export type AuditLogListResponse = PaginatedResponse<AuditLog>;

export type TransactionListResponse = PaginatedResponse<Transaction>;

export type SupportTicketListResponse = PaginatedResponse<SupportTicket>;

export type DashboardSummaryResponse = {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalTransactions: number;
  totalTransactionAmount: number;
  totalInflows: number;
  totalOutflows: number;
};

export type ChartResponse = {
  labels: string[];
  inflows: number[];
  outflows: number[];
};

export type AppUserMetricsResponse = {
  totalRegisteredUsers: number;
  newEnrollmentsToday: number;
  activeUsersToday: number;
  failedEnrollmentAttempts: number;
  failedLoginAttempts: number;
  lockedProfiles: number;
};

export type TransactionMetricsResponse = {
  totalTransactions: number;
  totalTransactionValue: number;
  successRate: number;
  failedTransactions: number;
  pendingTransactions: number;
  reversedTransactions?: number;
};

export type BillPaymentSummaryResponse = {
  totalBillPayments: number;
  totalValue: number;
  successful: number;
  failed: number;
  pending: number;
  reversed: number;
  successRate: number;
};

export type OperationsSummaryItem = {
  service: string;
  label: string;
  totalTransactions: number;
  totalValue: number;
  successful: number;
  failed: number;
  pending: number;
  reversed: number;
  successRate: number;
};

export type OperationsSummaryResponse = {
  items: OperationsSummaryItem[];
};

export type TransactionStatusDistributionItem = {
  status: string;
  count: number;
  percentage: number;
};

export type TransactionStatusDistributionResponse = {
  totalTransactions: number;
  statuses: TransactionStatusDistributionItem[];
};

export type AdminAccessMetricsResponse = {
  totalAdminUsers: number;
  activeAdminUsers: number;
  activePercentage: number;
  inactiveAdminUsers: number;
  lockedAccounts: number;
  pendingFirstLogin: number;
  passwordResetRequired: number;
  noRecentLogin: number;
};

export type BroadcastMetricsResponse = {
  totalBroadcasts: number;
  scheduled: number;
  sent: number;
  draft: number;
  failed: number;
};

export type ReportPreviewResponse = {
  reportType: string;
  reportName: string;
  dateRange: string;
  serviceType: string;
  statusFilter: string;
  totalRows: number;
  sampleSize: number;
  rows: ReportPreviewRow[];
};

export type ApprovalRcommendationData = {
  firstName: string;
  lastName: string;
  bvn: string;
  email: string;
  phoneNumber: string;
  files: string[];
};

export type ApprovalRecommendationResponse = {
  approvalRequestId: string;
  approvalType: ApprovalType;
  corporateName: string;
  newData: ApprovalRcommendationData;
  oldData: ApprovalRcommendationData | object;
  initiator: {
    name: string;
    email: string;
    phoneNumber: string;
  };
  approvalStatus: ApprovalStatus;
  workflowState: ApprovalWorkflowState;
  requestedAt: string;
  createdAt: string;
  updatedAt: string;
  actionHistory: {
    actorName: string;
    actorRole: string;
    action: string;
    comment: string;
    createdAt: string;
  }[];
};

export type ApprovalsListResponse = {
  items: Approval[];
  nextCursor: string | null;
};

export type ApprovalStatusResponse = {
  approvalRequestId: string;
  approvalStatus: ApprovalStatus;
  rejectionReason: string;
  timestamp: string;
};

export type ETokenSummary = {
  total: number;
  activeRetail: number;
  activeCorporate: number;
  pendingApproval: number;
  pendingApprovalRetail: number;
  pendingApprovalCorporate: number;
  locked: number;
  generatedAt: string;
};

export type ETokenProfilePage = {
  content: ETokenProfile[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  last: boolean;
};

export type ETokenResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
};

export type ManualRegistrationResponse<T = ManualRegistration> = {
  status: string;
  message: string;
  data: T;
};

export type ManualRegistrationPage = {
  content: ManualRegistration[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};
