const paths = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  save: 'M6 3h12v18l-6-4-6 4Z',
  dice: 'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM8 8h.3M12 12h.3M16 16h.3',
  filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
  down: 'm6 9 6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  eye: 'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hide: 'M3 3l18 18M10 5Q17 4 22 12l-3 4M5 8l-3 4q6 9 14 6',
  star: 'M10 3Q11 12 19 13 11 14 10 23 9 14 1 13 9 12 10 3ZM19 1v6M16 4h6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  film: 'M2 5h20v14H2zM6 5v14M18 5v14M2 10h4m12 0h4M2 14h4m12 0h4',
  tv: 'M2 5h20v13H2zM8 21h8',
  book: 'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0ZM12 6v14',
  game: 'M7 6h10q4 0 5 12l-2 1-5-4H9l-5 4-2-1Q3 6 7 6M6 11h4M8 9v4M16 10h.2M18 12h.2',
  camera: 'M2 6h13v13H2zM15 10l7-4v13l-7-4',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q1-12 16 0',
  check: 'M4 12l5 5L20 6',
  heart: 'M12 21 3 12C-2 3 8 1 12 7 16 1 26 3 21 12Z'
};
export type Icon = keyof typeof paths;
export function I({
  n
}: {
  n: Icon;
}) {
  return <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={n === 'dice' ? 2.5 : 1.65} strokeLinecap="round" strokeLinejoin="round"><path d={paths[n]} /></svg>;
}
