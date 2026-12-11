import { AxiosResponse } from "axios";
import { apiService } from "./api";
import { Permission, Role } from "@/types/common";
import { CreateRoleRequest } from "@/types/request";
import { useStore } from "@/store";

class RoleService {
  getRoles(params?: Record<string, string>): Promise<AxiosResponse<Role[]>> {
    return apiService.get("base", "/api/admin/roles", params);
  }

  getPermissions(): Promise<AxiosResponse<Permission[]>> {
    return apiService.get("base", "/api/admin/roles/permissions");
  }

  createRole(data: CreateRoleRequest) {
    const adminId = useStore.getState().user.id;
    return apiService.post("base", "/api/admin/roles", {
      ...data,
      createdBy: adminId,
    });
  }

  setRoleActive(id: string, active: boolean) {
    return apiService.put(
      "base",
      `/api/admin/roles/${encodeURIComponent(id)}/${active ? "activate" : "deactivate"}`,
    );
  }

  updateRole(id: string, data: CreateRoleRequest) {
    const adminId = useStore.getState().user.id;
    return apiService.put("base", `/api/admin/roles/${id}`, {
      ...data,
      lastModifiedBy: adminId,
    });
  }
}

export const roleService = new RoleService();
