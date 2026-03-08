import { Hono } from 'hono';
import {
  VEHICLE_CATEGORIES,
  FUEL_TYPES,
  ITEM_DOMAINS,
  HOME_APPLIANCE_TYPES,
  ELECTRONICS_TYPES,
  FURNITURE_TYPES,
  CYCLE_TYPES,
  REAL_ESTATE_TYPES,
  DPE_ANNUAL_CO2_KG_PER_M2,
  MACHINERY_CATEGORIES,
  MACHINERY_FUEL_TYPES,
} from '@co2-impact/vehicle';

const catalog = new Hono();

catalog.get('/', (c) => {
  return c.json({
    vehicle: {
      categories: Object.keys(VEHICLE_CATEGORIES),
      fuelTypes: Object.keys(FUEL_TYPES),
    },
    items: {
      domains: Object.keys(ITEM_DOMAINS),
      conditions: ['good', 'fair', 'worn'],
      byDomain: {
        home_appliance: Object.keys(HOME_APPLIANCE_TYPES),
        electronics:    Object.keys(ELECTRONICS_TYPES),
        furniture:      Object.keys(FURNITURE_TYPES),
        cycle:          Object.keys(CYCLE_TYPES),
      },
    },
    realEstate: {
      propertyTypes: Object.keys(REAL_ESTATE_TYPES),
      dpeLabels:     Object.keys(DPE_ANNUAL_CO2_KG_PER_M2),
    },
    machinery: {
      categories: Object.keys(MACHINERY_CATEGORIES),
      fuelTypes:  Object.keys(MACHINERY_FUEL_TYPES),
    },
  });
});

export default catalog;
