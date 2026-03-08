// Types de sortie du calculateur CO2 véhicule.

export type SavingsCategory = 'excellent' | 'good' | 'moderate' | 'low';

export interface CO2Equivalences {
  /** Nombre d'arbres plantés absorbant ce CO2 en 1 an */
  treesPlantedForYear: number;
  /** Kilomètres équivalents en voiture moyenne */
  carKmEquivalent: number;
  /** Vols Paris-New York aller-retour (peut être décimal) */
  parisNycFlights: number;
  /** Kilogrammes de bœuf non consommés */
  beefKgEquivalent: number;
}

export interface VehicleCO2Result {
  /** CO2 économisé en kg en achetant ce véhicule d'occasion plutôt qu'un neuf */
  manufacturingCO2SavedKg: number;

  /** Kilométrage restant estimé avant fin de vie */
  remainingLifeKm: number;

  /** Années de vie restantes estimées */
  remainingLifeYears: number;

  /** Pourcentage de vie restant (0–100) */
  percentLifeRemaining: number;

  /** CO2 de fabrication d'un véhicule neuf équivalent (= manufacturingCO2SavedKg) */
  newVehicleManufacturingCO2Kg: number;

  /** CO2 d'usage estimé sur la vie restante du véhicule, en kg */
  remainingUsageCO2Kg: number;

  /** Équivalences pédagogiques pour la communication grand public */
  equivalences: CO2Equivalences;

  /** Badge d'impact : excellent ≥ 12 t, good ≥ 8 t, moderate ≥ 4 t, low < 4 t */
  savingsCategory: SavingsCategory;
}
