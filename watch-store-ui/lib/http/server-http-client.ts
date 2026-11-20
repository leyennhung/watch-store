import 'server-only';

import { cookies } from 'next/headers';
import { ApiError, buildApiUrl } from './http-client';

type ApiEnvelope<T> = {
  code: number;
  message: string;
  data?: T;
};

export async function serverGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token')?.value;

  const response = await fetch(buildApiUrl(path), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...(accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : {}),
    },
    cache: 'no-store',
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
     console.error("[serverGet] API ERROR:", {
        url: buildApiUrl(path),
        status: response.status,
        statusText: response.statusText,
        body,
      });
    throw new ApiError(
      body?.message ?? `HTTP ${response.status}`,
      response.status,
      body?.code,
      body?.data,
    );
  }

  // Backend trả về ApiResponse<T>.
  if (
    body &&
    typeof body.code === 'number' &&
    typeof body.message === 'string'
  ) {
    const envelope = body as ApiEnvelope<T>;

    if (envelope.code < 200 || envelope.code >= 300) {
      throw new ApiError(
        envelope.message,
        response.status,
        envelope.code,
      );
    }

    return envelope.data as T;
  }

  // Backend trả về DTO trực tiếp.
  return body as T;
}