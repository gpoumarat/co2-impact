// Construction CO2 per m² and average building lifespans.
// Sources: ADEME "Bilan Carbone Bâtiment" 2022, RE2020 impact assessment,
//          CSTB "Analyse de cycle de vie des bâtiments" 2021,
//          ADEME "Base Carbone — Secteur de la construction" 2023.

import type { RealEstateType } from '../types/real-estate.js';

export interface RealEstateData {
  /** Construction CO2 in kg CO2eq per m² (structure + envelope + technical systems + transport) */
  constructionCO2KgPerM2: number;
  /** Average useful lifespan in years */
  averageLifespanYears: number;
}

export const REAL_ESTATE_DATA: Record<RealEstateType, RealEstateData> = {
  // logement collectif — ADEME 2022
  apartment:  { constructionCO2KgPerM2: 450, averageLifespanYears: 80 },
  // maison individuelle — ADEME 2022
  house:      { constructionCO2KgPerM2: 500, averageLifespanYears: 80 },
  // bâtiment tertiaire bureaux — ADEME 2022
  office:     { constructionCO2KgPerM2: 550, averageLifespanYears: 50 },
  // commerce / local commercial — ADEME 2022
  commercial: { constructionCO2KgPerM2: 400, averageLifespanYears: 40 },
};
