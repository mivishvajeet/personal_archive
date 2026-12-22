export type CinemaSceneId = 'prestige' | 'ford' | 'batman' | 'dune';

export interface CinemaSceneConfig {
  id: CinemaSceneId;
  num: string;
  label: string;
  year: string;
  glow: string;
  // Drop watermark-free looping clips into /public/cinema/<file>.mp4 and set the path here
  // e.g. '/cinema/prestige.mp4'
  videoSrc?: string;
}

export const CINEMA_SCENES: CinemaSceneConfig[] = [
  {
    id: 'prestige',
    num: '01',
    label: 'The Prestige',
    year: '2006',
    glow: 'rgba(56, 152, 178, 0.16)',
  },
  {
    id: 'ford',
    num: '02',
    label: 'Ford v Ferrari',
    year: '2019',
    glow: 'rgba(218, 138, 62, 0.15)',
  },
  {
    id: 'batman',
    num: '03',
    label: 'The Batman',
    year: '2022',
    glow: 'rgba(208, 62, 42, 0.18)',
  },
  {
    id: 'dune',
    num: '04',
    label: 'Dune',
    year: '2021',
    glow: 'rgba(206, 162, 92, 0.16)',
  },
];
