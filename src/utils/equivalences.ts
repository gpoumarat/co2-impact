// Conversions CO2 en équivalences pédagogiques pour la communication grand public.
// Toutes les constantes sont exportées pour permettre aux UIs d'afficher les sources.

import type { CO2Equivalences } from '../types/result.js';

/**
 * Absorption d'un arbre tempéré en kg CO2/an.
 * Source : ADEME "Forêts et carbone" 2020, forêt feuillue tempérée.
 */
export const KG_CO2_PER_TREE_PER_YEAR = 22;

/**
 * Émissions d'une voiture particulière moyenne en kg CO2eq/km.
 * Source : ADEME Base Carbone, voiture particulière moyenne France 2023.
 */
export const KG_CO2_PER_CAR_KM = 0.193;

/**
 * CO2 d'un vol Paris–New York aller-retour par passager, en kg CO2eq.
 * Inclut le multiplicateur d'effet radiatif ×2 (forçage radiatif haute altitude).
 * Source : ADEME Simulateur "Nos Gestes Climat" 2023, classe économique.
 */
export const KG_CO2_PER_PARIS_NYC_RETURN = 1_800;

/**
 * CO2 d'1 kg de bœuf, en kg CO2eq.
 * Inclut changement d'affectation des terres (LCA complet).
 * Source : ADEME Base Carbone bœuf 2022.
 */
export const KG_CO2_PER_KG_BEEF = 27;

/**
 * Calcule les équivalences pédagogiques pour un montant de CO2 économisé.
 * @param savedCO2Kg - CO2 économisé en kg CO2eq
 */
export function computeEquivalences(savedCO2Kg: number): CO2Equivalences {
  return {
    treesPlantedForYear: Math.round(savedCO2Kg / KG_CO2_PER_TREE_PER_YEAR),
    carKmEquivalent:     Math.round(savedCO2Kg / KG_CO2_PER_CAR_KM),
    // Décimal intentionnel : "0.4 vol" est plus parlant que "0 vol" pour de petites économies
    parisNycFlights:     parseFloat((savedCO2Kg / KG_CO2_PER_PARIS_NYC_RETURN).toFixed(2)),
    beefKgEquivalent:    Math.round(savedCO2Kg / KG_CO2_PER_KG_BEEF),
  };
}
