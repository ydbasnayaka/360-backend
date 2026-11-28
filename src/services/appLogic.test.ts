import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAND_LOGO_REGISTRY, resolveBrandLogoPng } from '../config/brandLogos';
import { ECOSYSTEM_BRANDS } from '../data/brands';
import { DEFAULT_CLIENTS } from '../data/clients';
import { buildSupabaseHeaders, resolveMediaUrl } from './supabaseConfig';
import { mapSupabaseNewsRow } from './newsService';
import {
  getBrandSlidePageCount,
  getNextBrandSlidePage,
  mapSupabaseBrandRow,
} from './brandService';
import { mapSupabaseClientRow } from './clientService';
import { buildSupabaseSeedBundle } from './supabaseSync';
import { buildWhatsAppUrl, getNextPromptIndex, WHATSAPP_PROMPTS } from '../components/WhatsAppWidget';

test('brand logo registry uses /assets/logo/ paths exclusively with zero /assets/aistudio/ paths', () => {
  for (const entry of Object.values(BRAND_LOGO_REGISTRY)) {
    if (!entry.png) continue;
    const paths = [
      entry.png.original,
      entry.png.black,
      entry.png.white,
      entry.png.icon,
      entry.png.horizontalOriginal,
    ].filter((value): value is string => Boolean(value));

    for (const assetPath of paths) {
      assert.ok(
        assetPath.startsWith('/assets/logo/'),
        `Expected ${assetPath} to start with /assets/logo/`
      );
      assert.ok(
        !assetPath.includes('/assets/aistudio/'),
        `Found stale aistudio reference in ${assetPath}`
      );
    }
  }

  assert.equal(
    BRAND_LOGO_REGISTRY['360'].png?.icon,
    '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5_e4752958.png'
  );
  const resolved = resolveBrandLogoPng('360', 'dark');
  assert.equal(resolved?.src, '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png');
});

test('ecosystem exposes exactly the 4 core brands in requested order', () => {
  assert.deepEqual(
    ECOSYSTEM_BRANDS.map((b) => b.slug),
    ['rewave-studio', 'nexcen', 'bizfin-corporate', 'hire-now-lanka']
  );
  assert.equal(getBrandSlidePageCount(ECOSYSTEM_BRANDS.length, 2), 2);
  assert.equal(getNextBrandSlidePage(0, 'next', ECOSYSTEM_BRANDS.length, 2), 1);
  assert.equal(getNextBrandSlidePage(1, 'next', ECOSYSTEM_BRANDS.length, 2), 0);
  assert.equal(getNextBrandSlidePage(0, 'prev', ECOSYSTEM_BRANDS.length, 2), 1);
});

test('resolveMediaUrl handles local paths, external URLs, and Supabase Storage paths cleanly', () => {
  assert.equal(resolveMediaUrl('/assets/images/test.jpg'), '/assets/images/test.jpg');
  assert.equal(
    resolveMediaUrl('https://cdn.example.com/photo.jpg'),
    'https://cdn.example.com/photo.jpg'
  );
  assert.equal(
    resolveMediaUrl('news/launch-cover.jpg', {
      bucket: 'news-media',
      supabaseUrl: 'https://demo.supabase.co',
    }),
    'https://demo.supabase.co/storage/v1/object/public/news-media/news/launch-cover.jpg'
  );
  assert.equal(
    resolveMediaUrl('supabase://brand-media/nexcen/hero.jpg', {
      supabaseUrl: 'https://demo.supabase.co/',
    }),
    'https://demo.supabase.co/storage/v1/object/public/brand-media/nexcen/hero.jpg'
  );
});

test('mapSupabaseBrandRow and mapSupabaseClientRow convert snake_case DB rows and resolve Storage URLs', () => {
  const mappedBrand = mapSupabaseBrandRow(
    {
      id: 'b-new',
      slug: 'new-venture',
      name: 'New Venture',
      card_title: 'NEW VENTURE',
      card_subtitle: 'Advisory Solutions',
      short_category: 'Corporate Advisory',
      brand_group: 'corporate',
      logo_light_url: 'logos/new-venture/white.png',
      logo_dark_url: 'logos/new-venture/dark.png',
      banner_image_url: 'banners/new-venture/hero.jpg',
      gallery: [{ src: 'gallery/new-venture/01.jpg', alt: 'Studio', caption: 'Main floor' }],
      is_active: true,
    },
    4,
    { supabaseUrl: 'https://demo.supabase.co' }
  );

  assert.ok(mappedBrand);
  assert.equal(
    mappedBrand.logoLightUrl,
    'https://demo.supabase.co/storage/v1/object/public/360/logos/new-venture/white.png'
  );
  assert.equal(
    mappedBrand.bannerImage.src,
    'https://demo.supabase.co/storage/v1/object/public/360/banners/new-venture/hero.jpg'
  );
  assert.equal(mappedBrand.gallery?.length, 1);

  assert.equal(
    mapSupabaseBrandRow({ id: 'hidden', slug: 'hidden', name: 'Hidden', is_active: false }),
    null
  );

  const mappedClient = mapSupabaseClientRow(
    {
      id: 'c-1',
      slug: 'acme-corp',
      name: 'ACME CORP',
      subtitle: 'HOLDINGS',
      logo_url: 'logos/acme.png',
      is_active: true,
    },
    0,
    { supabaseUrl: 'https://demo.supabase.co' }
  );
  assert.ok(mappedClient);
  assert.equal(
    mappedClient.logoUrl,
    'https://demo.supabase.co/storage/v1/object/public/360/logos/acme.png'
  );
});

test('mapSupabaseNewsRow converts snake_case DB records and filters unpublished rows', () => {
  const unpublished = mapSupabaseNewsRow({
    id: 'draft-1',
    slug: 'draft-post',
    title: 'Draft Article',
    is_published: false,
  });
  assert.equal(unpublished, null);

  const mapped = mapSupabaseNewsRow(
    {
      id: 'sup-1',
      slug: 'supabase-launch',
      title: 'Supabase Backend Connected',
      category: 'Technology & Transformation',
      division_name: '360 Management',
      brand_id: '360',
      published_at: '2026-11-28',
      published_label: 'November 2026',
      cover_image_url: 'articles/cover.jpg',
      short_intro: 'Live CMS dispatch powered by Supabase.',
      content: 'First paragraph.\n\nSecond paragraph.',
      is_published: true,
    },
    0,
    { supabaseUrl: 'https://demo.supabase.co' }
  );

  assert.ok(mapped);
  assert.equal(mapped.slug, 'supabase-launch');
  assert.equal(
    mapped.coverImage.src,
    'https://demo.supabase.co/storage/v1/object/public/360/articles/cover.jpg'
  );
  assert.deepEqual(mapped.content, ['First paragraph.', 'Second paragraph.']);
});

test('buildSupabaseSeedBundle prepares all 4 brands, clients, news, and deduplicated Storage assets', () => {
  const bundle = buildSupabaseSeedBundle();
  assert.equal(bundle.brands.length, 4);
  assert.equal(bundle.clients.length, DEFAULT_CLIENTS.length);
  assert.equal(bundle.newsArticles.length, 5);
  assert.ok(bundle.storageAssets.length >= 6);
  for (const item of bundle.storageAssets) {
    assert.ok(item.localPath.startsWith('/assets/'));
    assert.ok(item.objectPath.length > 0);
  }
});

test('WhatsApp helpers build valid wa.me links and cycle prompts safely', () => {
  const url = buildWhatsAppUrl('+94 78 989 8498', 'Hello 360');
  assert.equal(url, 'https://wa.me/94789898498?text=Hello%20360');

  assert.equal(getNextPromptIndex(0, WHATSAPP_PROMPTS.length), 1);
  assert.equal(getNextPromptIndex(WHATSAPP_PROMPTS.length - 1, WHATSAPP_PROMPTS.length), 0);
});

test('buildSupabaseHeaders omits Bearer header for sb_publishable keys and sets it for JWTs', () => {
  const pubHeaders = buildSupabaseHeaders('sb_publishable_demo_key_123');
  assert.equal(pubHeaders.apikey, 'sb_publishable_demo_key_123');
  assert.equal(pubHeaders.Authorization, undefined);

  const jwtHeaders = buildSupabaseHeaders('header.payload.signature');
  assert.equal(jwtHeaders.apikey, 'header.payload.signature');
  assert.equal(jwtHeaders.Authorization, 'Bearer header.payload.signature');
});

