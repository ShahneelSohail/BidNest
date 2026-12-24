import type { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export const DEMO_PASSWORD = process.env.SEED_PASSWORD ?? 'BidNest123!';

export const DEMO_USERS = [
  { username: 'admin', email: 'admin@bidnest.test', fullName: 'BidNest Admin', role: 'ADMIN' as const },
  { username: 'maya', email: 'maya@bidnest.test', fullName: 'Maya Fernandez', role: 'USER' as const },
  { username: 'omar', email: 'omar@bidnest.test', fullName: 'Omar Haddad', role: 'USER' as const },
  { username: 'lena', email: 'lena@bidnest.test', fullName: 'Lena Berg', role: 'USER' as const },
  { username: 'noah', email: 'noah@bidnest.test', fullName: 'Noah Kim', role: 'USER' as const },
  { username: 'ivy', email: 'ivy@bidnest.test', fullName: 'Ivy Okafor', role: 'USER' as const },
  { username: 'kai', email: 'kai@bidnest.test', fullName: 'Kai Tanaka', role: 'USER' as const },
];

export const restoreDemoLogins = async (prisma: PrismaClient) => {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  for (const user of DEMO_USERS) {
    await prisma.user.upsert({ where: { email: user.email }, update: { passwordHash, isBlocked: false }, create: { ...user, passwordHash } });
  }
};

const HOUR = 60 * 60 * 1000;

// Paid lots stay sold, so the console keeps some revenue
export const reopenDemoAuctions = async (prisma: PrismaClient) => {
  const closed = await prisma.item.findMany({ where: { status: { in: ['SOLD', 'EXPIRED'] }, order: null }, select: { id: true }, orderBy: { id: 'asc' } });
  const now = Date.now();
  await prisma.$transaction(closed.map(({ id }, index) => prisma.item.update({ where: { id }, data: { status: 'ACTIVE', startDate: new Date(now), endDate: new Date(now + (index + 1) * 8 * HOUR) } })));
};
