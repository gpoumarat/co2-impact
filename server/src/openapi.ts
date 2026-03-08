// OpenAPI 3.1 specification for the CO2 Impact API.
// Hand-written to stay in sync with the Zod schemas in server/src/schemas/.

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'CO2 Impact API',
    version: '0.1.0',
    description:
      'Estimates the carbon savings of buying a used vehicle, household item, or property instead of new, based on ADEME Base Carbone data.',
  },
  servers: [{ url: 'http://localhost:3012', description: 'Local dev server' }],

  // ─── Reusable schemas ────────────────────────────────────────────────────────
  components: {
    schemas: {
      // Shared ----------------------------------------------------------------
      SavingsCategory: {
        type: 'string',
        enum: ['excellent', 'good', 'moderate', 'low'],
        description: 'Impact badge for the calculated CO2 saving.',
      },
      CO2Equivalences: {
        type: 'object',
        required: ['treesPlantedForYear', 'carKmEquivalent', 'parisNycFlights', 'beefKgEquivalent'],
        properties: {
          treesPlantedForYear: {
            type: 'number',
            description: 'Number of trees absorbing this CO2 over one year.',
          },
          carKmEquivalent: {
            type: 'number',
            description: 'Equivalent km driven in an average car.',
          },
          parisNycFlights: {
            type: 'number',
            description: 'Paris–New York round-trip flights (fractional).',
          },
          beefKgEquivalent: {
            type: 'number',
            description: 'Equivalent kg of beef not consumed.',
          },
        },
      },
      ValidationError: {
        type: 'object',
        required: ['error', 'details'],
        properties: {
          error: { type: 'string', example: 'VALIDATION_ERROR' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              required: ['field', 'message'],
              properties: {
                field:   { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      CalculationError: {
        type: 'object',
        required: ['error', 'message'],
        properties: {
          error:   { type: 'string', example: 'INVALID_YEAR' },
          message: { type: 'string' },
        },
      },

      // Vehicle ---------------------------------------------------------------
      VehicleInput: {
        type: 'object',
        required: ['vehicleCategory', 'fuelType', 'yearOfManufacture', 'currentMileageKm'],
        properties: {
          vehicleCategory: {
            type: 'string',
            enum: [
              'city_car', 'compact_sedan', 'family_sedan',
              'compact_suv', 'large_suv',
              'light_van', 'medium_van',
              'light_motorcycle', 'medium_motorcycle', 'heavy_motorcycle',
              'electric_compact', 'electric_family', 'electric_suv',
              'light_truck', 'medium_truck', 'heavy_truck', 'semi_trailer',
              'minibus', 'urban_bus', 'articulated_bus', 'coach', 'electric_bus',
            ],
          },
          fuelType: {
            type: 'string',
            enum: ['petrol', 'diesel', 'hybrid', 'electric', 'lpg', 'hydrogen'],
          },
          yearOfManufacture: { type: 'integer', minimum: 1900, example: 2018 },
          currentMileageKm:  { type: 'integer', minimum: 0,    example: 85000 },
        },
      },
      VehicleResult: {
        type: 'object',
        required: [
          'manufacturingCO2SavedKg', 'remainingLifeKm', 'remainingLifeYears',
          'percentLifeRemaining', 'newVehicleManufacturingCO2Kg',
          'remainingUsageCO2Kg', 'equivalences', 'savingsCategory',
        ],
        properties: {
          manufacturingCO2SavedKg:       { type: 'number', description: 'kg CO2eq saved vs buying new.' },
          remainingLifeKm:               { type: 'number', description: 'Estimated km left before end of life.' },
          remainingLifeYears:            { type: 'number' },
          percentLifeRemaining:          { type: 'number', minimum: 0, maximum: 100 },
          newVehicleManufacturingCO2Kg:  { type: 'number', description: 'Manufacturing CO2 of an equivalent new vehicle.' },
          remainingUsageCO2Kg:           { type: 'number', description: 'Estimated usage CO2 over remaining life.' },
          equivalences:                  { $ref: '#/components/schemas/CO2Equivalences' },
          savingsCategory:               { $ref: '#/components/schemas/SavingsCategory' },
        },
      },

      // Item ------------------------------------------------------------------
      ItemInput: {
        type: 'object',
        required: ['domain', 'itemType', 'yearOfManufacture'],
        properties: {
          domain: {
            type: 'string',
            enum: ['home_appliance', 'electronics', 'furniture', 'cycle'],
          },
          itemType: {
            type: 'string',
            description: 'Item type within the chosen domain.',
            example: 'washing_machine',
          },
          yearOfManufacture: { type: 'integer', example: 2020 },
          condition: {
            type: 'string',
            enum: ['good', 'fair', 'worn'],
            description: "Item condition (defaults to 'good').",
          },
        },
      },
      ItemResult: {
        type: 'object',
        required: [
          'manufacturingCO2SavedKg', 'remainingLifeYears', 'percentLifeRemaining',
          'newItemManufacturingCO2Kg', 'remainingUsageCO2Kg', 'equivalences', 'savingsCategory',
        ],
        properties: {
          manufacturingCO2SavedKg:      { type: 'number' },
          remainingLifeYears:           { type: 'number' },
          percentLifeRemaining:         { type: 'number', minimum: 0, maximum: 100 },
          newItemManufacturingCO2Kg:    { type: 'number' },
          remainingUsageCO2Kg:          { type: 'number' },
          equivalences:                 { $ref: '#/components/schemas/CO2Equivalences' },
          savingsCategory:              { $ref: '#/components/schemas/SavingsCategory' },
        },
      },

      // Real estate -----------------------------------------------------------
      RealEstateInput: {
        type: 'object',
        required: ['propertyType', 'surfaceM2', 'yearOfConstruction', 'dpeLabel'],
        properties: {
          propertyType: {
            type: 'string',
            enum: ['apartment', 'house', 'office', 'commercial'],
          },
          surfaceM2:          { type: 'number',  minimum: 0,    example: 75 },
          yearOfConstruction: { type: 'integer', minimum: 1800, example: 2010 },
          dpeLabel: {
            type: 'string',
            enum: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
            description: 'French DPE energy label. Affects annual energy CO2, not construction savings.',
          },
        },
      },
      RealEstateResult: {
        type: 'object',
        required: [
          'constructionCO2SavedKg', 'remainingLifeYears', 'percentLifeRemaining',
          'newBuildingConstructionCO2Kg', 'annualEnergyCO2Kg', 'equivalences', 'savingsCategory',
        ],
        properties: {
          constructionCO2SavedKg:       { type: 'number', description: 'kg CO2eq saved vs triggering new construction.' },
          remainingLifeYears:           { type: 'number' },
          percentLifeRemaining:         { type: 'number', minimum: 0, maximum: 100 },
          newBuildingConstructionCO2Kg: { type: 'number' },
          annualEnergyCO2Kg:            { type: 'number', description: 'Annual operational energy CO2 (informational).' },
          equivalences:                 { $ref: '#/components/schemas/CO2Equivalences' },
          savingsCategory:              { $ref: '#/components/schemas/SavingsCategory' },
        },
      },

      // Supporting ------------------------------------------------------------
      AdemeStatus: {
        type: 'object',
        required: ['populatedAt', 'entriesCached', 'totalMappings'],
        properties: {
          populatedAt:    { type: 'string', format: 'date-time', nullable: true },
          entriesCached:  { type: 'integer', description: 'Successfully fetched ADEME entries.' },
          totalMappings:  { type: 'integer', description: 'Total configured ADEME mappings.' },
        },
      },

      AdemeCacheEntry: {
        type: 'object',
        required: ['key', 'ademeIds', 'value', 'field', 'fetchedAt'],
        properties: {
          key:       { type: 'string', description: 'Item key within its section.' },
          ademeIds:  { type: 'array', items: { type: 'integer' }, description: 'ADEME Base Carbone record IDs averaged.' },
          value:     { type: 'number', description: 'Value in model unit (kgCO2 or gCO2/km or kgCO2/m²).' },
          field:     { type: 'string', enum: ['manufacturingCO2Kg', 'usageCO2GPerKm', 'constructionCO2KgPerM2'] },
          fetchedAt: { type: 'string', format: 'date-time' },
        },
      },

      AdemeSectionSummary: {
        type: 'object',
        required: ['cached', 'failed'],
        properties: {
          cached: { type: 'array', items: { $ref: '#/components/schemas/AdemeCacheEntry' } },
          failed: { type: 'array', items: { type: 'string' }, description: 'Keys that were mapped but failed to fetch.' },
        },
      },

      AdemeCacheEntries: {
        type: 'object',
        required: ['populatedAt', 'totalCached', 'sections'],
        properties: {
          populatedAt: { type: 'string', format: 'date-time', nullable: true },
          totalCached: { type: 'integer', description: 'Total successfully cached entries across all sections.' },
          sections: {
            type: 'object',
            additionalProperties: { $ref: '#/components/schemas/AdemeSectionSummary' },
            description: 'One key per domain section (home_appliance, electronics, furniture, cycle, vehicle_usage, real_estate).',
          },
        },
      },

      // Machinery -------------------------------------------------------------
      MachineryInput: {
        type: 'object',
        required: ['machineryCategory', 'fuelType', 'yearOfManufacture', 'engineHoursUsed'],
        properties: {
          machineryCategory: {
            type: 'string',
            enum: [
              'compact_tractor', 'medium_tractor', 'large_tractor',
              'combine_harvester', 'forage_harvester', 'sprayer', 'round_baler',
              'forklift', 'excavator', 'wheel_loader', 'bulldozer',
              'backhoe_loader', 'motor_grader',
            ],
          },
          fuelType: {
            type: 'string',
            enum: ['diesel', 'electric'],
          },
          yearOfManufacture: { type: 'integer', minimum: 1900, example: 2018 },
          engineHoursUsed:   { type: 'integer', minimum: 0,    example: 5000, description: 'Current engine hours on the meter.' },
        },
      },
      MachineryCO2Result: {
        type: 'object',
        required: [
          'manufacturingCO2SavedKg', 'remainingLifeHours', 'remainingLifeYears',
          'percentLifeRemaining', 'newMachineryManufacturingCO2Kg',
          'remainingUsageCO2Kg', 'equivalences', 'savingsCategory',
        ],
        properties: {
          manufacturingCO2SavedKg:          { type: 'number', description: 'kg CO2eq saved on manufacturing vs buying new.' },
          remainingLifeHours:               { type: 'number', description: 'Estimated engine hours left before end of life.' },
          remainingLifeYears:               { type: 'number' },
          percentLifeRemaining:             { type: 'number', minimum: 0, maximum: 100 },
          newMachineryManufacturingCO2Kg:   { type: 'number', description: 'Manufacturing CO2 of an equivalent new machine.' },
          remainingUsageCO2Kg:              { type: 'number', description: 'Estimated usage CO2 over remaining engine hours.' },
          equivalences:                     { $ref: '#/components/schemas/CO2Equivalences' },
          savingsCategory:                  { $ref: '#/components/schemas/SavingsCategory' },
        },
      },
    },
  },

  // ─── Paths ───────────────────────────────────────────────────────────────────
  paths: {
    '/api/health': {
      get: {
        summary: 'Health check',
        operationId: 'getHealth',
        tags: ['Meta'],
        responses: {
          '200': {
            description: 'Server is running.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status:  { type: 'string', example: 'ok' },
                    version: { type: 'string', example: '0.1.0' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/api/vehicle': {
      post: {
        summary: 'Vehicle CO2 impact',
        description:
          'Calculates CO2 savings of buying a used vehicle vs new, plus estimated remaining usage CO2.',
        operationId: 'calcVehicle',
        tags: ['Calculators'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/VehicleInput' },
              examples: {
                large_suv: {
                  summary: 'Diesel large SUV, 85 000 km',
                  value: {
                    vehicleCategory: 'large_suv',
                    fuelType: 'diesel',
                    yearOfManufacture: 2018,
                    currentMileageKm: 85000,
                  },
                },
                electric: {
                  summary: 'Electric compact, 40 000 km',
                  value: {
                    vehicleCategory: 'electric_compact',
                    fuelType: 'electric',
                    yearOfManufacture: 2021,
                    currentMileageKm: 40000,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'CO2 impact calculated.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/VehicleResult' } },
            },
          },
          '400': {
            description: 'Validation or calculation error.',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    { $ref: '#/components/schemas/ValidationError' },
                    { $ref: '#/components/schemas/CalculationError' },
                  ],
                },
              },
            },
          },
        },
      },
    },

    '/api/item': {
      post: {
        summary: 'Item CO2 impact',
        description:
          'Calculates CO2 savings of buying a used household item, electronic device, furniture, or cycle vs new.',
        operationId: 'calcItem',
        tags: ['Calculators'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ItemInput' },
              examples: {
                washing_machine: {
                  summary: 'Washing machine, good condition',
                  value: { domain: 'home_appliance', itemType: 'washing_machine', yearOfManufacture: 2020, condition: 'good' },
                },
                laptop: {
                  summary: 'Laptop, fair condition',
                  value: { domain: 'electronics', itemType: 'laptop', yearOfManufacture: 2019, condition: 'fair' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'CO2 impact calculated.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ItemResult' } },
            },
          },
          '400': {
            description: 'Validation or calculation error.',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    { $ref: '#/components/schemas/ValidationError' },
                    { $ref: '#/components/schemas/CalculationError' },
                  ],
                },
              },
            },
          },
        },
      },
    },

    '/api/real-estate': {
      post: {
        summary: 'Real estate CO2 impact',
        description:
          'Calculates CO2 savings of buying an existing property vs triggering new construction.',
        operationId: 'calcRealEstate',
        tags: ['Calculators'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RealEstateInput' },
              examples: {
                apartment: {
                  summary: 'Apartment, 75 m², DPE C',
                  value: { propertyType: 'apartment', surfaceM2: 75, yearOfConstruction: 2010, dpeLabel: 'C' },
                },
                house: {
                  summary: 'House, 120 m², DPE E',
                  value: { propertyType: 'house', surfaceM2: 120, yearOfConstruction: 1998, dpeLabel: 'E' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'CO2 impact calculated.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RealEstateResult' } },
            },
          },
          '400': {
            description: 'Validation or calculation error.',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    { $ref: '#/components/schemas/ValidationError' },
                    { $ref: '#/components/schemas/CalculationError' },
                  ],
                },
              },
            },
          },
        },
      },
    },

    '/api/catalog': {
      get: {
        summary: 'Catalog of valid enum values',
        description: 'Returns all accepted enum values for use in UI dropdowns.',
        operationId: 'getCatalog',
        tags: ['Meta'],
        responses: {
          '200': {
            description: 'Catalog of valid values.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    vehicle: {
                      type: 'object',
                      properties: {
                        categories:  { type: 'array', items: { type: 'string' } },
                        fuelTypes:   { type: 'array', items: { type: 'string' } },
                      },
                    },
                    item: {
                      type: 'object',
                      properties: {
                        domains:    { type: 'array', items: { type: 'string' } },
                        conditions: { type: 'array', items: { type: 'string' } },
                        byDomain: {
                          type: 'object',
                          additionalProperties: { type: 'array', items: { type: 'string' } },
                        },
                      },
                    },
                    realEstate: {
                      type: 'object',
                      properties: {
                        propertyTypes: { type: 'array', items: { type: 'string' } },
                        dpeLabels:     { type: 'array', items: { type: 'string' } },
                      },
                    },
                    machinery: {
                      type: 'object',
                      properties: {
                        categories: { type: 'array', items: { type: 'string' } },
                        fuelTypes:  { type: 'array', items: { type: 'string' } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/api/machinery': {
      post: {
        summary: 'Machinery CO2 impact',
        description:
          'Calculates CO2 savings of buying used agricultural or construction machinery vs new, based on engine hours.',
        operationId: 'calcMachinery',
        tags: ['Calculators'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MachineryInput' },
              examples: {
                medium_tractor: {
                  summary: 'Medium tractor, diesel, 5 000 h',
                  value: {
                    machineryCategory: 'medium_tractor',
                    fuelType: 'diesel',
                    yearOfManufacture: 2018,
                    engineHoursUsed: 5000,
                  },
                },
                electric_forklift: {
                  summary: 'Electric forklift, 3 000 h',
                  value: {
                    machineryCategory: 'forklift',
                    fuelType: 'electric',
                    yearOfManufacture: 2021,
                    engineHoursUsed: 3000,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'CO2 impact calculated.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/MachineryCO2Result' } },
            },
          },
          '400': {
            description: 'Validation or calculation error.',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    { $ref: '#/components/schemas/ValidationError' },
                    { $ref: '#/components/schemas/CalculationError' },
                  ],
                },
              },
            },
          },
        },
      },
    },

    '/api/ademe/status': {
      get: {
        summary: 'ADEME cache status',
        description: 'Returns the current state of the in-memory ADEME emissions-factor cache.',
        operationId: 'getAdemeStatus',
        tags: ['ADEME'],
        responses: {
          '200': {
            description: 'Cache status.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdemeStatus' } },
            },
          },
        },
      },
    },

    '/api/ademe/refresh': {
      get: {
        summary: 'Refresh ADEME cache',
        description: 'Re-fetches all mapped entries from the ADEME Base Carbone API and returns the new status.',
        operationId: 'refreshAdeme',
        tags: ['ADEME'],
        responses: {
          '200': {
            description: 'Refreshed cache status.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdemeStatus' } },
            },
          },
        },
      },
    },

    '/api/ademe/entries': {
      get: {
        summary: 'ADEME cache entries',
        description: 'Returns all cached ADEME values grouped by section, plus keys that failed to fetch.',
        operationId: 'getAdemeEntries',
        tags: ['ADEME'],
        responses: {
          '200': {
            description: 'Cache entries grouped by section.',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdemeCacheEntries' } },
            },
          },
        },
      },
    },
  },
};
