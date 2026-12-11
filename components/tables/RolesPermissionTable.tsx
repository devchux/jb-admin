"use client";
import { TableActionPopover } from "@/components/ui/table-action-popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEffect, useState } from "react";
import { UserPlus, FunnelIcon } from "lucide-react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import { Role } from "@/types/common";
import { roleService } from "@/services/role";
import { useDebounce } from "react-use";
import CreateRole from "../modals/CreateRole";
import LoadingIndicator from "../LoadingIndicator";
import { usePermissions } from "@/hooks/use-permissions";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { toast } from "sonner";
import { AxiosError } from "axios";

const RolesPermissionsTable = () => {
  const { hasPermission, hasAnyPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [initialSearchTerm, setInitialSearchTerm] = useState("");
  const [tab, setTab] = useState("all");
  const [detailsRole, setDetailsRole] = useState<Role | null>(null);
  const [statusRole, setStatusRole] = useState<Role | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [revision, setRevision] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState("Select filter");
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [showMorePremissions, setShowMorePermissions] = useState<string[]>([]);

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  useDebounce(
    () => {
      setSearchTerm(initialSearchTerm.trim());
    },
    2000,
    [initialSearchTerm],
  );

  const includesShowMorePermissions = (roleId: string) =>
    showMorePremissions.includes(roleId);

  const onShowMorePermissions = (roleId: string) => {
    const p = showMorePremissions.find((id) => id === roleId);
    if (p) {
      setShowMorePermissions((ids) => ids.filter((id) => id !== p));
      return;
    }
    setShowMorePermissions((ids) => [...ids, roleId]);
  };

  const toggleCreateRoleModal = (value: boolean) => {
    setOpen(value);
    if (!value) setSelectedRole(null);
  };

  const refreshRoles = (updatedRole?: Partial<Role> & Pick<Role, "id">) => {
    if (updatedRole) {
      setRoles((currentRoles) =>
        currentRoles.map((role) =>
          role.id === updatedRole.id ? { ...role, ...updatedRole } : role,
        ),
      );
    }
    setRevision((value) => value + 1);
  };

  const changeRoleStatus = async () => {
    if (!statusRole || savingStatus || !hasPermission("role:update")) return;
    const active = !statusRole.active;
    setSavingStatus(true);
    try {
      await roleService.setRoleActive(statusRole.id, active);
      setStatusRole(null);
      refreshRoles({ id: statusRole.id, active });
      toast.success(active ? "Role activated" : "Role deactivated");
    } catch (err) {
      const error = err as AxiosError<{ error?: string }>;
      toast.error(error.response?.data?.error ||
        (active ? "Failed to activate role" : "Failed to deactivate role"));
    } finally {
      setSavingStatus(false);
    }
  };

  useEffect(() => {
    let current = true;
    const params: Record<string, string> = {};
    if (searchTerm) params.search = searchTerm;
    setLoading(true);
    roleService.getRoles(params)
      .then(({ data }) => {
        if (current) setRoles(data);
      })
      .catch(() => {
        if (current) toast.error("Failed to load roles");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [searchTerm, revision]);

  const visibleRoles = roles.filter((role) => {
    if (tab === "active" || selectedFilter === "Active") return role.active;
    if (selectedFilter === "Inactive") return !role.active;
    return true;
  });

  return (
    <div className="w-full min-h-screen">
      {loading && <LoadingIndicator />}
      {/* Main Content */}
      {/* <div className="px-4 sm:px-6 lg:px-8 py-8"> */}
      <div className="">
        <div>
          {/* Header with title indicator */}
          <div className="flex items-center mb-6">
            <div className="w-3 h-8 bg-[#193F7F] rounded-full mr-3"></div>
            <h1 className="text-xl font-semibold text-gray-900">
              Roles and Permissions
            </h1>
          </div>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList aria-label="Roles">
              <TabsTrigger value="all">All Roles</TabsTrigger>
              <TabsTrigger value="active">Active Roles</TabsTrigger>
            </TabsList>
            <TabsContent value={tab}>
              {/* Header Section */}
              <div className="flex w-full justify-between items-center my-10">
                <div className="flex items-center flex-2/4 h-5 bg-white p-4  pr-4 py-6 mr-8 border border-[#EEEEEE] rounded-full ">
                  <MagnifyingGlassIcon className="w-6 h-6 text-[#dddddd]" />
                  <div className=" h-9.5 pl-4 border-[#dddddd] border-r"></div>
                  <input
                    placeholder="Search by name"
                    value={initialSearchTerm}
                    onChange={(e) => setInitialSearchTerm(e.target.value)}
                    aria-label="Search roles by name"
                    className=" flex flex-1 pl-6 text-sm focus:outline-none focus:border-transparent"
                  />
                </div>

                {tab === "all" && (
                  <div className="flex w-full items-center flex-1/4 h-5 bg-white p-4  pr-4 py-6 mr-8 border border-[#EEEEEE] rounded-full">
                    <div className="flex flex-1 items-center space-x-2">
                      <span className="text-xs text-[#dddddd] flex flex-row items-center">
                        Filter by
                        <FunnelIcon className="w-4 h-4 ml-1 text-[#dddddd]" />{" "}
                      </span>
                      <div className=" h-9.5 pl-2 border-[#dddddd] border-r"></div>
                      <select
                        aria-label="Filter roles by status"
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                        className="bg-white  w-full flex-3/5  rounded-lg px-3 py-2 text-sm  outline-none appearance-none pr-8"
                      >
                        <option>Select filter</option>
                        <option>Active</option>
                        <option>Inactive</option>
                      </select>
                    </div>
                  </div>
                )}

                {hasPermission("role:create") && (
                  <button
                    onClick={() => setOpen(true)}
                    className=" bg-[#193F7F]   text-center  text-white px-4 py-3 text-sm rounded-full  transition-colors flex items-center space-x-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Add New Role</span>
                  </button>
                )}
              </div>

              {/* Users Table */}
              <div className=" rounded-lg">
                <div>
                  <Table className="w-full">
                    <TableHeader className="bg-[#F7F8FA] border-b border-[#EEEEEE]">
                      <TableRow>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          S/N
                        </TableHead>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          Role Name
                        </TableHead>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          Role Description
                        </TableHead>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          Permissions
                        </TableHead>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          Status
                        </TableHead>
                        <TableHead className="px-6 py-4 text-left text-xs font-medium text-[#9C9C9C] uppercase tracking-wider">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="bg-white divide-y divide-gray-200">
                      {!loading && visibleRoles.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="py-8 text-center">
                            No roles found
                          </TableCell>
                        </TableRow>
                      )}
                      {visibleRoles.map((role, index) => (
                        <TableRow
                          key={role.id}
                          className="hover:bg-gray-50 transition-colors duration-150"
                        >
                          <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1}
                          </TableCell>
                          <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {role.name}
                          </TableCell>
                          <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {role.description}
                          </TableCell>
                          <TableCell className="px-6 py-4 whitespace-normal text-xs text-[#193F7F]">
                            <div className="flex gap-2 flex-wrap items-center">
                              {includesShowMorePermissions(role.id) ? (
                                role.permissions.map((p) => (
                                  <Badge variant="secondary" key={p}>
                                    {p}
                                  </Badge>
                                ))
                              ) : (
                                <Badge variant="secondary">
                                  {role.permissions[0]}
                                </Badge>
                              )}
                              {"   "}
                              {role.permissions.length > 1 ? (
                                <>
                                  <span
                                    className="text-xs text-[#67787F] ml-1 cursor-pointer"
                                    onClick={() => onShowMorePermissions(role.id)}
                                  >
                                    {includesShowMorePermissions(role.id) ? (
                                      "Less"
                                    ) : (
                                      <>+ {role.permissions.length - 1} More</>
                                    )}
                                  </span>
                                </>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                role.active
                                  ? "bg-green-100 text-green-800"
                                  : "bg-[#FFD9E0] text-[#f40000]"
                              }`}
                            >
                              {role.active ? "Active" : "Inactive"}
                            </span>
                          </TableCell>
                          <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 relative">
                            {hasAnyPermission(["role:read", "role:update", "role:delete"]) && (
                              <TableActionPopover
                                open={showDropdown === role.id}
                                onOpenChange={(open) =>
                                  setShowDropdown(open ? role.id : null)
                                }
                              >
                                {hasPermission("role:read") && (
                                  <button
                                    onClick={() => {
                                      setShowDropdown(null);
                                      setDetailsRole(role);
                                    }}
                                    className="block w-full px-4 py-2 text-left text-sm hover:bg-muted"
                                  >
                                    View Role Details
                                  </button>
                                )}
                                {hasPermission("role:update") && (
                                  <button
                                    onClick={() => {
                                      setShowDropdown(null);
                                      setSelectedRole(role);
                                      setOpen(true);
                                    }}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                                  >
                                    Edit Role Details
                                  </button>
                                )}
                                {hasPermission("role:update") && (
                                  <button
                                    onClick={() => {
                                      setShowDropdown(null);
                                      setStatusRole(role);
                                    }}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                                  >
                                    {role.active ? "Deactivate" : "Activate"} Role
                                  </button>
                                )}
                              </TableActionPopover>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={!!detailsRole} onOpenChange={(value) => !value && setDetailsRole(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle>Role Details</DialogTitle>
          <DialogDescription>{detailsRole?.name}</DialogDescription>
          <dl className="grid gap-4 text-sm">
            <div>
              <dt className="font-medium">Description</dt>
              <dd>{detailsRole?.description || "No description"}</dd>
            </div>
            <div>
              <dt className="font-medium">Status</dt>
              <dd>{detailsRole?.active ? "Active" : "Inactive"}</dd>
            </div>
            <div>
              <dt className="font-medium">Permissions</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {detailsRole?.permissions.length
                  ? detailsRole.permissions.map((permission) => (
                      <Badge key={permission} variant="secondary">{permission}</Badge>
                    ))
                  : "No permissions assigned"}
              </dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!statusRole}
        onOpenChange={(value) => {
          if (!value && !savingStatus) setStatusRole(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{statusRole?.active ? "Deactivate" : "Activate"} Role</DialogTitle>
          <DialogDescription>
            Are you sure you want to {statusRole?.active ? "deactivate" : "activate"} {statusRole?.name}?
          </DialogDescription>
          <div className="flex justify-end gap-3">
            <Button variant="outline" disabled={savingStatus} onClick={() => setStatusRole(null)}>
              Cancel
            </Button>
            <Button isLoading={savingStatus} onClick={changeRoleStatus}>
              {statusRole?.active ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {hasAnyPermission(["role:create", "role:update"]) && (
        <CreateRole
          open={open}
          onOpenChange={toggleCreateRoleModal}
          role={selectedRole}
          onSaved={refreshRoles}
        />
      )}
    </div>
  );
};

export default RolesPermissionsTable;
