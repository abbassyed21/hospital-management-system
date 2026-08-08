require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./db");

const demoAccounts = [
  { username: "admin", password: "admin123", full_name: "Amina Yusuf", role: "admin" },
  { username: "dr.malik", password: "doctor123", full_name: "Dr. Sana Malik", role: "doctor" },
  { username: "nurse.noor", password: "staff123", full_name: "Fatima Noor", role: "staff" },
  { username: "reception", password: "reception123", full_name: "Hannah O'Brien", role: "receptionist" },
];

const patients = [
  ["PT-1042", "Amara Chowdhury", 34, "Female", "555-0142", "Post-op recovery", "Dr. Rahim Islam", "B-204", "ok", "2026-08-01"],
  ["PT-1043", "Elias Nowak", 58, "Male", "555-0198", "Cardiac observation", "Dr. Sana Malik", "ICU-3", "crit", "2026-08-03"],
  ["PT-1044", "Yuki Tanaka", 7, "Female", "555-0212", "Fracture — left arm", "Dr. Owen Clarke", "C-110", "warn", "2026-08-04"],
  ["PT-1045", "Grace Mensah", 71, "Female", "555-0233", "Routine checkup", "Dr. Rahim Islam", "Outpatient", "ok", "2026-08-05"],
  ["PT-1046", "Diego Fernandez", 45, "Male", "555-0287", "Appendectomy — day 2", "Dr. Sana Malik", "A-118", "warn", "2026-08-04"],
  ["PT-1047", "Priya Natarajan", 29, "Female", "555-0301", "Maternity — 3rd trimester", "Dr. Owen Clarke", "D-402", "ok", "2026-08-05"],
];

const doctors = [
  ["DR-101", "Dr. Rahim Islam", "Internal Medicine", "555-1001", "r.islam@pulse-hms.test", 18, "ok", "Mon–Fri · 8AM–4PM"],
  ["DR-102", "Dr. Sana Malik", "Cardiology", "555-1002", "s.malik@pulse-hms.test", 12, "crit", "On call today"],
  ["DR-103", "Dr. Owen Clarke", "Orthopedics", "555-1003", "o.clarke@pulse-hms.test", 9, "ok", "Tue–Sat · 9AM–5PM"],
  ["DR-104", "Dr. Leila Farouk", "Pediatrics", "555-1004", "l.farouk@pulse-hms.test", 21, "ok", "Mon–Fri · 7AM–3PM"],
  ["DR-105", "Dr. Marcus Webb", "Neurology", "555-1005", "m.webb@pulse-hms.test", 6, "idle", "Off today"],
];

const staff = [
  ["ST-501", "Fatima Noor", "Head Nurse", "ICU", "555-2001", "ok", "Day"],
  ["ST-502", "Carlos Reyes", "Lab Technician", "Pathology", "555-2002", "ok", "Night"],
  ["ST-503", "Wei Zhang", "Pharmacist", "Pharmacy", "555-2003", "ok", "Day"],
  ["ST-504", "Hannah O'Brien", "Receptionist", "Front Desk", "555-2004", "idle", "Day"],
  ["ST-505", "Tunde Adeyemi", "Radiologist", "Imaging", "555-2005", "ok", "Rotating"],
];

const appointments = [
  ["AP-3001", "Amara Chowdhury", "Dr. Rahim Islam", "2026-08-07", "09:30", "Follow-up", "ok"],
  ["AP-3002", "New patient — Sofia Reyes", "Dr. Leila Farouk", "2026-08-07", "10:15", "New consultation", "warn"],
  ["AP-3003", "Grace Mensah", "Dr. Rahim Islam", "2026-08-07", "11:00", "Routine checkup", "ok"],
  ["AP-3004", "Elias Nowak", "Dr. Sana Malik", "2026-08-07", "13:45", "Cardiac review", "crit"],
  ["AP-3005", "Diego Fernandez", "Dr. Owen Clarke", "2026-08-08", "09:00", "Post-op check", "warn"],
  ["AP-3006", "Priya Natarajan", "Dr. Owen Clarke", "2026-08-08", "15:30", "Prenatal visit", "ok"],
];

const bills = [
  ["BL-9001", "Amara Chowdhury", "Surgery + 3-night stay", 4820, "ok", "2026-08-04"],
  ["BL-9002", "Elias Nowak", "ICU observation, daily", 2150, "warn", "2026-08-05"],
  ["BL-9003", "Yuki Tanaka", "X-ray + casting", 640, "ok", "2026-08-04"],
  ["BL-9004", "Grace Mensah", "Routine consultation", 120, "ok", "2026-08-05"],
  ["BL-9005", "Diego Fernandez", "Appendectomy", 3980, "crit", "2026-08-03"],
];

const medicines = [
  ["MD-201", "Amoxicillin 500mg", "Antibiotic", 420, 100, "MedLine Pharma", "ok"],
  ["MD-202", "Paracetamol 500mg", "Analgesic", 58, 150, "Northgate Supply", "warn"],
  ["MD-203", "Insulin Glargine", "Hormone", 12, 40, "MedLine Pharma", "crit"],
  ["MD-204", "Atorvastatin 20mg", "Statin", 210, 80, "Northgate Supply", "ok"],
  ["MD-205", "Salbutamol Inhaler", "Bronchodilator", 75, 60, "Coastal Meds", "ok"],
];

const rooms = [
  ["RM-A118", "General — A", "Private", 1, 1, "Diego Fernandez", "crit"],
  ["RM-B204", "General — B", "Shared (2-bed)", 2, 1, "Amara Chowdhury", "warn"],
  ["RM-C110", "Pediatrics", "Private", 1, 1, "Yuki Tanaka", "crit"],
  ["RM-D402", "Maternity", "Private", 1, 1, "Priya Natarajan", "crit"],
  ["RM-ICU3", "ICU", "Critical Care", 1, 1, "Elias Nowak", "crit"],
  ["RM-A120", "General — A", "Private", 1, 0, "—", "ok"],
  ["RM-B206", "General — B", "Shared (2-bed)", 2, 0, "—", "ok"],
];

const labReports = [
  ["LB-7001", "Elias Nowak", "Cardiac enzyme panel", "Dr. Sana Malik", "2026-08-05", "Elevated troponin — flagged for review", "crit"],
  ["LB-7002", "Amara Chowdhury", "Complete blood count", "Dr. Rahim Islam", "2026-08-05", "Within normal range", "ok"],
  ["LB-7003", "Yuki Tanaka", "X-ray, left forearm", "Dr. Owen Clarke", "2026-08-04", "Clean fracture, alignment good", "ok"],
  ["LB-7004", "Priya Natarajan", "Glucose tolerance test", "Dr. Owen Clarke", "2026-08-05", "Borderline — recheck in 2 weeks", "warn"],
  ["LB-7005", "Diego Fernandez", "Post-op inflammation panel", "Dr. Sana Malik", "2026-08-06", "Awaiting lab processing", "pending"],
];

async function insertAll(table, columns, rows) {
  const colList = columns.map((c) => `\`${c}\``).join(", ");
  const placeholders = "(" + columns.map(() => "?").join(", ") + ")";
  for (const row of rows) {
    await pool.query(
      `INSERT IGNORE INTO \`${table}\` (${colList}) VALUES ${placeholders}`,
      row
    );
  }
  console.log(`  ${table}: ${rows.length} rows`);
}

async function seed() {
  console.log("Seeding Pulse HMS database...\n");

  console.log("Login accounts:");
  for (const u of demoAccounts) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.query(
      "INSERT INTO `users` (`username`, `password_hash`, `full_name`, `role`) VALUES (?, ?, ?, ?) " +
        "ON DUPLICATE KEY UPDATE `password_hash` = VALUES(`password_hash`), `full_name` = VALUES(`full_name`), `role` = VALUES(`role`)",
      [u.username, hash, u.full_name, u.role]
    );
  }
  console.log(`  ${demoAccounts.length} accounts ready\n`);

  console.log("Sample records:");
  await insertAll("patients", ["id", "name", "age", "gender", "phone", "condition", "doctor", "ward", "status", "admitted"], patients);
  await insertAll("doctors", ["id", "name", "specialty", "phone", "email", "patients", "status", "shift"], doctors);
  await insertAll("staff", ["id", "name", "role", "department", "phone", "status", "shift"], staff);
  await insertAll("appointments", ["id", "patient", "doctor", "date", "time", "type", "status"], appointments);
  await insertAll("bills", ["id", "patient", "service", "amount", "status", "date"], bills);
  await insertAll("medicines", ["id", "name", "category", "stock", "reorder", "supplier", "status"], medicines);
  await insertAll("rooms", ["id", "ward", "type", "capacity", "occupied", "patient", "status"], rooms);
  await insertAll("lab_reports", ["id", "patient", "test", "orderedBy", "date", "result", "status"], labReports);

  console.log("\nDone. Demo accounts (username / password):");
  demoAccounts.forEach((u) => console.log(`  ${u.username} / ${u.password}  →  ${u.role}`));

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
