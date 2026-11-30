import { PrismaClient } from '@prisma/client';
import { execSync } from 'node:child_process';

const prisma = new PrismaClient();

async function main() {
  const existingCount = await prisma.product.count();
  if (existingCount > 0) {
    console.log(
      `Database already contains ${existingCount} product(s) — skipping initial seed.`
    );
    return;
  }

  console.log('Empty database detected on first boot — running initial catalog seed...');
  execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' });
}

main()
  .catch((err) => {
    console.error('Seed-if-empty error:', err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
