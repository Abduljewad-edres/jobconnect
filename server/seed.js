/**
 * JobConnect Database Seeder
 * Seeds all data from src/data JSON files into MongoDB
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

// Models
const User = require('./models/User');
const Job = require('./models/Job');
const Company = require('./models/Company');
const Application = require('./models/Application');
const Notification = require('./models/Notification');
const SavedJob = require('./models/SavedJob');
const Interview = require('./models/Interview');
const Category = require('./models/Category');

// Raw JSON data from frontend src/data
const jobsRaw = require('../src/data/jobs.json');
const companiesRaw = require('../src/data/companies.json');
const applicationsRaw = require('../src/data/applications.json');
const notificationsRaw = require('../src/data/notifications.json');
const savedJobsRaw = require('../src/data/savedJobs.json');
const interviewsRaw = require('../src/data/interviews.json');
const categoriesRaw = require('../src/data/categories.json');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Job.deleteMany({}),
    Company.deleteMany({}),
    Application.deleteMany({}),
    Notification.deleteMany({}),
    SavedJob.deleteMany({}),
    Interview.deleteMany({}),
    Category.deleteMany({}),
  ]);
  console.log('🗑️  Cleared all collections');

  // 0. Seed Categories
  await Category.insertMany(
    categoriesRaw.map(c => ({
      name: c.name,
      description: c.description,
      jobCount: c.jobCount,
    }))
  );
  console.log(`📂 Seeded ${categoriesRaw.length} categories`);

  // 1. Seed Users — create a demo candidate, employer, and admin
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const hashedPassword = await bcrypt.hash('jobconnect123', 10);
  const users = await User.insertMany([
    {
      name: 'Amir Tesfaye',
      email: 'amir.tesfaye@email.com',
      password: hashedPassword,
      role: 'candidate',
      status: 'active',
      photo: 'https://ui-avatars.com/api/?name=Amir+Tesfaye&background=4F46E5&color=fff',
    },
    {
      name: 'ABC Technology HR',
      email: 'hr@abctech.et',
      password: hashedPassword,
      role: 'employer',
      status: 'active', // demo employer is pre-approved
      photo: 'https://ui-avatars.com/api/?name=ABC+Technology&background=4F46E5&color=fff',
    },
    {
      name: 'Admin JobConnect',
      email: 'admin@jobconnect.et',
      password: adminPassword,
      role: 'admin',
      status: 'active',
      photo: 'https://ui-avatars.com/api/?name=Admin&background=7C3AED&color=fff',
    },
  ]);
  const candidateUser = users[0];
  const employerUser = users[1];
  console.log(`👤 Seeded ${users.length} users`);

  // 2. Seed Companies
  const companies = await Company.insertMany(
    companiesRaw.map((c, i) => ({
      name: c.name,
      slug: c.slug,
      logo: c.logo,
      cover: c.cover,
      industry: c.industry,
      size: c.size,
      location: c.location,
      website: c.website,
      email: c.email,
      phone: c.phone,
      description: c.description,
      about: c.about,
      benefits: c.benefits,
      culture: c.culture,
      rating: c.rating,
      reviewCount: c.reviewCount,
      openJobs: c.openJobs,
      approved: c.approved,
      ownerId: i === 0 ? employerUser._id : null,
    }))
  );
  // Build a map from old numeric id → MongoDB _id
  const companyIdMap = {};
  companiesRaw.forEach((c, i) => { companyIdMap[c.id] = companies[i]._id; });
  console.log(`🏢 Seeded ${companies.length} companies`);

  // 3. Seed Jobs
  const jobs = await Job.insertMany(
    jobsRaw.map(j => ({
      title: j.title,
      slug: j.slug,
      companyId: companyIdMap[j.companyId],
      companyName: j.companyName,
      companyLogo: j.companyLogo,
      employerId: j.companyId === 1 ? employerUser._id : null,
      location: j.location,
      type: j.type,
      workMode: j.workMode,
      category: j.category,
      experience: j.experience,
      level: j.level,
      salaryMin: j.salaryMin,
      salaryMax: j.salaryMax,
      salaryCurrency: j.salaryCurrency,
      salaryPeriod: j.salaryPeriod,
      skills: j.skills,
      postedDate: j.postedDate,
      deadline: j.deadline,
      description: j.description,
      responsibilities: j.responsibilities,
      requirements: j.requirements,
      qualifications: j.qualifications,
      benefits: j.benefits,
      featured: j.featured,
      active: j.active,
    }))
  );
  const jobIdMap = {};
  jobsRaw.forEach((j, i) => { jobIdMap[j.id] = jobs[i]._id; });
  console.log(`💼 Seeded ${jobs.length} jobs`);

  // 4. Seed Applications
  const applications = await Application.insertMany(
    applicationsRaw.map(a => ({
      jobId: jobIdMap[a.jobId],
      jobTitle: a.jobTitle,
      companyId: companyIdMap[a.companyId],
      companyName: a.companyName,
      companyLogo: a.companyLogo,
      candidateId: candidateUser._id,
      candidateName: a.candidateName,
      candidatePhoto: a.candidatePhoto,
      appliedDate: a.appliedDate,
      status: a.status,
      lastUpdate: a.lastUpdate,
      coverLetter: a.coverLetter,
      expectedSalary: a.expectedSalary,
      availability: a.availability,
      yearsOfExperience: a.yearsOfExperience,
    }))
  );
  const appIdMap = {};
  applicationsRaw.forEach((a, i) => { appIdMap[a.id] = applications[i]._id; });
  console.log(`📋 Seeded ${applications.length} applications`);

  // 5. Seed Notifications
  await Notification.insertMany(
    notificationsRaw.map(n => ({
      userId: candidateUser._id,
      type: n.type,
      title: n.title,
      message: n.message,
      read: n.read,
      date: n.date,
      link: n.link,
    }))
  );
  console.log(`🔔 Seeded ${notificationsRaw.length} notifications`);

  // 6. Seed SavedJobs
  await SavedJob.insertMany(
    savedJobsRaw.map(s => ({
      userId: candidateUser._id,
      jobId: jobIdMap[s.jobId],
      jobTitle: s.jobTitle,
      companyName: s.companyName,
      companyLogo: s.companyLogo,
      location: s.location,
      salaryMin: s.salaryMin,
      salaryMax: s.salaryMax,
      salaryCurrency: s.salaryCurrency,
      savedDate: s.savedDate,
    }))
  );
  console.log(`🔖 Seeded ${savedJobsRaw.length} saved jobs`);

  // 7. Seed Interviews
  await Interview.insertMany(
    interviewsRaw.map(iv => ({
      jobId: jobIdMap[iv.jobId],
      jobTitle: iv.jobTitle,
      companyId: companyIdMap[iv.companyId],
      companyName: iv.companyName,
      candidateId: candidateUser._id,
      candidateName: iv.candidateName,
      date: iv.date,
      time: iv.time,
      type: iv.type,
      status: iv.status,
      notes: iv.notes,
    }))
  );
  console.log(`📅 Seeded ${interviewsRaw.length} interviews`);

  console.log('\n✅ Database seeded successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Demo accounts:');
  console.log('  Candidate : amir.tesfaye@email.com  /  jobconnect123');
  console.log('  Employer  : hr@abctech.et           /  jobconnect123');
  console.log('  Admin     : admin@jobconnect.et     /  Admin@1234');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
