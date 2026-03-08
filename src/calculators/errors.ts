/**
 * Typed error thrown by CO2 calculators when inputs are invalid.
 * Use `instanceof CO2CalculationError` to distinguish from unexpected errors.
 */
export class CO2CalculationError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'INVALID_MILEAGE'
      | 'INVALID_YEAR'
      | 'UNKNOWN_CATEGORY'
      | 'UNKNOWN_ITEM_TYPE'
      | 'UNKNOWN_PROPERTY_TYPE'
      | 'UNKNOWN_MACHINERY_CATEGORY',
  ) {
    super(message);
    this.name = 'CO2CalculationError';
  }
}
