// The blog's sections, in the order the homepage shows them. Each one with a `category` gets its own page
// (src/pages/[section].astro) and a cover picture on the homepage. The menus are in layouts/Base.astro.
import type { ImageMetadata } from 'astro';
import { issues } from './khabaru';
import healthcare from '../content/posts/2023-11-28-empowering-patients-in-healthcare-a-path-to-informed-decision-making-and-improved-outcomes/patient-family-nurse.jpg';
import tobacco from '../content/posts/2026-05-31-whose-responsibility-is-law-enforcement/cafe-no-smoking.jpg';
import kaani from '../content/posts/2026-12-24-beyond-kaani-building-a-more-resilient-maldives/ruined-houses-cover.jpg';
import running from '../content/posts/2026-12-19-i-said-yes-then-i-asked-how-far/i-said-yes-finish-line.jpg';
import ujaala from '../images/sections/ujaala-ukulhas.jpg';
import khabaru from '../images/sections/sarukaaruge-khabaru.jpg';
import mark from '../content/pages/ujaala-ukulhas-mark.png';

export interface Section {
  slug: string; en: string; dv: string;
  /** Cover picture, and which part of it to keep when it is cropped. */
  pic: ImageMetadata; pos: string;
  /** The `category` its articles carry. The 1940s archive has none: it has its own page. */
  category?: string;
  description?: string; introEn?: string; introDv?: string;
  mark?: ImageMetadata;
}

export const sections: Section[] = [
  {
    slug: 'healthcare', category: 'Healthcare', en: 'Healthcare', dv: 'ޞިއްޙަތު', pic: healthcare, pos: 'center 30%',
    description: "Healthcare: writing on patient care and patients' rights, from empowering patients to protecting their privacy.",
    introEn: "Writing on patient care and patients' rights: empowering patients, protecting their privacy, and how healthcare can serve people better.",
    introDv: "ބަލިމީހުންގެ ޙައްޤުތަކާއި ފަރުވާއާ ބެހޭ ލިޔުންތައް: ބަލިމީހުން ބާރުވެރިކުރުމާއި، އެމީހުންގެ ސިއްރުތައް ރައްކާތެރިކުރުމާއި، ޞިއްޙީ ޚިދުމަތް ރަނގަޅުކުރުން.",
  },
  {
    slug: 'tobacco-control', category: 'Tobacco Control', en: 'Tobacco Control', dv: 'ދުންފަތު ކޮންޓްރޯލް', pic: tobacco, pos: '60% center',
    description: "Tobacco Control: years of advocacy for a tobacco-free Maldives, from the old blogs to today.",
    introEn: "Years of advocating for a tobacco-free Maldives: the laws, the loopholes and the industry's tactics, from my earliest articles onwards.",
    introDv: "ދުންފަތުން ސަލާމަތް ދިވެހިރާއްޖެއަކަށް ވަކާލާތުކުރަމުން އައި އަހަރުތައް: ޤާނޫނުތަކާއި، ހަނިދޮރުތަކާއި، ދުންފަތު ކުންފުނިތަކުގެ އުކުޅުތައް، އެންމެ ފުރަތަމަ ލިޔުންތަކުން ފެށިގެން.",
  },
  {
    slug: 'beyond-kaani', category: 'Beyond Kaani', en: 'Beyond Kaani', dv: 'ކާނި ތޫފާނަށް ފަހު', pic: kaani, pos: 'center',
    description: "Beyond Kaani: a series on Cyclone Kaani, extreme weather and how the Maldives prepares for what comes next.",
    introEn: "A series on Cyclone Kaani and what comes after: the history of extreme weather in the Maldives, and how we prepare for the next one.",
    introDv: "ކާނި ތޫފާނާއި އޭގެ ފަހުން: ދިވެހިރާއްޖޭގައި ހިނގާފައިވާ ސަޚްތު މޫސުމުގެ ތާރީޚާއި، އަންނަ ހާދިސާއަށް ތައްޔާރުވާނެ ގޮތް.",
  },
  {
    slug: 'ujaala-ukulhas', category: 'Ujaala Ukulhas', en: 'Ujaala Ukulhas', dv: 'އުޖާލާ އުކުޅަސް', pic: ujaala, pos: 'center', mark,
    description: "Ujaala Ukulhas: the journey to make Ukulhas the first healthy island in the Maldives.",
    introEn: "The journey to make Ukulhas the first healthy island in the Maldives. Every article on the project, from the first idea onwards.",
    introDv: "އުކުޅަހަކީ ރާއްޖޭގެ ފުރަތަމަ ދުޅަހެޔޮ ރަށަށް ހެދުމަށް ކުރަމުންދާ ދަތުރު. މި މަޝްރޫޢާ ގުޅޭގޮތުން، އެންމެ ފުރަތަމަ ޚިޔާލުން ފެށިގެން މިހާތަނަށް ލިޔެވިފައިވާ ހުރިހާ މަޒުމޫނެއް.",
  },
  {
    slug: 'random-thoughts', category: 'Random thoughts', en: 'Random Thoughts', dv: 'ޚިޔާލުތައް', pic: running, pos: 'center 66%',
    description: "Random Thoughts: opinions and passing reflections on life in the Maldives.",
    introEn: "Opinions and passing reflections: the things on my mind that don't fit anywhere else.",
    introDv: "ވަކި ބައެއްގެ ތެރެއަށް ނުވަންނަ، ސިކުނޑީގައި ޖެހޭ ޚިޔާލުތަކާއި ފިކުރުތައް.",
  },
  { slug: 'sarukaaruge-khabaru', en: 'The 1940s Archive', dv: 'ސަރުކާރުގެ ޚަބަރު', pic: khabaru, pos: 'center top' },
];

/** "5 articles" for a section. `groups` are all articles, a translated pair counting once. */
export function sectionCount(s: Section, groups: { data: { category: string } }[][]) {
  if (!s.category) return `${issues.length} issues`;
  const n = groups.filter((g) => g[0].data.category === s.category).length;
  return `${n} ${n === 1 ? 'article' : 'articles'}`;
}
