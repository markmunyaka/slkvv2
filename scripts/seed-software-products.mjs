import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  {
    name: 'NumGen Pro - USA Phone Number Generator & Carrier Validator',
    slug: 'numgen-pro',
    description: 'Professional desktop software for generating and validating US phone numbers with real-time carrier detection.',
    price: 49.99,
    priceUnit: 'onetime',
    features: JSON.stringify([
      'Generate 1-10,000 numbers per batch',
      'Filter by state or custom area codes',
      'Verify via NumVerify API (carrier, line type, validity)',
      'Auto-save results organized by carrier (Verizon, ATT, T-Mobile, etc.)',
      'Export: All | Valid | Mobile | Landline | VoIP | Active',
      'Multi-API key rotation (beat rate limits)',
      'Live statistics panel',
      'Clean modern GUI',
    ]),
    useCases: JSON.stringify([
      'Lead generation & validation',
      'SMS/call campaign preparation',
      'Telecom market research',
      'Data cleaning & enrichment',
    ]),
    requirements: JSON.stringify([
      '🪟 Windows 10 or 11',
      '🔑 NumVerify API Key (free tier available at numverify.com)',
    ]),
    badges: JSON.stringify([
      '🪟 Windows 10/11',
      '🔑 NumVerify API (free tier available)',
      '📥 Instant Download',
    ]),
    icon: '📱',
    isActive: true,
    sortOrder: 1,
  },
  {
    name: 'Email Toolkit — Verifier & Sorter',
    slug: 'email-toolkit',
    description: 'Elevate your email list management with professional-grade organization. Validate addresses and sort by hosting provider automatically.',
    price: 39.99,
    priceUnit: 'onetime',
    features: JSON.stringify([
      'Verifier validates every address through syntax, DNS, and live SMTP checks',
      'Instantly categorizes results into valid.txt, invalid.txt, and unknown.txt files',
      'Sorter identifies hosting provider (Google, Microsoft 365, IONOS, Zimbra, Zoho, OVH, and 40+ others)',
      'Live MX lookup automatically sorts each provider into its own dedicated file',
      'Pause / Resume / Stop controls for full processing control',
      'Multi-threaded processing for maximum speed',
      'Real-time saving with progress bar',
      'EXE export capabilities',
    ]),
    useCases: JSON.stringify([
      'Email list cleaning before campaigns',
      'Bounce rate reduction',
      'Provider-based segmentation',
      'Inbox placement optimization',
    ]),
    requirements: JSON.stringify([
      '🪟 Windows',
      '📄 .txt or .csv email lists',
    ]),
    badges: JSON.stringify([
      '🪟 Windows',
      '📄 .txt / .csv compatible',
      '📥 Instant Download',
    ]),
    icon: '📬',
    isActive: true,
    sortOrder: 2,
  },
  {
    name: 'Direct Mailer V2 — Proxy-Based Email Bomber',
    slug: 'direct-mailer',
    description: 'No SMTP needed. Pure direct sending through proxies only. Faster. Smarter. Deadlier. This upgraded beast comes with full validation, smart bounce cleaning, and stealth rate limiting.',
    price: 69.99,
    priceUnit: 'onetime',
    features: JSON.stringify([
      'Full RFC 5321/5322 Email Validation + SMTP VRFY pre-check',
      'Smart Bounce Listener (auto cleans dead emails)',
      'Per-Domain Rate Limiting (stealth mode activated)',
      'Full SMTP Auth Support (for those who still wanna relay)',
      'Auto List-Unsubscribe Headers (better deliverability)',
      'SQLite Results Database + Full Reports & Stats',
      'IP Reputation Pre-Check (know before you blow)',
      'TLS Certificate Enforcement Option',
      'Beautiful Template Editor with Live Preview',
      'Full CLI Feature Parity',
    ]),
    useCases: JSON.stringify([
      'Proxy-based direct mail campaigns',
      'Stealth email delivery without SMTP relays',
      'Bulk outreach with inbox placement optimization',
      'Automated bounce cleaning & reputation management',
    ]),
    requirements: JSON.stringify([
      '🪟 Windows',
      '🌐 Proxy list (HTTP/SOCKS5)',
      '📧 Email target list (.txt/.csv)',
    ]),
    badges: JSON.stringify([
      '🪟 Windows',
      '🔥 Proxy-Based',
      '📥 Instant Download',
      'V2.2',
    ]),
    icon: '💣',
    isActive: true,
    sortOrder: 3,
  },
];

async function seed() {
  console.log('Seeding software products...');

  for (const product of products) {
    await prisma.softwareProduct.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
    console.log(`  ✓ ${product.name}`);
  }

  console.log('Done seeding 3 software products.');
  await prisma.$disconnect();
}

seed().catch((e) => {
  console.error('Seed failed:', e);
  prisma.$disconnect();
  process.exit(1);
});