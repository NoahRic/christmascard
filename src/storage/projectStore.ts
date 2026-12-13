import { get, set } from 'idb-keyval';
import { createDemoProject } from '../data/demoProject';
import type { CardProject } from '../types';

const PROJECT_STORAGE_KEY = 'yuletide-press-active-project-v1';

function upgradeLegacyDemoNames(proj: CardProject): CardProject {
  if (!proj.isDemo) return proj;
  return {
    ...proj,
    title:
      proj.title === 'Miller Family Holiday Insert'
        ? 'Richards Family Holiday Insert'
        : proj.title,
    greetingTileSubtext: proj.greetingTileSubtext.replace(
      '— The Miller Family, 2026',
      '— The Richards Family, 2026'
    ),
    footerText:
      proj.footerText === 'With love from the Miller Family'
        ? 'With love from the Richards Family'
        : proj.footerText,
  };
}

export async function loadSavedProject(): Promise<CardProject> {
  try {
    const saved = await get<CardProject>(PROJECT_STORAGE_KEY);
    if (saved && typeof saved === 'object' && Array.isArray(saved.items)) {
      const defaults = createDemoProject();
      return upgradeLegacyDemoNames({
        ...defaults,
        ...saved,
        printConfig: {
          ...defaults.printConfig,
          ...(saved.printConfig ?? {}),
        },
      });
    }
  } catch {
    // Fallback if IndexedDB is blocked in private browsing
    try {
      const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CardProject;
        if (parsed && Array.isArray(parsed.items)) {
          const defaults = createDemoProject();
          return upgradeLegacyDemoNames({
            ...defaults,
            ...parsed,
            printConfig: {
              ...defaults.printConfig,
              ...(parsed.printConfig ?? {}),
            },
          });
        }
      }
    } catch {
      // ignore
    }
  }
  return createDemoProject();
}

export async function saveProject(project: CardProject): Promise<void> {
  const payload: CardProject = {
    ...project,
    updatedAt: Date.now(),
  };
  try {
    await set(PROJECT_STORAGE_KEY, payload);
  } catch {
    try {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Quota or private browsing fallback — fail silently
    }
  }
}

export function downloadProjectJson(project: CardProject): void {
  const slug =
    project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'christmas-insert';
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-backup.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseProjectJsonFile(file: File): Promise<CardProject> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<CardProject>;
  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error('This JSON file does not look like a Yuletide Press backup.');
  }
  const defaults = createDemoProject();
  return {
    ...defaults,
    ...parsed,
    isDemo: false,
    updatedAt: Date.now(),
    printConfig: {
      ...defaults.printConfig,
      ...(parsed.printConfig ?? {}),
    },
  };
}
