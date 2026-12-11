// Gumagawa ng test accounts para sa bawat role.  Run: npm run seed
import bcrypt from "bcryptjs";
import db from "./db.js";

const accounts = [
  { name: "Head Admin", email: "admin@rsst.test", school_id: null, role: "admin" },
  { name: "Registrar Staff", email: "registrar@rsst.test", school_id: null, role: "registrar" },
  { name: "Cashier Staff", email: "cashier@rsst.test", school_id: null, role: "cashier" },
  { name: "Juan Dela Cruz", email: "student@rsst.test", school_id: "2024-0001", role: "student" },
];

const PASSWORD = "Password123"; // palitan pagkatapos mag-login (for testing lang ito)

for (const a of accounts) {
  const hash = await bcrypt.hash(PASSWORD, 10);
  await db.query(
    `INSERT INTO users (full_name, email, school_id, password_hash, role)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
    [a.name, a.email, a.school_id, hash, a.role]
  );
  console.log(`✔ ${a.role.padEnd(9)} ${a.email}`);
}

console.log(`\nPassword ng lahat: ${PASSWORD}`);
process.exit(0);
