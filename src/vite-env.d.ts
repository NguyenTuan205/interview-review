/// <reference types="vite/client" />

declare module 'virtual:tracks-manifest' {
  import type { TrackSummary } from './domain/types';
  export const trackManifest: TrackSummary[];
  export const trackFileById: Record<string, string>;
}
