import {fetchJson,deadline} from './api/coordinator.ts'
import {regionalPlatforms} from './canada'
import type { Title } from '../data/catalog';
export interface AvailabilityProvider {
  platforms(title: Title,region:string,signal:AbortSignal): Promise<string[]>;
}
export const provider: AvailabilityProvider = {
  async platforms(title,region,signal) {
    const base = process.env.NEXT_PUBLIC_AVAILABILITY_URL;
    if (base) try {
      const url = new URL(base);
      url.searchParams.set('title', title.title);url.searchParams.set('region',region);
      const data = await fetchJson<unknown>(url, {
        signal: deadline(signal,3500)
      });
      if (Array.isArray(data) && data.length && data.every(x => typeof x === 'string')) return data;
    } catch {/* Offline catalog stays available */}
    return regionalPlatforms(title,region);
  }
};
