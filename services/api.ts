/**
 * istnext API Client
 *
 * Maps both the Cloudflare Worker Edge API (api.rednexie.workers.dev)
 * and the Bun/Elysia Origin Gateway (gateway.istnext.com.tr).
 *
 * Note: The backend security middleware requires `Accept: application/json`
 * on all `/api/v1/` requests (requests with wildcard or missing Accept headers are dropped with 204).
 */

export const EDGE_API_BASE =
  process.env.EXPO_PUBLIC_EDGE_API_BASE || 'https://api.rednexie.workers.dev/api/v1';

export const GATEWAY_API_BASE =
  process.env.EXPO_PUBLIC_GATEWAY_API_BASE || 'https://gateway.istnext.com.tr/api/v1';

const JSON_HEADERS: Record<string, string> = {
  Accept: 'application/json',
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...JSON_HEADERS,
      ...(init?.headers || {}),
    },
  });

  if (response.status === 204) {
    throw new Error('Request blocked or empty response (HTTP 204).');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (data && (data.error?.message || data.error)) ||
      `HTTP ${ response.status } ${ response.statusText } `;
    throw new Error(String(message));
  }

  return data as T;
}

// ============================================================================
// Types
// ============================================================================

export interface HealthResponse {
  status: string;
  timestamp: string;
  fleetSize?: number;
}

export interface VehicleRecord {
  doorNo: string;
  plate: string;
  operator: number | string;
  garage: number | string;
  time: string;
  lng: number;
  lat: number;
  speed: number;
  specs: {
    operatorType: number | string;
    model: string;
    capacity: number | string;
    features: unknown;
    dataSnapshotTimestamp?: number;
  } | null;
}

export interface VehicleTaskTokenResponse {
  token: string;
  image: string;
  rateLimit?: {
    remaining: number;
    limit: number;
    resetAfterSec: number;
  };
}

export interface VehicleTaskControlResponse {
  task: Record<string, unknown>[];
  vehicle: Record<string, unknown>;
  rateLimit?: {
    remaining: number;
    limit: number;
    resetAfterSec: number;
  };
}

export interface LineInfo {
  code: string;
  name: string;
  fullName?: string;
  tariff?: string;
  region?: string;
  isActive?: boolean;
  tripDuration?: number;
  routeLength?: number;
}

export interface LocationResolveResponse {
  lat: number;
  lng: number;
  location: string | null;
  provider: string | null;
}

// ============================================================================
// 1. System & Home (/app)
// ============================================================================

export const getHealth = () => requestJson<HealthResponse>(`${ EDGE_API_BASE }/health`);

export const getDams = () => requestJson<unknown[]>(`${EDGE_API_BASE}/dams`);

export const getMainAnnouncements = () =>
  requestJson<unknown[]>(`${EDGE_API_BASE}/announcements/main`);

export const getAnnouncements = () =>
  requestJson<unknown[]>(`${EDGE_API_BASE}/announcements/`);

export const getSoapAnnouncements = () =>
  requestJson<unknown[]>(`${EDGE_API_BASE}/announcements/soap`);

// ============================================================================
// 2. Journey — Stops & Lines (/app/yolculuk)
// ============================================================================

export const searchStops = (q: string) =>
  requestJson<unknown[]>(`${EDGE_API_BASE}/stops/search?q=${encodeURIComponent(q.trim())}`);

export const getStop = (stopCode: string) =>
  requestJson<Record<string, unknown>>(
    `${EDGE_API_BASE}/stops/${encodeURIComponent(stopCode.trim())}`
  );

export const getStopArrivals = (stopCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/stops/${encodeURIComponent(stopCode.trim())}/arrivals`
  );

export const getStopAnnouncements = (stopCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/stops/${encodeURIComponent(stopCode.trim())}/announcements`
  );

export const searchLines = (q: string) =>
  requestJson<unknown[]>(`${EDGE_API_BASE}/lines/search?q=${encodeURIComponent(q.trim())}`);

export const getLine = (lineCode: string) =>
  requestJson<LineInfo>(`${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}`);

export const getLineRoutes = (lineCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/routes`
  );

export const getLineStops = (lineCode: string, direction?: 'G' | 'D') => {
  const qs = direction ? `?direction=${encodeURIComponent(direction)}` : '';
  return requestJson<unknown>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/stops${qs}`
  );
};

export const getRouteStops = (routeCode: string) =>
  requestJson<unknown>(
    `${EDGE_API_BASE}/routes/${encodeURIComponent(routeCode.trim())}/stops`
  );

export const getLineVehicles = (lineCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/vehicles`
  );

export const getLineTimetable = (lineCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/timetable`
  );

export const getLineRouteStations = (lineCode: string) =>
  requestJson<unknown>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/route-stations`
  );

export const getLineCoordinates = (lineCode: string) =>
  requestJson<unknown[]>(
    `${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/coordinates`
  );

export const getLineDetailInfo = (lineCode: string) =>
  requestJson<unknown>(`${EDGE_API_BASE}/lines/${encodeURIComponent(lineCode.trim())}/info`);

// ============================================================================
// 3. Vehicles & Daily Tasks (/app/arac & /app/arac/gorevler)
// ============================================================================

export const getVehicle = (id: string) =>
  requestJson<VehicleRecord>(`${GATEWAY_API_BASE}/vehicles/${encodeURIComponent(id.trim())}`);

export const initVehicleTaskCaptcha = (id: string) =>
  requestJson<VehicleTaskTokenResponse>(
    `${GATEWAY_API_BASE}/vehicles/token/${encodeURIComponent(id.trim())}/`
  );

export const verifyVehicleTasks = (code: string, token: string) =>
  requestJson<VehicleTaskControlResponse>(
    `${GATEWAY_API_BASE}/vehicles/control/${encodeURIComponent(code.trim())}/${encodeURIComponent(token)}/`
  );

export const resolveLocation = (lat: number, lng: number) =>
  requestJson<LocationResolveResponse>(
    `${EDGE_API_BASE}/location/resolve?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`
  );

// ============================================================================
// 4. Explore — Incidents, Analytics & Garages (/app/kesfet)
// ============================================================================

export const getAccidents = (date?: string) => {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<unknown[]>(`${EDGE_API_BASE}/incidents/accidents${qs}`);
};

export const getRoughSurfaces = (date?: string) => {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<unknown[]>(`${EDGE_API_BASE}/incidents/rough-surfaces${qs}`);
};

export const getRidership = (date?: string) => {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<unknown[]>(`${EDGE_API_BASE}/analytics/ridership${qs}`);
};

export const getArchivedTasks = (params: { date: string; line?: string; status?: string }) => {
  const sp = new URLSearchParams({ date: params.date });
  if (params.line) sp.set('line', params.line);
  if (params.status) sp.set('status', params.status);
  return requestJson<unknown[]>(`${EDGE_API_BASE}/analytics/tasks?${sp.toString()}`);
};

export const getFuelTotal = (year?: string, month?: string) => {
  const sp = new URLSearchParams();
  if (year) sp.set('year', year);
  if (month) sp.set('month', month);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return requestJson<unknown>(`${EDGE_API_BASE}/analytics/fuel-total${qs}`);
};

export const getGarages = () => requestJson<unknown[]>(`${EDGE_API_BASE}/garages`);

