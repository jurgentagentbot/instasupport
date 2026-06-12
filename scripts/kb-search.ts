// Dev-only: eyeball KB retrieval quality from the command line.
//
//   npx tsx scripts/kb-search.ts --seed          # insert two tiny sample pages
//   npx tsx scripts/kb-search.ts "how do I reset my password"
//
// Talks to whatever database the env points at (the local emulator when
// DATA_CONNECT_EMULATOR_HOST is set — same rule as the app).

import { upsertKbPage, searchKbChunks } from '../lib/kb';

const SAMPLE_PAGES = [
  {
    notionPageId: 'sample-passwords',
    pageTitle: 'Account access & passwords',
    pageUrl: 'https://www.notion.so/sample-passwords',
    content: [
      'To reset your password, open the login page and click "Forgot password".',
      'We will email you a reset link valid for 24 hours.',
      'If you no longer have access to your email, contact support and we will verify your identity manually.',
    ].join('\n\n'),
  },
  {
    notionPageId: 'sample-billing',
    pageTitle: 'Billing & refunds',
    pageUrl: 'https://www.notion.so/sample-billing',
    content: [
      'Refunds are issued within 14 days of purchase, back to the original payment method.',
      'Invoices are sent monthly to the billing contact on the account.',
      'EU customers are charged VAT according to their country of residence.',
    ].join('\n\n'),
  },
];

async function main() {
  const arg = process.argv.slice(2).join(' ').trim();
  if (!arg) {
    console.error('usage: npx tsx scripts/kb-search.ts --seed | "<query>"');
    process.exit(1);
  }

  if (arg === '--seed') {
    for (const page of SAMPLE_PAGES) {
      const chunks = await upsertKbPage(page);
      console.log(`upserted ${page.notionPageId}: ${chunks} chunk(s)`);
    }
    return;
  }

  const hits = await searchKbChunks(arg, 6);
  if (!hits.length) {
    console.log('(no chunks in the KB)');
    return;
  }
  for (const [i, hit] of hits.entries()) {
    console.log(`#${i + 1} [${hit.pageTitle} · chunk ${hit.chunkIndex}]`);
    console.log(`   ${hit.content.replace(/\s+/g, ' ').slice(0, 120)}…\n`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
