import 'dotenv/config';
import { PrismaClient } from '../generated/client';
import { hashPassword } from '../src/auth';

const db = new PrismaClient();
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

type SeedUser = {
  username: string;
  password: string;
  role: string;
  name: string;
  email?: string;
  companyId?: number;
  profile?: { headline: string; location: string; mobileNumber: string; yearsExperience: number; skills: string; education: string };
};
type SeedJob = {
  company: 'northstar' | 'meridian' | 'atlas';
  title: string;
  location: string;
  type: string;
  description: string;
  minYearsExperience: number;
  requiredSkills: string;
  requiredEducation: string;
  daysOld: number;
};

async function ensureUser(seed: SeedUser) {
  const { password, profile, ...fields } = seed;
  const user = await db.user.upsert({
    where: { username: seed.username },
    update: {},
    create: { ...fields, passwordHash: hashPassword(password) },
  });
  if (profile) {
    await db.candidateProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, ...profile } });
  }
  return user;
}

async function main() {
  // Keep IDs and existing applications from the original starter database.
  const oldCompany = await db.company.findUnique({ where: { name: 'Acme Technology' } });
  const existingNorthstar = await db.company.findUnique({ where: { name: 'Northstar Digital' } });
  if (oldCompany && !existingNorthstar) await db.company.update({ where: { id: oldCompany.id }, data: { name: 'Northstar Digital' } });
  const companyEntries = await Promise.all([
    db.company.upsert({ where: { name: 'Northstar Digital' }, update: {}, create: { name: 'Northstar Digital' } }),
    db.company.upsert({ where: { name: 'Meridian HealthTech' }, update: {}, create: { name: 'Meridian HealthTech' } }),
    db.company.upsert({ where: { name: 'Atlas Commerce Labs' }, update: {}, create: { name: 'Atlas Commerce Labs' } }),
  ]);
  const companies = { northstar: companyEntries[0], meridian: companyEntries[1], atlas: companyEntries[2] };
  const staff: SeedUser[] = [
    { username: 'superadmin', password: 'superadmin', role: 'SUPER_ADMIN', name: 'Platform Administrator' },
    { username: 'admin', password: 'admin', role: 'ADMIN', name: 'Nisha Kapoor', companyId: companies.northstar.id },
    { username: 'recuitors', password: 'recuitors', role: 'RECRUITER', name: 'Ritika Menon', companyId: companies.northstar.id },
    { username: 'meridian_admin', password: 'SamplePass123!', role: 'ADMIN', name: 'Farah Siddiqui', companyId: companies.meridian.id },
    { username: 'meridian_recruiter', password: 'SamplePass123!', role: 'RECRUITER', name: 'Varun Malhotra', companyId: companies.meridian.id },
    { username: 'atlas_admin', password: 'SamplePass123!', role: 'ADMIN', name: 'Anika Desai', companyId: companies.atlas.id },
    { username: 'atlas_recruiter', password: 'SamplePass123!', role: 'RECRUITER', name: 'Karan Sethi', companyId: companies.atlas.id },
  ];
  const staffUsers = new Map<string, Awaited<ReturnType<typeof ensureUser>>>();
  for (const account of staff) staffUsers.set(account.username, await ensureUser(account));
  // Change only untouched starter names, leaving user-edited account names intact.
  const oldNames: Record<string, string> = { superadmin: 'Super Admin', admin: 'Organization Admin', recuitors: 'Demo Recruiter' };
  for (const account of staff.slice(0, 3)) {
    const user = staffUsers.get(account.username)!;
    if (user.name === oldNames[account.username]) await db.user.update({ where: { id: user.id }, data: { name: account.name } });
  }

  const candidateSeeds: SeedUser[] = [
    { username: 'user', password: 'user', role: 'CANDIDATE', name: 'Aarav Sharma', email: 'user@example.com', profile: { headline: 'Frontend developer · React and TypeScript', location: 'Bengaluru', mobileNumber: '0000001001', yearsExperience: 3, skills: 'React, TypeScript, JavaScript', education: 'Bachelor of Engineering' } },
    { username: 'alex.morgan', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Alex Morgan', email: 'alex@example.com', profile: { headline: 'Frontend engineer focused on accessible products', location: 'Remote', mobileNumber: '0000001002', yearsExperience: 4, skills: 'React, TypeScript, Accessibility', education: 'Bachelor of Computer Science' } },
    { username: 'priya.nair', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Priya Nair', email: 'priya.nair@example.com', profile: { headline: 'Senior UI engineer', location: 'Bengaluru', mobileNumber: '0000001003', yearsExperience: 6, skills: 'React, TypeScript, JavaScript', education: 'Bachelor of Technology' } },
    { username: 'rahul.mehta', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Rahul Mehta', email: 'rahul.mehta@example.com', profile: { headline: 'Backend engineer · APIs and distributed systems', location: 'Bengaluru', mobileNumber: '0000001004', yearsExperience: 5, skills: 'Node.js, PostgreSQL, Docker', education: 'Bachelor of Engineering' } },
    { username: 'ananya.iyer', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Ananya Iyer', email: 'ananya.iyer@example.com', profile: { headline: 'Product designer · B2B experiences', location: 'Hyderabad', mobileNumber: '0000001005', yearsExperience: 4, skills: 'Figma, UX Research, Design Systems', education: 'Bachelor of Design' } },
    { username: 'kavya.rao', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Kavya Rao', email: 'kavya.rao@example.com', profile: { headline: 'Data analyst · SQL and Python', location: 'Remote', mobileNumber: '0000001006', yearsExperience: 3, skills: 'SQL, Python, Power BI', education: 'Bachelor of Science' } },
    { username: 'neha.verma', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Neha Verma', email: 'neha.verma@example.com', profile: { headline: 'QA automation engineer', location: 'Pune', mobileNumber: '0000001007', yearsExperience: 4, skills: 'Playwright, Cypress, TypeScript', education: 'Bachelor of Technology' } },
    { username: 'arjun.patel', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Arjun Patel', email: 'arjun.patel@example.com', profile: { headline: 'Backend engineer · Node.js and cloud', location: 'Remote', mobileNumber: '0000001008', yearsExperience: 6, skills: 'Node.js, Docker, PostgreSQL', education: 'Bachelor of Engineering' } },
    { username: 'meera.shah', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Meera Shah', email: 'meera.shah@example.com', profile: { headline: 'Frontend developer · Design systems', location: 'Mumbai', mobileNumber: '0000001009', yearsExperience: 3, skills: 'React, TypeScript, CSS', education: 'Bachelor of Computer Applications' } },
    { username: 'rohan.das', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Rohan Das', email: 'rohan.das@example.com', profile: { headline: 'Product designer · Mobile and web', location: 'Hyderabad', mobileNumber: '0000001010', yearsExperience: 2, skills: 'Figma, Prototyping, UX Research', education: 'Bachelor of Design' } },
    { username: 'isha.kulkarni', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Isha Kulkarni', email: 'isha.kulkarni@example.com', profile: { headline: 'Business intelligence analyst', location: 'Pune', mobileNumber: '0000001011', yearsExperience: 4, skills: 'SQL, Python, Power BI', education: 'Master of Science' } },
    { username: 'sameer.khan', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Sameer Khan', email: 'sameer.khan@example.com', profile: { headline: 'Senior frontend engineer', location: 'Remote', mobileNumber: '0000001012', yearsExperience: 7, skills: 'React, TypeScript, Testing', education: 'Bachelor of Engineering' } },
    { username: 'devika.sen', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Devika Sen', email: 'devika.sen@example.com', profile: { headline: 'Healthcare data analyst', location: 'Delhi', mobileNumber: '0000001013', yearsExperience: 4, skills: 'SQL, Python, Tableau', education: 'Master of Science' } },
    { username: 'nikhil.bose', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Nikhil Bose', email: 'nikhil.bose@example.com', profile: { headline: 'Full stack engineer', location: 'Remote', mobileNumber: '0000001014', yearsExperience: 5, skills: 'React, Node.js, PostgreSQL', education: 'Bachelor of Technology' } },
    { username: 'sana.qureshi', password: 'SamplePass123!', role: 'CANDIDATE', name: 'Sana Qureshi', email: 'sana.qureshi@example.com', profile: { headline: 'UX researcher', location: 'Mumbai', mobileNumber: '0000001015', yearsExperience: 4, skills: 'Figma, UX Research, Interviews', education: 'Master of Design' } },
  ];
  const candidates = new Map<string, Awaited<ReturnType<typeof ensureUser>>>();
  for (const candidate of candidateSeeds) candidates.set(candidate.username, await ensureUser(candidate));
  const defaultCandidate = candidates.get('user')!;
  if (defaultCandidate.name === 'Demo Candidate') await db.user.update({ where: { id: defaultCandidate.id }, data: { name: 'Aarav Sharma' } });
  const defaultProfile = await db.candidateProfile.findUnique({ where: { userId: defaultCandidate.id } });
  if (defaultProfile?.headline === 'Open to new opportunities' && !defaultProfile.mobileNumber) {
    await db.candidateProfile.update({ where: { userId: defaultCandidate.id }, data: candidateSeeds[0].profile! });
  }

  const jobSeeds: SeedJob[] = [
    { company: 'northstar', title: 'Frontend Developer', location: 'Remote', type: 'Full-time', description: 'Build accessible customer-facing interfaces for a cloud collaboration product. Work with product and design to ship reliable React features.', minYearsExperience: 2, requiredSkills: 'React, TypeScript', requiredEducation: '', daysOld: 12 },
    { company: 'northstar', title: 'Backend Engineer', location: 'Bengaluru', type: 'Full-time', description: 'Design APIs and background services for a growing SaaS platform. Own performance, observability, and data integrity.', minYearsExperience: 3, requiredSkills: 'Node.js, PostgreSQL', requiredEducation: '', daysOld: 10 },
    { company: 'northstar', title: 'Product Designer', location: 'Hyderabad', type: 'Contract', description: 'Shape intuitive workflows for teams. Turn research findings into prototypes and maintain a consistent design system.', minYearsExperience: 2, requiredSkills: 'Figma', requiredEducation: '', daysOld: 8 },
    { company: 'northstar', title: 'Data Analyst', location: 'Remote', type: 'Full-time', description: 'Partner with product leaders to define metrics, build dashboards, and turn behavioral data into clear recommendations.', minYearsExperience: 2, requiredSkills: 'SQL, Python', requiredEducation: '', daysOld: 6 },
    { company: 'northstar', title: 'QA Automation Engineer', location: 'Pune', type: 'Full-time', description: 'Build maintainable end-to-end tests and help teams release web features with confidence.', minYearsExperience: 2, requiredSkills: 'Playwright', requiredEducation: '', daysOld: 4 },
    { company: 'meridian', title: 'Clinical Data Analyst', location: 'Remote', type: 'Full-time', description: 'Analyze healthcare operations data and create trustworthy reporting for care teams.', minYearsExperience: 3, requiredSkills: 'SQL, Python', requiredEducation: '', daysOld: 11 },
    { company: 'meridian', title: 'Platform Engineer', location: 'Bengaluru', type: 'Full-time', description: 'Develop secure services and deployment pipelines supporting healthcare applications.', minYearsExperience: 4, requiredSkills: 'Node.js, Docker', requiredEducation: '', daysOld: 7 },
    { company: 'meridian', title: 'UX Researcher', location: 'Mumbai', type: 'Contract', description: 'Plan interviews and usability studies with clinical teams, then translate insights into product direction.', minYearsExperience: 3, requiredSkills: 'UX Research, Figma', requiredEducation: '', daysOld: 5 },
    { company: 'atlas', title: 'Full Stack Engineer', location: 'Remote', type: 'Full-time', description: 'Build commerce tools across React frontends and Node.js services in a cross-functional product team.', minYearsExperience: 3, requiredSkills: 'React, Node.js', requiredEducation: '', daysOld: 9 },
    { company: 'atlas', title: 'Business Intelligence Analyst', location: 'Pune', type: 'Full-time', description: 'Create reporting models for commerce operations and communicate trends to stakeholders.', minYearsExperience: 3, requiredSkills: 'SQL, Power BI', requiredEducation: '', daysOld: 6 },
    { company: 'atlas', title: 'Design Systems Specialist', location: 'Hyderabad', type: 'Contract', description: 'Improve the consistency and accessibility of merchant tools through reusable components and design guidelines.', minYearsExperience: 2, requiredSkills: 'Figma', requiredEducation: '', daysOld: 3 },
  ];
  const jobIds = new Map<string, number>();
  for (const seed of jobSeeds) {
    const companyId = companies[seed.company].id;
    const key = `${seed.company}:${seed.title}`;
    const existing = await db.job.findFirst({ where: { companyId, title: seed.title } });
    const { company: _, daysOld, ...job } = seed;
    void _;
    const postedById = staffUsers.get(seed.company === 'northstar' ? 'recuitors' : `${seed.company}_recruiter`)?.id;
    const result = existing
      ? await db.job.update({ where: { id: existing.id }, data: { ...job, postedById } })
      : await db.job.create({ data: { ...job, companyId, postedById, createdAt: daysAgo(daysOld) } });
    jobIds.set(key, result.id);
  }

  const applications: Array<[string, string, string, number]> = [
    ['alex.morgan', 'northstar:Frontend Developer', 'REVIEWING', 10],
    ['priya.nair', 'northstar:Frontend Developer', 'SHORTLISTED', 8],
    ['meera.shah', 'northstar:Frontend Developer', 'SUBMITTED', 3],
    ['sameer.khan', 'northstar:Frontend Developer', 'REVIEWING', 2],
    ['user', 'northstar:Frontend Developer', 'SUBMITTED', 1],
    ['rahul.mehta', 'northstar:Backend Engineer', 'SHORTLISTED', 7],
    ['arjun.patel', 'northstar:Backend Engineer', 'REVIEWING', 5],
    ['ananya.iyer', 'northstar:Product Designer', 'SHORTLISTED', 5],
    ['rohan.das', 'northstar:Product Designer', 'SUBMITTED', 2],
    ['kavya.rao', 'northstar:Data Analyst', 'REVIEWING', 4],
    ['isha.kulkarni', 'northstar:Data Analyst', 'SUBMITTED', 1],
    ['neha.verma', 'northstar:QA Automation Engineer', 'SUBMITTED', 2],
    ['devika.sen', 'meridian:Clinical Data Analyst', 'REVIEWING', 6],
    ['kavya.rao', 'meridian:Clinical Data Analyst', 'SUBMITTED', 3],
    ['arjun.patel', 'meridian:Platform Engineer', 'SHORTLISTED', 3],
    ['sana.qureshi', 'meridian:UX Researcher', 'REVIEWING', 2],
    ['nikhil.bose', 'atlas:Full Stack Engineer', 'SHORTLISTED', 6],
    ['rahul.mehta', 'atlas:Full Stack Engineer', 'SUBMITTED', 2],
    ['isha.kulkarni', 'atlas:Business Intelligence Analyst', 'REVIEWING', 4],
    ['ananya.iyer', 'atlas:Design Systems Specialist', 'SUBMITTED', 1],
  ];
  for (const [username, jobKey, status, daysOld] of applications) {
    const candidate = candidates.get(username)!;
    const jobId = jobIds.get(jobKey)!;
    if (!candidate.email) continue;
    const existing = await db.application.findFirst({ where: { jobId, OR: [{ candidateId: candidate.id }, { email: candidate.email }] } });
    if (existing) {
      if (!existing.candidateId) await db.application.update({ where: { id: existing.id }, data: { candidateId: candidate.id } });
    } else {
      await db.application.create({ data: { candidateId: candidate.id, applicantName: candidate.name === 'Demo Candidate' ? 'Aarav Sharma' : candidate.name, email: candidate.email, jobId, status, createdAt: daysAgo(daysOld) } });
    }
  }
  console.log(`Seed ready: ${companyEntries.length} organizations, ${jobSeeds.length} jobs, ${candidateSeeds.length} candidates, ${applications.length} applications`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());