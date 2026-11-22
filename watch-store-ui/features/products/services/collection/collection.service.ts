import { http } from "@/lib/http/http-client";
import { Collection } from "@/types/watch";
import { AdminCollection, AdminCollectionRequest } from "../../types/product-admin.type";

export const collectionService = {
  getCollections: () =>
      http.get<Collection[]>('/collections/active'),

  getAllCollections: () =>
    http.get<AdminCollection[]>('/collections'),
  // GET /api/v1/collections/{id}
  getCollectionById: (id: number) =>
    http.get<AdminCollection>(`/collections/${id}`),

  // POST /api/v1/collections
  createCollection: (payload: AdminCollectionRequest) =>
    http.post<AdminCollection>('/collections', payload),

  // PUT /api/v1/collections/{id}
  updateCollection: (id: number, payload: AdminCollectionRequest) =>
    http.put<AdminCollection>( `/collections/${id}`, payload),

  // DELETE /api/v1/collections/{id}
  deleteCollection: (id: number) =>
    http.delete<void>(`/collections/${id}`),
};