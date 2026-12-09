import { http } from "@/lib/http/http-client";
import { AdminAttribute, AdminAttributeValue, AdminAttributeValueCreateRequest } from "../../types/product-admin.type";

export const attributeService = {
  // Danh sách các attribute đang có
  getAttributes: () =>
  http.get<AdminAttribute[]>('/mgmt/attributes'),

  addAttributeValue: (attributeId: number, payload: AdminAttributeValueCreateRequest) =>
    http.post<AdminAttributeValue>(`/mgmt/attributes/${attributeId}/values`, payload),

  createAttribute: (data: { name: string }) =>
  http.post<AdminAttribute>('/mgmt/attributes', data),

  };
