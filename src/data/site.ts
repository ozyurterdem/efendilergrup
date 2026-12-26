/**
 * Site-wide constants — tek kaynak (single source of truth).
 *
 * Component'ler i18n (dil çevirisi) için `useTranslations(locale)` kullanır,
 * ama sayılar (skus, countries), adres, ülke listeleri gibi DİLDEN BAĞIMSIZ
 * veriler buradan okunur. Böylece:
 *   - tr.json / en.json / ru.json'da kopya sayı tutmuyoruz
 *   - İstatistik güncellerken tek yer (bu dosya) değişir
 *   - TypeScript `as const` ile tam tip güvenliği sağlanır
 *
 * Sertifika ve üyelik beyanı kuralı:
 *   - "current" = belgesi elde, yayında gösterilir
 *   - "target"  = hedeflenen, yayında GÖSTERİLMEZ
 *
 * Bir beyan ancak belge numarası ya da doğrulama bağlantısı elde olduğunda
 * 'current' yapılır. Bileşenler listeyi doğrudan değil `heldCertifications`,
 * `heldMemberships` ve `isHeldCertification` üzerinden okur; böylece
 * belgesi olmayan hiçbir ad sayfaya inmez.
 */

type ClaimStatus = 'current' | 'target';

interface CertificationEntry {
  key: string;
  name: string;
  full: string;
  status: ClaimStatus;
}

interface MembershipEntry {
  name: string;
  status: ClaimStatus;
}

const certifications: readonly CertificationEntry[] = [
  { key: 'gots', name: 'GOTS', full: 'Global Organic Textile Standard', status: 'target' },
  { key: 'oeko-tex', name: 'OEKO-TEX', full: 'OEKO-TEX Standard 100', status: 'target' },
  { key: 'iso-9001', name: 'ISO 9001', full: 'Quality Management', status: 'target' },
  { key: 'iso-14001', name: 'ISO 14001', full: 'Environmental Management', status: 'target' },
  { key: 'ica', name: 'ICA', full: 'International Cotton Association', status: 'target' },
];

const memberships: readonly MembershipEntry[] = [
  { name: 'Textile Exchange', status: 'target' },
  { name: 'Akdeniz Tekstil Birliği', status: 'target' },
];

export const site = {
  name: 'Efendiler Grup',
  legalName: 'EFEND\u0130LER GRUP PAMUK \u0130TH. \u0130HR. LTD. \u015eT\u0130.',
  founded: 2021,

  address: {
    line1: 'Hal Mah. 6025 sk. No 108/A',
    district: 'Akdeniz',
    city: 'Mersin',
    country: 'T\u00fcrkiye',
    coordinates: { lat: 36.812, lng: 34.641 },
  },

  contact: {
    email: 'info@efendilergrup.com',
    phone: '', // bo\u015fken hi\u00e7bir yerde g\u00f6sterilmez; E.164 d\u0131\u015f\u0131 bi\u00e7im yaz\u0131labilir
    whatsapp: '',
  },

  /** Teklif formu forms-relay'e gider; `siteKey` relay'in sites.toml anahtarıdır. */
  forms: {
    endpoint: 'https://forms.siberkale.com/relay',
    siteKey: 'efendilergrup',
  },

  social: {
    linkedin: '',
    instagram: '',
  },

  certifications,
  memberships,

  /**
   * Pazarlar — 3 bölge, toplam 14+ ülke. GlobalMap bölgesel listede
   * kullan\u0131l\u0131yor ama \u00fclke isimleri orada i18n'den geliyor (Rusça/Türkçe
   * \u00e7eviriler i\u00e7in). Bu yap\u0131, program yaz\u0131l\u0131mı i\u00e7in (SEO JSON-LD
   * "areaServed", sitemap kategori metadata'sı vb.) kullan\u0131l\u0131yor.
   */
  markets: {
    central_asia: [
      'Azerbaijan', 'Turkmenistan', 'Kazakhstan',
      'Uzbekistan', 'Kyrgyzstan',   'Tajikistan',
    ],
    asia_pacific: [
      'China',      'India',        'Pakistan',
      'Bangladesh', 'Vietnam',      'Thailand',
    ],
    eu_us_me: [
      'Germany',       'Italy', 'Spain',
      'United States', 'UAE',   'Saudi Arabia',
    ],
  },

  /**
   * Stats — Numbers component ve Hero "At a glance" kartı buradan okuyor.
   * G\u00fcncelleme noktas\u0131 sadece burada — tr.json / en.json / ru.json'da sayı TUTMA.
   */
  stats: {
    countries: 14,
    skus: 21,
    categories: 4,
    responseHours: 24,
  },
} as const;

const isHeld = (entry: { status: ClaimStatus }): boolean => entry.status === 'current';

/** Belgesi elde olan sertifikalar. Yayında yalnız bunlar gösterilir. */
export const heldCertifications = site.certifications.filter(isHeld);

/** Teyitli üyelikler. Yayında yalnız bunlar gösterilir. */
export const heldMemberships = site.memberships.filter(isHeld);

/** Ürün verisindeki bir sertifika etiketi, elde olan bir sertifikaya mı ait? */
export const isHeldCertification = (label: string): boolean =>
  heldCertifications.some((c) => label.toUpperCase().startsWith(c.name.toUpperCase()));

export const seo = {
  defaultOgImage: '/og-default.jpg',
  twitter: '@efendilergrup',
} as const;

export type Site = typeof site;
export type Certification = Site['certifications'][number];
export type MarketRegion = keyof Site['markets'];
