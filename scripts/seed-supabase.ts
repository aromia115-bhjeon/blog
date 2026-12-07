/**
 * Seed script to upsert INITIAL_CONTENT_ITEMS into Supabase `blog_items`.
 *
 * Usage (Node 22+):
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node --experimental-strip-types scripts/seed-supabase.ts
 * or with VITE_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env
 */
import { createClient } from '@supabase/supabase-js';
import { INITIAL_CONTENT_ITEMS } from '../src/data/blogData.ts';
import type { ContentItem } from '../src/types/blog.ts';

function toBlogItemRow(item: ContentItem) {
  return {
    id: item.id,
    no: item.step,
    category: item.category,
    title: item.title,
    subtitle: item.subtitle ?? null,
    body: item.description ?? '',
    tags: Array.isArray(item.tags) ? item.tags : [],
    media_url: item.mediaUrl ?? null,
    thumbnail_url: item.imageUrl ?? item.mediaUrl ?? null,
    audio_url: item.audioUrl ?? null,
    external_link: item.externalUrl ?? null,
    meta: {
      year: item.year,
      prompt: item.prompt ?? null,
      promptEn: item.promptEn ?? null,
      promptKo: item.promptKo ?? null,
      aiTool: item.aiTool ?? null,
      directorNote: item.directorNote ?? null,
      artist: item.artist ?? null,
      duration: item.duration ?? null,
      styleText: item.styleText ?? null,
      audioFileName: item.audioFileName ?? null,
      hasUploadedAudio: Boolean(item.hasUploadedAudio),
      demoType: item.demoType ?? null,
    },
    is_new: false,
    created_at: item.createdAt || new Date().toISOString(),
  };
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error(
      'Missing SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY environment variables.',
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const rows = INITIAL_CONTENT_ITEMS.map(toBlogItemRow);
  const { data, error } = await supabase
    .from('blog_items')
    .upsert(rows, { onConflict: 'id' })
    .select('id, no, category');

  if (error) {
    console.error('Supabase seed failed:', error.message);
    process.exit(1);
  }

  console.log(`Seeded ${data?.length ?? rows.length} blog_items rows successfully.`);
}

main().catch((err) => {
  console.error('Unexpected error during seeding:', err);
  process.exit(1);
});
