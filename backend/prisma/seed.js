import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEPARTMENTS = [
  { name: 'Public Works Department', wardArea: 'City-wide', description: 'Roads, streets, and general civic infrastructure.', categories: ['ROADS'] },
  { name: 'Sanitation Department', wardArea: 'City-wide', description: 'Waste collection, cleanliness, and sanitation services.', categories: ['SANITATION'] },
  { name: 'Water Supply Department', wardArea: 'City-wide', description: 'Water supply, pipelines, and related issues.', categories: ['WATER'] },
  { name: 'Electricity Department', wardArea: 'City-wide', description: 'Street lighting and local electrical infrastructure.', categories: ['ELECTRICITY'] },
  { name: 'Public Safety Department', wardArea: 'City-wide', description: 'Public safety, traffic concerns, and community safety reporting.', categories: ['PUBLIC_SAFETY'] },
  { name: 'Parks and Recreation Department', wardArea: 'City-wide', description: 'Parks, playgrounds, and public recreation spaces.', categories: ['PARKS'] },
  { name: 'Health Department', wardArea: 'City-wide', description: 'Public health services and community health concerns.', categories: ['HEALTH'] },
  { name: 'Education Department', wardArea: 'City-wide', description: 'Public education facilities and school-related civic issues.', categories: ['EDUCATION'] },
  { name: 'General Administration', wardArea: 'City-wide', description: 'General civic matters that do not fit a specific department.', categories: ['OTHER'] },
];

const DEMO_PASSWORD = 'Demo@1234';

function daysAgo(days, hour = 9, minute = 30) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

const SUGGESTIONS = [
  {
    title: 'Repair potholes on Market Road near bus stand',
    description: 'Large potholes have formed on Market Road between the bus stand and the community hall. Two-wheeler riders are swerving into traffic to avoid them, especially after rain.',
    category: 'ROADS',
    status: 'IN_REVIEW',
    daysAgo: 3,
    submitterName: 'Demo Citizen',
    submitterEmail: 'citizen@demo.com',
    isAnonymous: false,
    location: 'Market Road, near City Bus Stand',
    adminResponse: 'Site inspection scheduled. A repair crew has been assigned to assess the damaged stretch.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Assigned to Public Works for site inspection.', daysAfter: 1, by: 'official' },
    ],
    replies: [
      { by: 'official', message: 'Thank you for reporting this. Our team will inspect the site tomorrow morning and share an estimated repair date.', daysAfter: 1 },
    ],
  },
  {
    title: 'Add covered waiting shelter at Ward 4 bus stop',
    description: 'Residents waiting for the morning bus have no shelter during rain or heat. A small covered seating area would make daily commuting safer for students and older residents.',
    category: 'ROADS',
    status: 'PENDING',
    daysAgo: 1,
    submitterName: 'Rahul Mehta',
    submitterEmail: 'rahul.mehta@example.com',
    isAnonymous: false,
    location: 'Ward 4 Bus Stop, Station Road',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
    ],
    replies: [],
  },
  {
    title: 'Irregular garbage pickup in Sector 7',
    description: 'Waste collection in Sector 7 has been irregular for the past two weeks, causing overflow at the community bins and stray animals scattering trash.',
    category: 'SANITATION',
    status: 'PENDING',
    daysAgo: 2,
    submitterName: 'Imran Shaikh',
    submitterEmail: 'imran.shaikh@example.com',
    isAnonymous: false,
    location: 'Sector 7, community bin area',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
    ],
    replies: [],
  },
  {
    title: 'Test drinking water quality at Ward 6 community tap',
    description: 'Residents have reported a change in taste and colour at the community tap near the health centre. A formal water quality test would help confirm whether the supply is safe.',
    category: 'WATER',
    status: 'IN_REVIEW',
    daysAgo: 5,
    submitterName: 'Priya Nair',
    submitterEmail: 'priya.nair@example.com',
    isAnonymous: false,
    location: 'Ward 6 community tap, near Health Centre',
    adminResponse: 'Water samples collected. Lab report is expected within 48 hours.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Forwarded to Water Supply Department; samples collected.', daysAfter: 1, by: 'official' },
    ],
    replies: [
      { by: 'official', message: 'Samples were collected this morning. We will post the lab results and next steps here.', daysAfter: 1 },
    ],
  },
  {
    title: 'Fix leaking pipeline near Nehru Colony entrance',
    description: 'A pipeline joint near the Nehru Colony entrance has been leaking for several days, wasting water and creating a slippery patch on the road.',
    category: 'WATER',
    status: 'RESOLVED',
    daysAgo: 18,
    submitterName: 'Fatima Khan',
    submitterEmail: 'fatima.khan@example.com',
    isAnonymous: false,
    location: 'Nehru Colony entrance',
    adminResponse: 'The leaking joint was replaced and the affected road surface was restored. Water pressure has returned to normal.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Maintenance crew dispatched.', daysAfter: 1, by: 'official' },
      { fromStatus: 'IN_REVIEW', toStatus: 'RESOLVED', note: 'Leak repaired and area cleaned.', daysAfter: 3, by: 'official' },
    ],
    replies: [
      { by: 'official', message: 'Repair completed today. Please let us know if you notice any further leakage.', daysAfter: 3 },
    ],
  },
  {
    title: 'Replace broken streetlights on Lakeview Lane',
    description: 'Three streetlights between the park gate and the lakeview bend have been out for two weeks. The stretch is very dark after dusk and feels unsafe for pedestrians.',
    category: 'ELECTRICITY',
    status: 'IN_REVIEW',
    daysAgo: 6,
    submitterName: 'Asha Verma',
    submitterEmail: 'asha.verma@example.com',
    isAnonymous: false,
    location: 'Lakeview Lane',
    adminResponse: null,
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Inspection ticket created for Electricity Department.', daysAfter: 2, by: 'official' },
    ],
    replies: [],
  },
  {
    title: 'Install speed breaker near the primary school gate',
    description: 'Vehicles often speed along the road beside the primary school during drop-off hours. A speed breaker and clearer school-zone markings would improve child safety.',
    category: 'PUBLIC_SAFETY',
    status: 'RESOLVED',
    daysAgo: 45,
    submitterName: 'Vikram Singh',
    submitterEmail: 'vikram.singh@example.com',
    isAnonymous: false,
    location: 'Primary School Road, Ward 2',
    adminResponse: 'A speed breaker and school-zone markings were installed after a joint site inspection with the traffic team.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Joint inspection scheduled with traffic team.', daysAfter: 2, by: 'official' },
      { fromStatus: 'IN_REVIEW', toStatus: 'RESOLVED', note: 'Speed breaker and markings installed.', daysAfter: 9, by: 'official' },
    ],
    replies: [
      { by: 'official', message: 'Work is complete. We will monitor the junction during school hours for the next two weeks.', daysAfter: 9 },
    ],
  },
  {
    title: 'Restore walking path in Central Park',
    description: 'The eastern walking path has developed uneven patches after the monsoon. Repairing the surface and trimming overgrown edges would make the park usable again for morning walkers.',
    category: 'PARKS',
    status: 'RESOLVED',
    daysAgo: 28,
    submitterName: 'Meera Iyer',
    submitterEmail: 'meera.iyer@example.com',
    isAnonymous: false,
    location: 'Central Park, east path',
    adminResponse: 'The eastern path was repaired and overgrown edges trimmed. Routine inspections will continue monthly.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Parks team scheduled for repair.', daysAfter: 3, by: 'official' },
      { fromStatus: 'IN_REVIEW', toStatus: 'RESOLVED', note: 'Path resurfaced and edges cleared.', daysAfter: 11, by: 'official' },
    ],
    replies: [],
  },
  {
    title: 'Open an evening clinic at Ward 9 health centre',
    description: 'Many working residents cannot visit the health centre before it closes. Extending opening hours twice a week would improve access to basic consultations.',
    category: 'HEALTH',
    status: 'IN_REVIEW',
    daysAgo: 12,
    submitterName: 'Sanjay Patil',
    submitterEmail: 'sanjay.patil@example.com',
    isAnonymous: false,
    location: 'Ward 9 Health Centre',
    adminResponse: 'Staffing proposal is under review by the Health Department.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Under review for staffing and schedule feasibility.', daysAfter: 4, by: 'official' },
    ],
    replies: [
      { by: 'official', message: 'We are reviewing staffing options. We will update this suggestion once a decision is made.', daysAfter: 4 },
    ],
  },
  {
    title: 'Repair roof leak in Ward 3 government school',
    description: 'Rainwater enters two classrooms through a damaged roof section. Repairs before the next monsoon would prevent further damage to furniture and books.',
    category: 'EDUCATION',
    status: 'RESOLVED',
    daysAgo: 62,
    submitterName: 'Arjun Desai',
    submitterEmail: 'arjun.desai@example.com',
    isAnonymous: false,
    location: 'Ward 3 Government School',
    adminResponse: 'The roof was repaired and waterproofed. A follow-up inspection is scheduled before the next rainy season.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Inspection completed; repair approved.', daysAfter: 5, by: 'official' },
      { fromStatus: 'IN_REVIEW', toStatus: 'RESOLVED', note: 'Roof repaired and waterproofed.', daysAfter: 14, by: 'official' },
    ],
    replies: [],
  },
  {
    title: 'Add more bins near the vegetable market',
    description: 'The vegetable market generates a large amount of organic waste, but there are only two bins nearby. Additional bins would reduce litter around the stalls.',
    category: 'SANITATION',
    status: 'IN_REVIEW',
    daysAgo: 8,
    submitterName: 'Deepak Yadav',
    submitterEmail: 'deepak.yadav@example.com',
    isAnonymous: false,
    location: 'Central Vegetable Market',
    adminResponse: null,
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Bin placement being reviewed with market vendors.', daysAfter: 2, by: 'official' },
    ],
    replies: [],
  },
  {
    title: 'Increase night patrols near the night market',
    description: 'Vendors and shoppers have raised concerns about safety after the market closes. More visible patrols during closing hours would help.',
    category: 'PUBLIC_SAFETY',
    status: 'REJECTED',
    daysAgo: 82,
    submitterName: null,
    submitterEmail: null,
    isAnonymous: true,
    location: 'Night Market, Ward 10',
    adminResponse: 'The current patrol schedule already covers the market closure period. No additional deployment is possible at this time.',
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
      { fromStatus: 'PENDING', toStatus: 'IN_REVIEW', note: 'Reviewed with Public Safety Department.', daysAfter: 5, by: 'official' },
      { fromStatus: 'IN_REVIEW', toStatus: 'REJECTED', note: 'Existing patrol coverage deemed sufficient.', daysAfter: 10, by: 'admin' },
    ],
    replies: [
      { by: 'admin', message: 'We reviewed patrol logs for the area. Current coverage already includes closing hours, but we will keep monitoring the location.', daysAfter: 10 },
    ],
  },
  {
    title: 'Set up an online form for birth certificate applications',
    description: 'Residents currently queue for hours to submit birth certificate applications. An online form and appointment slot system would reduce waiting time.',
    category: 'OTHER',
    status: 'PENDING',
    daysAgo: 9,
    submitterName: null,
    submitterEmail: null,
    isAnonymous: true,
    location: 'Ward Office',
    adminResponse: null,
    timeline: [
      { toStatus: 'PENDING', note: 'Suggestion submitted.', daysAfter: 0, by: 'citizen2' },
    ],
    replies: [],
  },
];


async function main() {
  const departmentByCategory = new Map();
  const departmentsByName = new Map();

  for (const dept of DEPARTMENTS) {
    const department = await prisma.department.upsert({
      where: { name: dept.name },
      update: { wardArea: dept.wardArea, description: dept.description },
      create: { name: dept.name, wardArea: dept.wardArea, description: dept.description },
    });
    departmentsByName.set(department.name, department);
    for (const category of dept.categories) {
      await prisma.departmentCategoryMap.upsert({
        where: { category },
        update: { departmentId: department.id },
        create: { category, departmentId: department.id },
      });
      departmentByCategory.set(category, department.id);
    }
  }

  const demoPasswordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const officialDepartment = departmentsByName.get('Public Works Department') ?? [...departmentsByName.values()][0];

  const demoUsers = [
    { name: 'Demo Admin', email: 'admin@demo.com', role: 'ADMIN', departmentId: null },
    { name: 'Demo Official', email: 'official@demo.com', role: 'OFFICIAL', departmentId: officialDepartment?.id ?? null },
    { name: 'Demo Citizen', email: 'citizen@demo.com', role: 'CITIZEN', departmentId: null },
  ];

  const userByEmail = new Map();
  for (const user of demoUsers) {
    const record = await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, departmentId: user.departmentId, passwordHash: demoPasswordHash },
      create: { name: user.name, email: user.email, role: user.role, departmentId: user.departmentId, passwordHash: demoPasswordHash },
    });
    userByEmail.set(user.email, record);
  }

  await prisma.statusLog.deleteMany();
  await prisma.reply.deleteMany();
  await prisma.upvote.deleteMany();
  await prisma.suggestion.deleteMany();

  const admin = userByEmail.get('admin@demo.com');
  const official = userByEmail.get('official@demo.com');
  const citizen = userByEmail.get('citizen@demo.com');

  const extraCitizens = [];
  for (const [name, email] of [
    ['Asha Verma', 'asha.verma@example.com'],
    ['Rahul Mehta', 'rahul.mehta@example.com'],
  ]) {
    const u = await prisma.user.upsert({
      where: { email },
      update: { name, role: 'CITIZEN', departmentId: null, passwordHash: demoPasswordHash },
      create: { name, email, role: 'CITIZEN', departmentId: null, passwordHash: demoPasswordHash },
    });
    extraCitizens.push(u);
    userByEmail.set(email, u);
  }
  const citizen2 = extraCitizens[0];
  const actor = { admin, official, citizen, citizen2 };

  for (let i = 0; i < SUGGESTIONS.length; i += 1) {
    const item = SUGGESTIONS[i];
    const createdAt = daysAgo(item.daysAgo, 9 + (i % 5), (i * 7) % 60);
    const lastEventDays = item.timeline?.length ? Math.max(...item.timeline.map((t) => t.daysAfter ?? 0)) : 0;
    const updatedAt = addDays(createdAt, Math.max(0, lastEventDays));

    const author =
      item.submitterEmail === 'citizen@demo.com' ? citizen
        : (item.submitterEmail && userByEmail.get(item.submitterEmail)) ? userByEmail.get(item.submitterEmail)
          : citizen2;

    const suggestion = await prisma.suggestion.create({
      data: {
        title: item.title,
        description: item.description,
        category: item.category,
        status: item.status,
        departmentId: departmentByCategory.get(item.category) ?? null,
        submitterName: item.isAnonymous ? null : (item.submitterName ?? null),
        submitterEmail: item.isAnonymous ? null : (item.submitterEmail ?? null),
        adminResponse: item.adminResponse ?? null,
        isAnonymous: item.isAnonymous ?? false,
        location: item.location ?? null,
        authorId: author?.id ?? citizen.id,
        upvoteCount: 0,
        createdAt,
        updatedAt,
      },
    });

    for (const log of item.timeline || []) {
      const by = actor[log.by] || (log.by === 'admin' ? admin : official);
      await prisma.statusLog.create({
        data: {
          suggestionId: suggestion.id,
          fromStatus: log.fromStatus ?? null,
          toStatus: log.toStatus,
          note: log.note ?? null,
          changedById: by?.id ?? null,
          createdAt: addDays(createdAt, log.daysAfter ?? 0),
        },
      });
    }

    for (const reply of item.replies || []) {
      const by = actor[reply.by] || official;
      await prisma.reply.create({
        data: {
          suggestionId: suggestion.id,
          authorId: by.id,
          message: reply.message,
          isOfficial: true,
          createdAt: addDays(createdAt, reply.daysAfter ?? 1),
        },
      });
    }

    const upvoters = [citizen, admin, official].filter((u) => u && u.id !== suggestion.authorId).slice(0, (i % 3));
    for (const u of upvoters) {
      await prisma.upvote.create({ data: { userId: u.id, suggestionId: suggestion.id } });
    }
    if (upvoters.length > 0) {
      await prisma.suggestion.update({ where: { id: suggestion.id }, data: { upvoteCount: upvoters.length } });
    }
  }

  console.log('Seed complete.');
  console.log(`  Departments: ${DEPARTMENTS.length}`);
  console.log(`  Suggestions: ${SUGGESTIONS.length}`);
  console.log('');
  console.log('Demo accounts (password: Demo@1234)');
  console.log('-----------------------------------');
  console.log('  admin@demo.com    (ADMIN)');
  console.log('  official@demo.com (OFFICIAL, Public Works Department)');
  console.log('  citizen@demo.com  (CITIZEN)');
  console.log('-----------------------------------');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
