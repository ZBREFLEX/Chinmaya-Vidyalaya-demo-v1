/**
 * Staff Migration Script
 * Run from the backend/ directory: node scripts/migrateStaff.mjs
 *
 * Reads the existing about.json teaching + non-teaching staff and imports them
 * into MongoDB. Prevents duplicates by checking name + designation + department.
 * Safe to run multiple times.
 */

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });

const require = createRequire(import.meta.url);
const aboutPath = join(dirname(fileURLToPath(import.meta.url)), '../../frontend/src/content/about.json');
const about = JSON.parse(fs.readFileSync(aboutPath, 'utf-8'));

// ─── Mongoose model (inline — no import path issues) ─────────────────────────
const staffSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  designation: { type: String, required: true, trim: true },
  department: { type: String, trim: true, default: '' },
  category: { type: String, enum: ['TEACHING', 'NON_TEACHING'], required: true },
  qualifications: { type: String, default: '' },
  description: { type: String, default: '' },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Staff = mongoose.models.Staff || mongoose.model('Staff', staffSchema);

// ─── Normalize a name for comparison ─────────────────────────────────────────
function normalize(name) {
  return name
    .toLowerCase()
    // Strip honorifics
    .replace(/^(smt\.|sri\.|shri\.|ms\.|mr\.|dr\.)\s*/i, '')
    // Collapse punctuation / spaces
    .replace(/[\s.,-]+/g, ' ')
    .trim();
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in environment');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // ─── Build seed records from about.json ──────────────────────────────────

  const records = [];
  let order = 0;

  // Leaders (Principal, VP, HM, etc.) — TEACHING category, administration
  if (Array.isArray(about.leaders)) {
    for (const { name, role } of about.leaders) {
      records.push({ name: name.trim(), designation: role.trim(), department: 'Administration', category: 'TEACHING', displayOrder: order++ });
    }
  }

  // Teaching staff per department
  if (Array.isArray(about.teaching)) {
    for (const dept of about.teaching) {
      for (const memberName of dept.members) {
        const cleanName = memberName.trim();
        // Some members appear in multiple departments (e.g. Smt. Suma T in Chemistry, Sanskrit, Spiritual Education)
        // We store them once per department since the department is meaningful
        records.push({
          name: cleanName,
          designation: 'Teacher',
          department: dept.department,
          category: 'TEACHING',
          displayOrder: order++,
        });
      }
    }
  }

  // Non-teaching staff (the "staff" array in about.json)
  if (Array.isArray(about.staff)) {
    for (const { name, role } of about.staff) {
      records.push({
        name: name.trim(),
        designation: role.trim(),
        department: 'Non-Teaching',
        category: 'NON_TEACHING',
        displayOrder: order++,
      });
    }
  }

  console.log(`\nSeed records to process: ${records.length}`);

  let inserted = 0, skipped = 0;

  for (const record of records) {
    // Duplicate check: match by normalized name AND designation AND department
    const existing = await Staff.findOne({
      $and: [
        { $where: `function(){ return this.name.toLowerCase().replace(/^(smt\\.|sri\\.|shri\\.|ms\\.|mr\\.|dr\\.)\\s*/i,'').replace(/[\\s.,-]+/g,' ').trim() === '${normalize(record.name)}' }` },
        { designation: record.designation },
        { department: record.department },
      ],
    }).catch(() => null);

    // Fallback: simpler duplicate check using case-insensitive name + designation + dept
    const existingSimple = await Staff.findOne({
      name: { $regex: new RegExp(`^${record.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      designation: record.designation,
      department: record.department,
    });

    if (existingSimple) {
      skipped++;
      continue;
    }

    await Staff.create(record);
    inserted++;
  }

  console.log(`\n✅ Migration complete:`);
  console.log(`   Inserted : ${inserted}`);
  console.log(`   Skipped  : ${skipped} (already existed)`);

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
