import { prisma } from './config/db.js';

const COACH_ROLE = 'coach';
const ORGANIZATION_ROLE = 'organization';
const ATHLETE_ROLE = 'athlete';

async function main() {
  // Create default roles/users
  const adminUser = await prisma.user.create({
    data: {
      firstName: 'Admin',
      lastName: 'User',
      username: 'admin',
      email: 'admin@athletix.com',
      password: 'admin123', // Will be hashed by service, but seed uses direct prisma - hash manually
      role: 'admin',
    },
    omit: { password: true },
  });

  // Create coach
  const coachUser = await prisma.user.create({
    data: {
      firstName: 'John',
      lastName: 'Coach',
      username: 'jcoach',
      email: 'coach@athletix.com',
      password: 'coach123',
      role: COACH_ROLE,
    },
    omit: { password: true },
  });

  // Create organization
  const orgUser = await prisma.user.create({
    data: {
      firstName: 'Sports',
      lastName: 'Org',
      username: 'sorg',
      email: 'org@athletix.com',
      password: 'org123',
      role: ORGANIZATION_ROLE,
    },
    omit: { password: true },
  });

  // Create athlete profiles
  await prisma.athleteProfile.create({
    data: {
      user: adminUser.id,
      dateOfBirth: new Date('1990-01-01'),
      gender: 'male',
      height: 180,
      weight: 75,
      nationality: 'UZB',
      sport: 'Boxing',
    },
  });

  await prisma.athleteProfile.create({
    data: {
      user: coachUser.id,
      dateOfBirth: new Date('1985-05-15'),
      gender: 'male',
      height: 175,
      weight: 80,
      nationality: 'UZB',
      sport: 'MMA',
    },
  });

  await prisma.athleteProfile.create({
    data: {
      user: orgUser.id,
      dateOfBirth: new Date('1992-08-20'),
      gender: 'female',
      height: 165,
      weight: 60,
      nationality: 'UZB',
      sport: 'Basketball',
    },
  });

  // Create sample coach profile
  await prisma.coachProfile.create({
    data: {
      user: coachUser.id,
      experienceYears: 10,
      specialties: ['Striking', 'Grappling'],
      licenses: ['US Boxing License', 'MMA Coach Certification'],
    },
  });

  // Create sample organization profile
  await prisma.organizationProfile.create({
    data: {
      user: orgUser.id,
      name: 'Uzbekistan Boxing Federation',
      founded: new Date('1995-01-01'),
      country: 'UZB',
    },
  });

  // Create sample posts
  await prisma.post.create({
    data: {
      title: 'Welcome to ATHLETIX',
      content: 'This is the first post on our platform.',
      authorId: adminUser.id,
    },
  });

  // Create sample comment
  await prisma.comment.create({
    data: {
      content: 'Great platform!',
      authorId: coachUser.id,
      postId: 1,
    },
  });

  // Create sample follow
  await prisma.follow.create({
    data: {
      followerId: adminUser.id,
      followingId: coachUser.id,
    },
  });

  // Create sample achievement
  await prisma.achievement.create({
    data: {
      title: 'Champion',
      description: 'Won national championship',
      medal: 'gold',
      athleteId: adminUser.id,
    },
  });

  // Create sample competition
  await prisma.competition.create({
    data: {
      name: 'National Boxing Championship',
      sport: 'Boxing',
      date: new Date('2024-12-15'),
      location: 'Tashkent, Uzbekistan',
      description: 'Annual national boxing championship',
    },
  });

  // Create sample notification
  await prisma.notification.create({
    data: {
      type: 'system',
      message: 'Welcome to ATHLETIX!',
      userId: adminUser.id,
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });