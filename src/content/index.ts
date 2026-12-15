import type { ImageRecord, MoonContent } from './types';
import imagesJson from './images.json';

// Content files are loaded eagerly (they are small). Moons without a file yet
// simply have no content: the profile then shows facts only.
const files = import.meta.glob<MoonContent>('./moons/*.json', { eager: true, import: 'default' });

const byId = new Map<string, MoonContent>();
for (const c of Object.values(files)) byId.set(c.id, c);

export const images = imagesJson as ImageRecord[];
export const contentFor = (moonId: string): MoonContent | undefined => byId.get(moonId);
export const imageById = (id: string | null | undefined) => (id ? images.find((i) => i.id === id) : undefined);
export const allContent = () => [...byId.values()];
