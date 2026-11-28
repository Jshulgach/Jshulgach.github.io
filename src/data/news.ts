import snapshot from '../../lib/updates-snapshot.json';
export const coverage = [...snapshot.coverage].sort((a,b)=>b.date.localeCompare(a.date));
export const fellowship = { label: '2026–27 cohort', title: 'Innovation Commercialization Fellow', outlet: 'CMU Swartz Center', url: 'https://www.cmu.edu/swartz-center-for-entrepreneurship/faculty-and-deep-tech-resources/phd-innovation-commercialization-fellows/2026-27-cohort-announcement.html' };
export const formatNewsDate = (date: string) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

