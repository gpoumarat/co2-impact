import type {
  VehicleInput,
  VehicleCO2Result,
  ItemInput,
  ItemCO2Result,
  RealEstateInput,
  RealEstateCO2Result,
  MachineryInput,
  MachineryCO2Result,
} from '@co2-impact/vehicle';
import { Co2ImpactApiError } from './errors.js';

// ─── Misc response shapes ─────────────────────────────────────────────────────

export interface HealthResponse {
  status: string;
  version: string;
}

export interface AdemeStatusResponse {
  populatedAt: string | null;
  entriesCached: number;
  totalMappings: number;
}

export interface CatalogResponse {
  vehicle: {
    categories: string[];
    fuelTypes: string[];
  };
  items: {
    domains: string[];
    conditions: string[];
    byDomain: Record<string, string[]>;
  };
  realEstate: {
    propertyTypes: string[];
    dpeLabels: string[];
  };
  machinery: {
    categories: string[];
    fuelTypes: string[];
  };
}

// ─── Client options ───────────────────────────────────────────────────────────

export interface Co2ImpactClientOptions {
  /** Base URL of the CO2 Impact API, e.g. 'http://localhost:3012' */
  baseUrl: string;
  /**
   * Optional custom fetch implementation.
   * Defaults to `globalThis.fetch` (available in Node ≥ 18 and all modern browsers).
   */
  fetch?: typeof globalThis.fetch;
}

// ─── Internal HTTP helper ─────────────────────────────────────────────────────

class HttpClient {
  private readonly baseUrl: string;
  private readonly fetch: typeof globalThis.fetch;

  constructor(options: Co2ImpactClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.fetch = (options.fetch ?? globalThis.fetch).bind(globalThis);
  }

  async get<T>(path: string): Promise<T> {
    const res = await this.fetch(`${this.baseUrl}${path}`);
    return this.handleResponse<T>(res);
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    const res = await this.fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return this.handleResponse<T>(res);
  }

  private async handleResponse<T>(res: Response): Promise<T> {
    const json = await res.json() as Record<string, unknown>;
    if (!res.ok) {
      throw new Co2ImpactApiError(
        res.status,
        typeof json['error'] === 'string' ? json['error'] : 'UNKNOWN_ERROR',
        typeof json['message'] === 'string' ? json['message'] : `HTTP ${res.status}`,
        Array.isArray(json['details'])
          ? (json['details'] as { field: string; message: string }[])
          : undefined,
      );
    }
    return json as T;
  }
}

// ─── Namespace clients ────────────────────────────────────────────────────────

class VehicleClient {
  constructor(private readonly http: HttpClient) {}

  /** Calculates CO2 savings of buying a used vehicle vs new. */
  calculate(input: VehicleInput): Promise<VehicleCO2Result> {
    return this.http.post<VehicleCO2Result>('/api/vehicle', input);
  }
}

class ItemClient {
  constructor(private readonly http: HttpClient) {}

  /** Calculates CO2 savings of buying a used household item, electronic, furniture, or cycle vs new. */
  calculate(input: ItemInput): Promise<ItemCO2Result> {
    return this.http.post<ItemCO2Result>('/api/item', input);
  }
}

class RealEstateClient {
  constructor(private readonly http: HttpClient) {}

  /** Calculates CO2 savings of buying an existing property vs triggering new construction. */
  calculate(input: RealEstateInput): Promise<RealEstateCO2Result> {
    return this.http.post<RealEstateCO2Result>('/api/real-estate', input);
  }
}

class MachineryClient {
  constructor(private readonly http: HttpClient) {}

  /** Calculates CO2 savings of buying used agricultural or construction machinery vs new. */
  calculate(input: MachineryInput): Promise<MachineryCO2Result> {
    return this.http.post<MachineryCO2Result>('/api/machinery', input);
  }
}

class CatalogClient {
  constructor(private readonly http: HttpClient) {}

  /** Returns all valid enum values for use in dropdowns. */
  get(): Promise<CatalogResponse> {
    return this.http.get<CatalogResponse>('/api/catalog');
  }
}

class HealthClient {
  constructor(private readonly http: HttpClient) {}

  /** Returns the server health status. */
  check(): Promise<HealthResponse> {
    return this.http.get<HealthResponse>('/api/health');
  }
}

class AdemeClient {
  constructor(private readonly http: HttpClient) {}

  /** Returns the current state of the ADEME Base Carbone cache. */
  status(): Promise<AdemeStatusResponse> {
    return this.http.get<AdemeStatusResponse>('/api/ademe/status');
  }

  /** Re-fetches all ADEME entries and returns the refreshed cache state. */
  refresh(): Promise<AdemeStatusResponse> {
    return this.http.get<AdemeStatusResponse>('/api/ademe/refresh');
  }
}

// ─── Main client ──────────────────────────────────────────────────────────────

/**
 * Client for the CO2 Impact API.
 *
 * @example
 * ```typescript
 * import { Co2ImpactClient } from '@co2-impact/sdk';
 *
 * const client = new Co2ImpactClient({ baseUrl: 'http://localhost:3012' });
 *
 * const result = await client.vehicle.calculate({
 *   vehicleCategory: 'large_suv',
 *   fuelType: 'diesel',
 *   yearOfManufacture: 2018,
 *   currentMileageKm: 85_000,
 * });
 * console.log(result.savingsCategory); // 'excellent' | 'good' | 'moderate' | 'low'
 * ```
 */
export class Co2ImpactClient {
  /** Vehicle CO2 calculator — POST /api/vehicle */
  readonly vehicle: VehicleClient;
  /** Household items CO2 calculator — POST /api/item */
  readonly item: ItemClient;
  /** Real estate CO2 calculator — POST /api/real-estate */
  readonly realEstate: RealEstateClient;
  /** Agricultural & construction machinery CO2 calculator — POST /api/machinery */
  readonly machinery: MachineryClient;
  /** Valid enum values for dropdowns — GET /api/catalog */
  readonly catalog: CatalogClient;
  /** Server health — GET /api/health */
  readonly health: HealthClient;
  /** ADEME Base Carbone cache — GET /api/ademe/status|refresh */
  readonly ademe: AdemeClient;

  constructor(options: Co2ImpactClientOptions) {
    const http = new HttpClient(options);
    this.vehicle = new VehicleClient(http);
    this.item = new ItemClient(http);
    this.realEstate = new RealEstateClient(http);
    this.machinery = new MachineryClient(http);
    this.catalog = new CatalogClient(http);
    this.health = new HealthClient(http);
    this.ademe = new AdemeClient(http);
  }
}
