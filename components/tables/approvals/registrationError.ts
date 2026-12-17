import { isAxiosError } from "axios";

export function registrationError(error: unknown): string {
  if (!isAxiosError(error))
    return error instanceof Error
      ? error.message
      : "Unable to process this request.";
  const response = error.response;
  if (response?.status === 403)
    return "You do not have permission for this action.";
  if (response?.status === 401)
    return "Your session has expired. Please sign in again.";
  return (
    response?.data?.originalError?.message ||
    response?.data?.message ||
    response?.data?.error ||
    "Unable to process this request. Please try again."
  );
}
