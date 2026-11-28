export interface ClientEntity {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  accentColor: string;
  logoUrl?: string;
  websiteUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

/**
 * Initial client partners displayed in the Our Clients showcase.
 * Ready to be synced to and managed dynamically from the Supabase `clients` table
 * and `client-logos` storage bucket.
 */
export const DEFAULT_CLIENTS: ClientEntity[] = [
  {
    id: 'client-casmura',
    slug: 'casmura-contract',
    name: 'CASMURA',
    subtitle: 'CONTRACT',
    accentColor: '#b38a2c',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'client-hauser',
    slug: 'hauser-germany',
    name: 'HAUSER',
    subtitle: 'Germany',
    accentColor: '#198c83',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'client-bcas',
    slug: 'bcas-campus',
    name: 'BCAS',
    subtitle: 'CAMPUS',
    accentColor: '#1c4779',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'client-advantis',
    slug: 'advantis',
    name: 'ADVANTIS',
    subtitle: '',
    accentColor: '#1c4779',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'client-ooyoo',
    slug: 'ooyoo',
    name: 'OOYOO',
    subtitle: '',
    accentColor: '#c49b2c',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'client-tanjore',
    slug: 'tanjore-xplore-lanka',
    name: 'Tanjore',
    subtitle: 'XPLORE LANKA',
    accentColor: '#587898',
    displayOrder: 6,
    isActive: true,
  },
  {
    id: 'client-golden-wings',
    slug: 'golden-wings',
    name: 'GOLDEN',
    subtitle: 'Wings',
    accentColor: '#b38a2c',
    displayOrder: 7,
    isActive: true,
  },
  {
    id: 'client-akrich',
    slug: 'akrich-solutions',
    name: 'AKRICH',
    subtitle: 'SOLUTIONS',
    accentColor: '#1c4779',
    displayOrder: 8,
    isActive: true,
  },
  {
    id: 'client-yuva-lens',
    slug: 'yuva-lens',
    name: 'YUVA LENS',
    subtitle: '',
    accentColor: '#222222',
    displayOrder: 9,
    isActive: true,
  },
  {
    id: 'client-foxita',
    slug: 'foxita',
    name: 'FOXITA',
    subtitle: '',
    accentColor: '#333333',
    displayOrder: 10,
    isActive: true,
  },
  {
    id: 'client-glamora',
    slug: 'glamora',
    name: 'glamora',
    subtitle: '',
    accentColor: '#7b5aa6',
    displayOrder: 11,
    isActive: true,
  },
  {
    id: 'client-manetha',
    slug: 'manetha-holdings',
    name: 'MANETHA',
    subtitle: 'HOLDINGS',
    accentColor: '#a8202c',
    displayOrder: 12,
    isActive: true,
  },
];
