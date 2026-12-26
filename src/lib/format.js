export const norm = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
export const cleanCode = s => String(s || '').toUpperCase().replace(/[\s:]+/g, '');
export const isTBD = code => code.startsWith('TBD');
export const showCode = c => (isTBD(c) ? 'Code TBD' : c.replace(/^([A-Z]+)(\d)/, '$1 $2'));
export const uid = () => Math.random().toString(36).slice(2, 9);
export const total = courses => courses.reduce((s, c) => s + (+c.cr || 0), 0);
export const real = courses => courses.filter(c => !c.ph);

// Terms are numbers: n = semester n; 2y+.5 = summer after year y
export const termName = t => (t % 1 ? 'Summer ' + (t - 0.5) / 2 : 'Semester ' + t);
export const yearName = y => `AY ${y}-${(y % 100) + 1}`;
export const nowSem = y => {
  const d = new Date();
  return Math.min(8, Math.max(1, (d.getFullYear() - y) * 2 + (d.getMonth() >= 6 ? 1 : 0)));
};
export const courseLabel = c => (c.code ? showCode(c.code) + ' ' : '') + c.title;

export const PLATFORMS = { nptel: 'Swayam-NPTEL', coursera: 'Coursera', edx: 'edX', other: 'Another platform' };
export const KINDS = { course: 'Regular course', project: 'Project course', online: 'Online course', special: 'Special topics', ext: 'External exposure (IN 498)' };
export const platOf = c => c.plat || 'nptel';
