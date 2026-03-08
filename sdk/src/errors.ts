/**
 * Thrown when the CO2 Impact API returns a non-2xx response.
 *
 * @example
 * ```typescript
 * try {
 *   await client.vehicle.calculate(input);
 * } catch (e) {
 *   if (e instanceof Co2ImpactApiError) {
 *     console.error(e.code, e.status, e.details);
 *   }
 * }
 * ```
 */
export class Co2ImpactApiError extends Error {
  constructor(
    /** HTTP status code (e.g. 400, 404, 500) */
    public readonly status: number,
    /** API error code (e.g. 'VALIDATION_ERROR', 'UNKNOWN_VEHICLE_CATEGORY') */
    public readonly code: string,
    message: string,
    /** Validation detail array, present when code === 'VALIDATION_ERROR' */
    public readonly details?: { field: string; message: string }[],
  ) {
    super(message);
    this.name = 'Co2ImpactApiError';
  }
}
