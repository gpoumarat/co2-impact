// Thin fetch wrapper targeting the ADEME Base Carbone API.

const BASE_URL = 'https://data.ademe.fr/data-fair/api/v1/datasets/base-carboner';

// Pre-encoded Lucene field name for Identifiant_de_l'élément
// Field name with apostrophe and accents must be percent-encoded in the qs param
const ID_FIELD_QS = "Identifiant_de_l%27%C3%A9l%C3%A9ment%3A";

export interface AdemeRecord {
  id: number;
  nameFr: string;
  value: number;   // Total_poste_non_décomposé
  unit: string;    // Unité_français
  status: string;
}

// Fetch a single record by its element ID
export async function fetchById(id: number): Promise<AdemeRecord> {
  const url = `${BASE_URL}/lines?size=1&qs=${ID_FIELD_QS}${id}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ADEME API error ${response.status} for id ${id}`);
  }
  const data = await response.json() as { results: Array<{
    "Identifiant_de_l'élément": number;
    'Nom_base_français': string;
    'Total_poste_non_décomposé': number;
    'Unité_français': string;
    "Statut_de_l'élément": string;
  }> };
  const row = data.results?.[0];
  if (!row) {
    throw new Error(`ADEME record not found for id ${id}`);
  }
  return {
    id: row["Identifiant_de_l'élément"],
    nameFr: row['Nom_base_français'],
    value: row['Total_poste_non_décomposé'],
    unit: row['Unité_français'],
    status: row["Statut_de_l'élément"],
  };
}

// Fetch multiple records and return the arithmetic mean of their values
export async function fetchAverage(ids: number[]): Promise<number> {
  const records = await Promise.all(ids.map(fetchById));
  const sum = records.reduce((acc, r) => acc + r.value, 0);
  return sum / records.length;
}
