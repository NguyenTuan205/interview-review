import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const VIRTUAL_MANIFEST_ID = 'virtual:tracks-manifest';
const RESOLVED_VIRTUAL_MANIFEST_ID = `\0${VIRTUAL_MANIFEST_ID}`;
const TRACKS_DIR = path.resolve(__dirname, 'src/data/tracks');

function buildTrackManifestCode(): string {
  const files = fs
    .readdirSync(TRACKS_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort();

  const summaries = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(TRACKS_DIR, file), 'utf-8');
      const track = JSON.parse(raw) as {
        id: string;
        order: number;
        title: string;
        shortTitle: string;
        subtitle: string;
        accent: string;
        topics?: unknown[];
        studyNotes?: unknown[];
        questions?: { id: string }[];
      };

      return {
        id: track.id,
        order: track.order,
        title: track.title,
        shortTitle: track.shortTitle,
        subtitle: track.subtitle,
        accent: track.accent,
        topics: Array.isArray(track.topics) ? track.topics : [],
        noteCount: Array.isArray(track.studyNotes) ? track.studyNotes.length : 0,
        questionIds: Array.isArray(track.questions)
          ? track.questions.map((q) => q.id)
          : [],
      };
    })
    .sort((a, b) => a.order - b.order);

  return `export const trackManifest = ${JSON.stringify(summaries)};`;
}

function tracksManifestPlugin(): Plugin {
  return {
    name: 'tracks-manifest-plugin',
    resolveId(id) {
      if (id === VIRTUAL_MANIFEST_ID) {
        return RESOLVED_VIRTUAL_MANIFEST_ID;
      }
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MANIFEST_ID) {
        return buildTrackManifestCode();
      }
      return null;
    },
    configureServer(server) {
      server.watcher.add(TRACKS_DIR);
      const invalidate = (filePath: string) => {
        if (!filePath.endsWith('.json')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MANIFEST_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('change', invalidate);
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), tracksManifestPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/highlight.js')) {
            return 'vendor-hljs';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    css: true,
  },
});
