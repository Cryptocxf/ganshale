export type CityPalette = { top: string; bottom: string; ink: string; muted: string; lot: string; label: string; line: string; accent: string; active: string; road: string; leaf: string; filter: string }
const palettes: Record<string, CityPalette> = {
  default: { top:'#fdfaf5',bottom:'#eee8db',ink:'#263a3d',muted:'#768181',lot:'#ede9de',label:'#fffdf6',line:'#d8d6ca',accent:'#268b82',active:'#d6e9df',road:'#c6c8c4',leaf:'#8ca56f',filter:'saturate(.8)' },
  minimal: { top:'#ffffff',bottom:'#f3f5f6',ink:'#20282d',muted:'#66747c',lot:'#edf0f1',label:'#ffffff',line:'#d4dce0',accent:'#344d59',active:'#dce6eb',road:'#d3dce0',leaf:'#99aca2',filter:'saturate(.4) brightness(1.08)' },
  ember: { top:'#fffaf3',bottom:'#efe2d0',ink:'#604635',muted:'#948170',lot:'#eee6d8',label:'#fffaf1',line:'#d9cdb9',accent:'#ae6736',active:'#eddbc5',road:'#c9c1b4',leaf:'#9ca777',filter:'sepia(.1) saturate(.8)' },
  dark: { top:'#111c2b',bottom:'#1b3440',ink:'#e4f3f6',muted:'#a0b5c0',lot:'#253e4b',label:'#304d5b',line:'#466171',accent:'#32c8dc',active:'#225b68',road:'#405f6d',leaf:'#6a9b99',filter:'brightness(.78) saturate(.72) hue-rotate(8deg)' },
  aurora: { top:'#fbf9ff',bottom:'#e4dcfa',ink:'#3a2b61',muted:'#7a6b98',lot:'#e5dcf4',label:'#fffaff',line:'#c8b8e7',accent:'#8255d2',active:'#d8c2f3',road:'#c5b7df',leaf:'#9b9daf',filter:'hue-rotate(25deg) saturate(.7)' },
  ocean: { top:'#f1fbff',bottom:'#cce7f5',ink:'#164764',muted:'#517f98',lot:'#d4e9f1',label:'#f8fdff',line:'#9fc8d9',accent:'#138fc2',active:'#a9d9ee',road:'#a4cadb',leaf:'#77a7a1',filter:'hue-rotate(8deg) saturate(.8)' },
  forest: { top:'#f4fcf5',bottom:'#d4eadd',ink:'#214d3c',muted:'#638574',lot:'#d6e8db',label:'#f8fff8',line:'#a5c8b0',accent:'#28825c',active:'#aed7bd',road:'#afc9b6',leaf:'#68a679',filter:'sepia(.15) saturate(.55)' },
  sakura: { top:'#fff8fb',bottom:'#f6dfe9',ink:'#61364d',muted:'#9a7083',lot:'#f0dce5',label:'#fffafd',line:'#dbb7c9',accent:'#c65a8d',active:'#efbfd5',road:'#d6baca',leaf:'#b395a1',filter:'hue-rotate(330deg) saturate(.6)' },
  sunset: { top:'#fffbf1',bottom:'#f4ddba',ink:'#6a431e',muted:'#a07c51',lot:'#f1dfc2',label:'#fffbed',line:'#ddbf8d',accent:'#d18322',active:'#f0ce8f',road:'#d5bc91',leaf:'#b0ac7b',filter:'sepia(.25) saturate(1.05)' },
}
palettes.paper={...palettes.default,ink:'#403b34',muted:'#786e60',accent:'#756349',line:'#bcb09c'}
palettes.lavender={...palettes.aurora,ink:'#48405d',muted:'#766c8a',accent:'#927ba9'}
palettes.neon={...palettes.dark,ink:'#ecfaff',muted:'#b3c7dc',accent:'#60e4eb',active:'#253b64'}
export const cityPalette = (skin?: string): CityPalette => palettes[skin || 'default'] || palettes.default
