import { AxiosResponse } from "axios";
import { ETokenProfile } from "@/types/common";
import {
  ETokenProfilesRequest,
  ManualRegistrationRequest,
  RegistrationDecision,
} from "@/types/request";
import {
  ManualRegistrationPage,
  ManualRegistrationResponse,
  ETokenProfilePage,
  ETokenResponse,
  ETokenSummary,
} from "@/types/response";
import { apiService } from "./api";

const endpoint = "/api/v1/admin/etoken-profiles";

const registrations = "/api/v1/admin/etoken/manual-registrations";

class ETokenService {
  getRegistrations(
    params: ManualRegistrationRequest,
    signal: AbortSignal,
  ): Promise<
    AxiosResponse<ManualRegistrationResponse<ManualRegistrationPage>>
  > {
    return apiService.get("base", registrations, params, { signal });
  }
  getRegistration(
    id: string,
    signal: AbortSignal,
  ): Promise<AxiosResponse<ManualRegistrationResponse>> {
    return apiService.get(
      "base",
      registrations + "/" + encodeURIComponent(id),
      undefined,
      { signal },
    );
  }
  getDocument(
    id: string,
    kind: "selfie" | "signature",
    signal: AbortSignal,
  ): Promise<AxiosResponse<Blob>> {
    return apiService.get(
      "base",
      registrations + "/" + encodeURIComponent(id) + "/" + kind,
      { responseType: "blob" },
      { responseType: "blob", signal },
    );
  }
  reviewRegistration(
    id: string,
    decision: RegistrationDecision,
  ): Promise<AxiosResponse<ManualRegistrationResponse>> {
    return apiService.post(
      "base",
      registrations + "/" + encodeURIComponent(id) + "/" + decision.action,
      { remarks: decision.remarks },
    );
  }

  getProfiles(
    params: ETokenProfilesRequest,
    signal?: AbortSignal,
  ): Promise<AxiosResponse<ETokenResponse<ETokenProfilePage>>> {
    return apiService.get("base", endpoint, params, { signal });
  }

  getSummary(
    branchCode: string,
    signal?: AbortSignal,
  ): Promise<AxiosResponse<ETokenResponse<ETokenSummary>>> {
    return apiService.get(
      "base",
      endpoint + "/summary",
      branchCode ? { branchCode } : {},
      { signal },
    );
  }

  getProfile(
    tokenId: string,
  ): Promise<AxiosResponse<ETokenResponse<ETokenProfile>>> {
    return apiService.get("base", endpoint + "/" + encodeURIComponent(tokenId));
  }
}

export const etokenService = new ETokenService();
