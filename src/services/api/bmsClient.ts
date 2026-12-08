/**
 * BMS Training Sandbox Connector (Seat T9001 — WanderLux Holidays)
 *
 * Follows the exact BMS storefront invariants without altering any Argon TAW UI:
 * 1. tenantId XOR Authorization: sends Authorization when a valid Bearer JWT is provided,
 *    otherwise strips Authorization and attaches tenantId (default: T9001).
 * 2. Envelope Unwrapping: unwraps standard BMS { message, data } responses to data.
 * 3. UIListRequest: always nests first & rows inside lazyLoadEvent.
 */

export type BmsServiceName = 'booking' | 'items' | 'ecom' | 'cms';

const bmsEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const BMS_CONFIG = {
  tenantId: bmsEnv['VITE_BMS_TENANT_ID'] || 'T9001',
  urls: {
    booking: bmsEnv['VITE_BMS_BOOKING_API_URL'] || 'https://api-training-booking.eszes.in',
    items: bmsEnv['VITE_BMS_ITEMS_API_URL'] || 'https://api-training-items.eszes.in',
    ecom: bmsEnv['VITE_BMS_ECOM_API_URL'] || 'https://api-training-ecom.eszes.in',
    cms: bmsEnv['VITE_BMS_CMS_API_URL'] || 'https://api-training-cms.eszes.in',
  },
} as const;

export function buildBmsHeaders(bearerToken?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const trimmed = bearerToken?.trim() ?? '';
  if (trimmed.length > 0) {
    headers['Authorization'] = trimmed.toLowerCase().startsWith('bearer ')
      ? trimmed
      : `Bearer ${trimmed}`;
  } else {
    headers['tenantId'] = BMS_CONFIG.tenantId;
  }

  return headers;
}

function unwrapEnvelope<T>(payload: unknown): T {
  if (
    payload !== null &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    'message' in payload &&
    'data' in payload
  ) {
    return (payload as { message: string; data: T }).data;
  }
  return payload as T;
}

export async function bmsRequest<T>(
  service: BmsServiceName,
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    bearerToken?: string | null;
  } = {}
): Promise<T> {
  const { method = 'GET', body, bearerToken } = options;
  const baseUrl = BMS_CONFIG.urls[service];
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: buildBmsHeaders(bearerToken),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(`BMS ${service} ${method} ${path} failed with HTTP ${res.status}`);
  }

  const json = await res.json();
  return unwrapEnvelope<T>(json);
}

/** Check if a BMS microservice is UP (GET /q/health) */
export function checkBmsHealth(service: BmsServiceName) {
  return bmsRequest<{ status: string; checks?: unknown[] }>(service, '/q/health');
}

/** Day 1 Lab: Query products using UIListRequest (first & rows inside lazyLoadEvent) */
export function listBmsProducts(
  first = 0,
  rows = 25,
  bearerToken?: string | null
) {
  return bmsRequest<unknown>('items', '/product/list/all', {
    method: 'POST',
    bearerToken,
    body: {
      lazyLoadEvent: { first, rows },
    },
  });
}

/** Day 6 Lab: Storefront search on bms-ecom */
export function searchBmsStorefront(
  payload: Record<string, unknown>,
  bearerToken?: string | null
) {
  return bmsRequest<unknown>('ecom', '/storefront/search', {
    method: 'POST',
    bearerToken,
    body: payload,
  });
}

/** Days 4-5 Lab: Submit a SurveyJS form to bms-cms portal */
export function submitCmsForm(
  formId: string,
  submissionData: Record<string, unknown>,
  bearerToken?: string | null
) {
  return bmsRequest<unknown>('cms', `/portal/forms/${encodeURIComponent(formId)}/submissions`, {
    method: 'POST',
    bearerToken,
    body: submissionData,
  });
}
