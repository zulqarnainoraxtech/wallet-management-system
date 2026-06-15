// prisma/seed.ts
// Database seed script.
// Run with: npm run seed
//
// Creates:
//   - 2 users
//   - 2 wallets per user (4 wallets total)
//   - Sample transactions (deposits, withdrawals, a transfer)

import { PrismaClient, Prisma } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // ── Clean existing data ────────────────────────────────────────────────────
  // Delete in order to respect FK constraints
  await prisma.transaction.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.user.deleteMany();
  console.log('🗑️  Cleared existing data.');

  // ── Create Users ───────────────────────────────────────────────────────────
  const [alice, bob] = await Promise.all([
    prisma.user.create({
      data: { name: 'Alice Johnson', email: 'alice@example.com' },
    }),
    prisma.user.create({
      data: { name: 'Bob Smith', email: 'bob@example.com' },
    }),
  ]);
  console.log(`✅ Created users: ${alice.name}, ${bob.name}`);

  // ── Create Wallets ─────────────────────────────────────────────────────────
  const [aliceWallet1, aliceWallet2, bobWallet1, bobWallet2] = await Promise.all([
    prisma.wallet.create({
      data: {
        walletNumber: 'WLT-ALICE-001',
        userId: alice.id,
        balance: new Prisma.Decimal('5000.00'),
        status: 'ACTIVE',
      },
    }),
    prisma.wallet.create({
      data: {
        walletNumber: 'WLT-ALICE-002',
        userId: alice.id,
        balance: new Prisma.Decimal('1500.00'),
        status: 'ACTIVE',
      },
    }),
    prisma.wallet.create({
      data: {
        walletNumber: 'WLT-BOB-001',
        userId: bob.id,
        balance: new Prisma.Decimal('3000.00'),
        status: 'ACTIVE',
      },
    }),
    prisma.wallet.create({
      data: {
        walletNumber: 'WLT-BOB-002',
        userId: bob.id,
        balance: new Prisma.Decimal('0.00'),
        status: 'INACTIVE',
      },
    }),
  ]);
  console.log(
    `✅ Created wallets: ${aliceWallet1.walletNumber}, ${aliceWallet2.walletNumber}, ${bobWallet1.walletNumber}, ${bobWallet2.walletNumber}`
  );

  // ── Create Sample Transactions ─────────────────────────────────────────────
  // Initial funding transactions (to reflect the seeded balances)
  await prisma.transaction.createMany({
    data: [
      // Alice's first wallet — initial deposit + a withdrawal
      {
        walletId: aliceWallet1.id,
        type: 'DEPOSIT',
        amount: new Prisma.Decimal('5500.00'),
        description: 'Initial deposit',
      },
      {
        walletId: aliceWallet1.id,
        type: 'WITHDRAW',
        amount: new Prisma.Decimal('500.00'),
        description: 'ATM withdrawal',
      },
      // Alice's second wallet — simple deposit
      {
        walletId: aliceWallet2.id,
        type: 'DEPOSIT',
        amount: new Prisma.Decimal('2000.00'),
        description: 'Salary deposit',
      },
      {
        walletId: aliceWallet2.id,
        type: 'WITHDRAW',
        amount: new Prisma.Decimal('500.00'),
        description: 'Grocery shopping',
      },
      // Bob's first wallet — deposit and a transfer-in from Alice
      {
        walletId: bobWallet1.id,
        type: 'DEPOSIT',
        amount: new Prisma.Decimal('2000.00'),
        description: 'Initial deposit',
      },
      {
        walletId: bobWallet1.id,
        type: 'TRANSFER_IN',
        amount: new Prisma.Decimal('1000.00'),
        description: 'Transfer from wallet WLT-ALICE-001',
      },
      // Alice's wallet — corresponding transfer-out
      {
        walletId: aliceWallet1.id,
        type: 'TRANSFER_OUT',
        amount: new Prisma.Decimal('1000.00'),
        description: 'Transfer to wallet WLT-BOB-001',
      },
    ],
  });
  console.log('✅ Created sample transactions.');

  // ── Summary ────────────────────────────────────────────────────────────────
  const [userCount, walletCount, txCount] = await Promise.all([
    prisma.user.count(),
    prisma.wallet.count(),
    prisma.transaction.count(),
  ]);

  console.log('\n📊 Seed Summary:');
  console.log(`   Users        : ${userCount}`);
  console.log(`   Wallets      : ${walletCount}`);
  console.log(`   Transactions : ${txCount}`);
  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Quick Reference:');
  console.log(`   Alice User ID  : ${alice.id}`);
  console.log(`   Bob User ID    : ${bob.id}`);
  console.log(`   Alice Wallet 1 : ${aliceWallet1.id} (Balance: 5000.00)`);
  console.log(`   Alice Wallet 2 : ${aliceWallet2.id} (Balance: 1500.00)`);
  console.log(`   Bob Wallet 1   : ${bobWallet1.id} (Balance: 3000.00)`);
  console.log(`   Bob Wallet 2   : ${bobWallet2.id} (Status: INACTIVE)`);
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
