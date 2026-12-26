import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.activityLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.request.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  console.log('Existing data cleared');


    // 1. Create organizations
  await prisma.organization.createMany({
    data: [
      { name: 'Acme Studio', slug: 'acme' },
      { name: 'Bright Agency', slug: 'bright' },
    ],
  });

  // 2. Create users
  await prisma.user.createMany({
    data: [
      { name: 'Alice', email: 'alice@flowops.test', passwordHash: 'seed-not-a-real-hash' },
      { name: 'Bob', email: 'bob@flowops.test', passwordHash: 'seed-not-a-real-hash' },
      { name: 'Carol', email: 'carol@flowops.test', passwordHash: 'seed-not-a-real-hash' },
      { name: 'Dave', email: 'dave@flowops.test', passwordHash: 'seed-not-a-real-hash' },
      { name: 'Erin', email: 'erin@flowops.test', passwordHash: 'seed-not-a-real-hash' },
      { name: 'Frank', email: 'frank@flowops.test', passwordHash: 'seed-not-a-real-hash' },
    ],
  });

  console.log('Organizations and users created');

    // 3. Fetch organizations and users
  const organizations = await prisma.organization.findMany();
  const users = await prisma.user.findMany();

  const orgBySlug = Object.fromEntries(
    organizations.map((org) => [org.slug, org]),
  );

  const userByEmail = Object.fromEntries(
    users.map((user) => [user.email, user]),
  );

  // 4. Create memberships
  const membershipData = [
    ['acme', 'alice', 'OWNER'],
    ['acme', 'bob', 'ADMIN'],
    ['acme', 'carol', 'MEMBER'],
    ['acme', 'frank', 'MEMBER'],
    ['bright', 'dave', 'OWNER'],
    ['bright', 'erin', 'MEMBER'],
    ['bright', 'frank', 'ADMIN'],
  ] as const;

  const membershipByKey: Record<string, { id: string }> = {};

  for (const [orgSlug, firstName, role] of membershipData) {
    const user = userByEmail[`${firstName}@flowops.test`];
    const organization = orgBySlug[orgSlug];

    const membership = await prisma.membership.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        role,
      },
    });

    membershipByKey[`${orgSlug}-${firstName}`] = membership;
  }

  console.log('Memberships created');


    // 5. Create requests
  const requestData = [
    {
      key: 'request-1',
      org: 'acme',
      title: 'Landing page redesign',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      dueAt: new Date('2026-09-15'),
      creator: 'acme-alice',
      assignee: 'acme-carol',
    },
    {
      key: 'request-2',
      org: 'acme',
      title: 'Brand guidelines refresh',
      priority: 'MEDIUM',
      status: 'NEW',
      creator: 'acme-bob',
    },
    {
      key: 'request-3',
      org: 'acme',
      title: 'Quarterly report deck',
      priority: 'LOW',
      status: 'COMPLETED',
      dueAt: new Date('2026-08-30'),
      creator: 'acme-alice',
      assignee: 'acme-bob',
    },
    {
      key: 'request-4',
      org: 'acme',
      title: 'Email campaign',
      priority: 'HIGH',
      status: 'IN_REVIEW',
      dueAt: new Date('2026-10-05'),
      creator: 'acme-bob',
      assignee: 'acme-carol',
    },
    {
      key: 'request-5',
      org: 'acme',
      title: 'Social media calendar',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      dueAt: new Date('2027-01-10'),
      creator: 'acme-carol',
      assignee: 'acme-frank',
    },
    {
      key: 'request-6',
      org: 'bright',
      title: 'Website audit',
      priority: 'HIGH',
      status: 'NEW',
      dueAt: new Date('2026-09-30'),
      creator: 'bright-dave',
      assignee: 'bright-erin',
    },
    {
      key: 'request-7',
      org: 'bright',
      title: 'Pitch deck',
      priority: 'MEDIUM',
      status: 'IN_REVIEW',
      creator: 'bright-dave',
      assignee: 'bright-frank',
    },
    {
      key: 'request-8',
      org: 'bright',
      title: 'Logo variations',
      priority: 'LOW',
      status: 'COMPLETED',
      creator: 'bright-erin',
      assignee: 'bright-erin',
    },
  ] as const;

  const requestByKey: Record<string, { id: string }> = {};

  for (const item of requestData) {
    const request = await prisma.request.create({
      data: {
        organizationId: orgBySlug[item.org].id,
        title: item.title,
        priority: item.priority,
        status: item.status,
        dueAt: item.dueAt,
        description: 'Seed description',
        category: 'Design',
        creatorMembershipId: membershipByKey[item.creator].id,
        assigneeMembershipId: item.assignee
          ? membershipByKey[item.assignee].id
          : null,
      },
    });

    requestByKey[item.key] = request;
  }

  console.log('Requests created');


    // 6. Create tasks
  const taskData = [
    { request: 'request-1', title: 'Wireframes', status: 'DONE', assignee: 'acme-carol' },
    { request: 'request-1', title: 'Hero copy', status: 'DONE', assignee: 'acme-carol' },
    { request: 'request-1', title: 'Build page', status: 'TODO', assignee: 'acme-carol' },

    { request: 'request-3', title: 'Collect numbers', status: 'DONE', assignee: 'acme-bob' },
    { request: 'request-3', title: 'Design slides', status: 'DONE', assignee: 'acme-bob' },

    { request: 'request-4', title: 'Write copy', status: 'TODO', assignee: 'acme-carol' },
    { request: 'request-4', title: 'Design template', status: 'TODO', assignee: 'acme-frank' },

    { request: 'request-5', title: 'Draft calendar', status: 'TODO', assignee: 'acme-frank' },

    { request: 'request-7', title: 'Draft story', status: 'TODO', assignee: 'bright-frank' },

    { request: 'request-8', title: 'Sketch options', status: 'DONE', assignee: 'bright-erin' },
  ] as const;

  for (const item of taskData) {
    await prisma.task.create({
      data: {
        organizationId: orgBySlug[
          item.request === 'request-7' || item.request === 'request-8'
            ? 'bright'
            : 'acme'
        ].id,
        requestId: requestByKey[item.request].id,
        title: item.title,
        status: item.status,
        assigneeMembershipId: membershipByKey[item.assignee].id,
      },
    });
  }

  console.log('Tasks created');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });