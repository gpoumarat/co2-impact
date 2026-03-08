import { Co2ImpactClient } from '@co2-impact/sdk';

let _client: Co2ImpactClient | null = null;

export const useApi = (): Co2ImpactClient => {
  if (!_client) {
    const { public: pub } = useRuntimeConfig();
    _client = new Co2ImpactClient({ baseUrl: pub.apiBaseUrl as string });
  }
  return _client;
};
