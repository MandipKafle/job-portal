const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Manually load env file
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const equalIndex = trimmed.indexOf('=');
      if (equalIndex !== -1) {
        const key = trimmed.substring(0, equalIndex).trim();
        const value = trimmed.substring(equalIndex + 1).trim();
        process.env[key] = value;
      }
    }
  });
}

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@hirewave.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminHireWave2026!';

// Schema interfaces matching User model schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seed() {
  console.log('Seeding Database with Admin account...');
  if (!MONGODB_URI) {
    console.error('No MONGODB_URI environment variable detected in .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to database cluster successfully.');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(`Admin account already exists: ${existingAdmin.email}. Skipping creation.`);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const adminUser = await User.create({
      name: 'Site Administrator',
      email: ADMIN_EMAIL.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
    });

    console.log(`Admin account seeded successfully: ${adminUser.email}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin account:', error);
    process.exit(1);
  }
}

seed();
