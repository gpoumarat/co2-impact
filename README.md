# co2-impact

CO2 impact calculator for second-hand purchases. Estimates the carbon savings of buying a used vehicle, household item, or property instead of new, based on ADEME Base Carbone data.

## Structure

```
co2-impact/
├── src/               # @co2-impact/vehicle — TypeScript lib (calculators, types, data)
├── server/            # @co2-impact/server  — Hono HTTP API (port 3012)
├── sdk/               # @co2-impact/sdk     — TypeScript HTTP client
└── playground/        # Nuxt 4 demo web app
```

## How it works

Buying second-hand avoids triggering the manufacture (or construction) of a new equivalent item. The CO2 saved equals the full manufacturing/construction CO2 of the new item — no proration by age. Remaining usage CO2 is also estimated over the item's remaining useful life.

---

## Lib — `@co2-impact/vehicle`

### Install & build

```bash
npm install
npm run build       # outputs to dist/
npm test            # 83 tests via Vitest
npm run typecheck
```

### Vehicles

```typescript
import { calculateVehicleCO2Impact } from '@co2-impact/vehicle';

const result = calculateVehicleCO2Impact({
  vehicleCategory: 'large_suv',
  fuelType: 'diesel',
  yearOfManufacture: 2018,
  currentMileageKm: 85_000,
});

// result.manufacturingCO2SavedKg  → 16 000 (kg CO2eq saved vs buying new)
// result.remainingUsageCO2Kg      → remaining usage CO2 over remaining life
// result.remainingLifeKm          → km left before end of life
// result.percentLifeRemaining     → 0–100
// result.savingsCategory          → 'excellent' | 'good' | 'moderate' | 'low'
// result.equivalences             → { treesPlantedForYear, carKmEquivalent, ... }
```

**Vehicle categories:** `city_car`, `compact_sedan`, `family_sedan`, `compact_suv`, `large_suv`, `light_van`, `medium_van`, `light_motorcycle`, `medium_motorcycle`, `heavy_motorcycle`, `electric_compact`, `electric_family`, `electric_suv`

**Fuel types:** `petrol`, `diesel`, `hybrid`, `electric`, `lpg`, `hydrogen`

### Items

```typescript
import { calculateItemCO2Impact } from '@co2-impact/vehicle';

const result = calculateItemCO2Impact({
  domain: 'home_appliance',
  itemType: 'washing_machine',
  yearOfManufacture: 2020,
  condition: 'good',   // 'good' | 'fair' | 'worn' — defaults to 'good'
});

// result.manufacturingCO2SavedKg  → 250 kg
// result.remainingUsageCO2Kg      → electricity usage CO2 over remaining life
// result.remainingLifeYears       → years left
// result.savingsCategory          → 'excellent' | 'good' | 'moderate' | 'low'
```

**Domains and item types:**

| Domain | Types |
|---|---|
| `home_appliance` | `washing_machine`, `dishwasher`, `refrigerator`, `freezer`, `clothes_dryer`, `oven_stove`, `air_conditioner`, `microwave`, `water_heater`, `vacuum_cleaner` |
| `electronics` | `smartphone`, `laptop`, `desktop_computer`, `tablet`, `small_television`, `large_television`, `game_console`, `imprimante` |
| `furniture` | `sofa`, `dining_set`, `bed_mattress`, `wardrobe`, `desk`, `office_chair` |
| `cycle` | `bicycle`, `e_bike`, `electric_scooter`, `electric_moped` |

### Real estate

```typescript
import { calculateRealEstateCO2Impact } from '@co2-impact/vehicle';

const result = calculateRealEstateCO2Impact({
  propertyType: 'apartment',
  surfaceM2: 75,
  yearOfConstruction: 2010,
  dpeLabel: 'C',   // DPE energy label A–G
});

// result.constructionCO2SavedKg     → 39 375 kg (ADEME: 525 kgCO2/m² × 75 m²)
// result.annualEnergyCO2Kg          → 1 125 kg/year (DPE C: 15 kgCO2/m²/year × 75 m²)
// result.remainingLifeYears         → years of building life remaining
// result.percentLifeRemaining       → 0–100
// result.savingsCategory            → 'excellent' | 'good' | 'moderate' | 'low'
// result.equivalences               → { treesPlantedForYear, carKmEquivalent, ... }
```

**Property types:** `apartment`, `house`, `office`, `commercial`

**DPE labels:** `A` · `B` · `C` · `D` · `E` · `F` · `G`

The DPE label indicates the building's annual energy CO2 (informational — does not affect the construction savings figure).

**Savings category thresholds** are real-estate-scaled: `excellent` ≥ 20 000 kg · `good` ≥ 10 000 · `moderate` ≥ 3 000 · `low` < 3 000

### Machinery

```typescript
import { calculateMachineryCO2Impact } from '@co2-impact/vehicle';

const result = calculateMachineryCO2Impact({
  machineryCategory: 'tractor_100_200hp',
  fuelType: 'diesel',
  yearOfManufacture: 2015,
  engineHoursUsed: 4000,
});

// result.manufacturingCO2SavedKg  → kg CO2eq saved vs buying new
// result.remainingLifeHours       → engine hours left before end of life
// result.remainingLifeYears       → estimated years remaining
// result.percentLifeRemaining     → 0–100
// result.savingsCategory          → 'excellent' | 'good' | 'moderate' | 'low'
// result.equivalences             → { treesPlantedForYear, carKmEquivalent, ... }
```

**Agricultural categories:** `tractor_under_100hp`, `tractor_100_200hp`, `tractor_over_200hp`, `combine_harvester`, `sprayer`, `baler`, `seeder`

**Construction categories:** `mini_excavator`, `excavator`, `wheel_loader`, `bulldozer`, `crane`, `forklift`

**Machinery fuel types:** `diesel`, `electric`

**Savings category thresholds:** `excellent` ≥ 50 000 kg · `good` ≥ 20 000 · `moderate` ≥ 8 000 · `low` < 8 000

### Override parameters (ADEME injection)

All calculators accept an optional `options` parameter to inject live ADEME-sourced values:(input,   { usageCO2GPerKmOverride: 87 });
calculateItemCO2Impact(input,      { manufacturingCO2KgOverride: 323 });
calculateRealEstateCO2Impact(input, { constructionCO2KgPerM2Override: 525 });
calculateMachineryCO2Impact(input,  { usageCO2KgPerHourOverride: 5.2 });
```

---

## Server — `@co2-impact/server`

Hono-based REST API. Runs the calculators and optionally enriches results with live data from the [ADEME Base Carbone API](https://data.ademe.fr/data-fair/api/v1/datasets/base-carboner).

### Start

```bash
# From project root (recommended):
npm run dev    # tsx watch — hot reload

# Or from server/ directly:
cd server && npm run dev
```

Listens on port `3012` by default (override with `PORT` env var).

### Endpoints

#### `GET /api/health`

```json
{ "status": "ok", "version": "0.1.0" }
```

#### `POST /api/vehicle`

```bash
curl -X POST http://localhost:3012/api/vehicle \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleCategory": "large_suv",
    "fuelType": "diesel",
    "yearOfManufacture": 2018,
    "currentMileageKm": 85000
  }'
```

#### `POST /api/item`

```bash
curl -X POST http://localhost:3012/api/item \
  -H "Content-Type: application/json" \
  -d '{
    "domain": "home_appliance",
    "itemType": "washing_machine",
    "yearOfManufacture": 2020,
    "condition": "good"
  }'
```

#### `POST /api/real-estate`

```bash
curl -X POST http://localhost:3012/api/real-estate \
  -H "Content-Type: application/json" \
  -d '{
    "propertyType": "apartment",
    "surfaceM2": 75,
    "yearOfConstruction": 2010,
    "dpeLabel": "C"
  }'
```

| Field | Type | Values |
|---|---|---|
| `propertyType` | string | `apartment`, `house`, `office`, `commercial` |
| `surfaceM2` | number | positive |
| `yearOfConstruction` | integer | 1800 – current year + 1 |
| `dpeLabel` | string | `A`, `B`, `C`, `D`, `E`, `F`, `G` |

#### `POST /api/machinery`

```bash
curl -X POST http://localhost:3012/api/machinery \
  -H "Content-Type: application/json" \
  -d '{
    "machineryCategory": "tractor_100_200hp",
    "fuelType": "diesel",
    "yearOfManufacture": 2015,
    "engineHoursUsed": 4000
  }'
```

#### `GET /api/catalog`

Returns all valid enum values for use in UI dropdowns (vehicles, items, real estate, machinery).

#### `GET /api/ademe/status`

Returns the state of the ADEME in-memory cache:

```json
{
  "populatedAt": "2024-01-15T10:30:00.000Z",
  "entriesCached": 24,
  "totalMappings": 24
}
```

#### `GET /api/ademe/refresh`

Re-fetches all mapped ADEME entries and returns the new cache status.

### ADEME live data

At startup the server fetches emission factors from the ADEME Base Carbone API for all mapped types. If the API is unreachable, the server starts normally and falls back to hardcoded reference values.

**Home appliances** (`manufacturingCO2Kg`, kgCO2e/unité)

| Type | ADEME IDs |
|---|---|
| `washing_machine` | 26982, 26983 (avg 5 kg + 7 kg models) |
| `dishwasher` | 26984, 26985 (avg standard + compact) |
| `refrigerator` | 26976 |
| `freezer` | 26977, 26978 (avg armoire + coffre) |
| `clothes_dryer` | 26981, 26979 (avg condensation + heat-pump) |
| `oven_stove` | 26986 |
| `air_conditioner` | 28325 |
| `microwave` | 26989 |
| `water_heater` | 28324 |
| `vacuum_cleaner` | 26990, 26991 (avg bagged + bagless) |

**Electronics** (`manufacturingCO2Kg`, kgCO2e/unité)

| Type | ADEME ID |
|---|---|
| `smartphone` | 27010 |
| `laptop` | 27002 |
| `desktop_computer` | 27003 |
| `tablet` | 27007 |
| `small_television` | 27000 |
| `large_television` | 27001 |
| `game_console` | 27023 |

**Cycles** (`manufacturingCO2Kg`, kgCO2e/unité)

| Type | ADEME ID |
|---|---|
| `e_bike` | 28328 |
| `electric_scooter` | 28326 |

**Vehicles** (`usageCO2GPerKm`)

| Type | ADEME ID |
|---|---|
| `light_motorcycle` | 43779 (×1000 kgCO2/km → gCO2/km) |

**Real estate** (`constructionCO2KgPerM2`, kgCO2e/m² SHON)

| Type | ADEME ID(s) |
|---|---|
| `house` | 24300 (Maisons individuelles, 425 kgCO2/m²) |
| `apartment` | 24301 (Logements collectifs, 525 kgCO2/m²) |
| `office` | 24302 (Bâtiments de bureaux, 650 kgCO2/m²) |
| `commercial` | 20734, 20735 (Commerce, avg ~366.5 kgCO2/m²) |

### Validation errors

Invalid enum values return `400`:

```json
{
  "error": "VALIDATION_ERROR",
  "details": [
    { "field": "propertyType", "message": "Invalid enum value. Expected 'apartment' | 'house' | 'office' | 'commercial', received 'castle'" }
  ]
}
```

---

## SDK — `@co2-impact/sdk`

A TypeScript HTTP client wrapping the server API. Re-exports all input/result types from `@co2-impact/vehicle` for convenience.

```bash
cd sdk && npm install && npm run build
```

```typescript
import { Co2ImpactClient } from '@co2-impact/sdk';

const client = new Co2ImpactClient({ baseUrl: 'http://localhost:3012' });

await client.vehicle.calculate({ vehicleCategory: 'compact_sedan', fuelType: 'petrol', yearOfManufacture: 2018, currentMileageKm: 80000 });
await client.item.calculate({ domain: 'electronics', itemType: 'laptop', yearOfManufacture: 2021, condition: 'good' });
await client.realEstate.calculate({ propertyType: 'apartment', surfaceM2: 65, yearOfConstruction: 2005, dpeLabel: 'C' });
await client.machinery.calculate({ machineryCategory: 'tractor_100_200hp', fuelType: 'diesel', yearOfManufacture: 2015, engineHoursUsed: 4000 });
await client.catalog.get();   // all valid enum values for dropdowns
await client.health.check();
```

On HTTP error the client throws `Co2ImpactApiError` with `.statusCode`, `.code`, `.message`, and `.details`.

---

## Playground

Nuxt 4 SPA demonstrating all four calculators with a form UI, FR/EN i18n, and a shared `ResultCard` component.

```bash
# Requires the server to be running on :3012
npm run dev             # start API server
npm run dev:playground  # start Nuxt app (separate terminal)
```

---

## Using in your own project

**Option A — Library only** (pure TypeScript, no server required):

```bash
npm install @co2-impact/vehicle
```

Import calculators directly. Works in Node.js, browser, and edge runtimes.

**Option B — HTTP API** (language-agnostic):

Deploy the server, then call the REST endpoints with any HTTP client. See `/reference` for the interactive OpenAPI docs.

**Option C — SDK** (TypeScript + HTTP):

```bash
npm install @co2-impact/sdk
```

Typed wrapper over the HTTP API. Best choice for TypeScript front-end apps.

---

## Data sources

- **ADEME Base Carbone 2023** — manufacturing CO2, usage emission factors, building construction CO2
- **ADEME Bilan Carbone Bâtiment / RE2020** — construction CO2 per m² by building type
- **JRC Well-to-Wheel v5 2020** — vehicle usage CO2 (WTW method)
- **ADEME iNUM 2022** — digital device lifecycle CO2
- **ADEME PEF 2021** — furniture product environmental footprint
- **ADEME DPE 2021** — annual energy CO2 per m² by DPE label
- **RTE Bilan électrique 2023** — French electricity mix (0.052 kg CO2/kWh)
- **INSEE 2022** — vehicle retention and mileage statistics
