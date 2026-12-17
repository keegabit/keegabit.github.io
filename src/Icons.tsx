import { siGithub, siOpenai, siSteam, siX, siYoutube } from 'simple-icons'

const brands = { github: siGithub, openai: siOpenai, steam: siSteam, x: siX, youtube: siYoutube }
const paths = {
  pause: 'M8 5v14M16 5v14',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6-6-6 6 6 6',
  diagonal: 'M5.5 18.5 18 6M6.5 6H18v11.5',
  close: 'm5 5 14 14M19 5 5 19',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  moon: 'M20.6 14.1a9 9 0 1 1-10.7-10.7A8 8 0 0 0 20.6 14.1Z',
  sun: 'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42',
  play: 'M6 4.8a1.6 1.6 0 0 1 2.45-1.36l11.6 7.2a1.6 1.6 0 0 1 0 2.72l-11.6 7.2A1.6 1.6 0 0 1 6 19.2Z',
  spark: 'M10 1c1.6 7.6 2.4 8.4 10 10-7.6 1.6-8.4 2.4-10 10C8.4 13.4 7.6 12.6 0 11 7.6 9.4 8.4 8.6 10 1Zm9 13q.8 3.8 4.5 4.5Q19.8 19.2 19 23q-.8-3.8-4.5-4.5Q18.2 17.8 19 14Z',
}

export function Icon({ name, size = 20 }: { name: keyof typeof brands | keyof typeof paths; size?: number }) {
  const brand = name in brands
  const filled = brand || name === 'play' || name === 'spark'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'}>
      <path d={brand ? brands[name as keyof typeof brands].path : paths[name as keyof typeof paths]}
        stroke={filled ? 'none' : 'currentColor'} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const socials = [
  ['github', 'GitHub', 'https://github.com/keegabit'],
  ['x', 'X', 'https://x.com/keegabit'],
  ['youtube', 'YouTube', 'https://www.youtube.com/@keegabit'],
] as const

export function Socials() {
  return (
    <div className="socials">
      {socials.map(([name, label, url]) => (
        <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}>
          <Icon name={name} size={name === 'x' ? 18 : 22} />
        </a>
      ))}
    </div>
  )
}
