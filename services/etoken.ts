import { AxiosResponse } from "axios";
import { ETokenProfile } from "@/types/common";
import { ETokenProfilesRequest } from "@/types/request";
import {
  ETokenProfilePage,
  ETokenResponse,
  ETokenSummary,
} from "@/types/response";
import { apiService } from "./api";

const endpoint = "/api/v1/admin/etoken-profiles";

class ETokenService {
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
