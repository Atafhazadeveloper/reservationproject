const express = require("express");
const { Pool } = require("pg");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.json());
app.use(express.static("public"));

/* ---------- DATABASE (PostgreSQL) ---------- */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

/* ---------- INIT TABLES ---------- */
async function initDB() {
  await pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    passcode TEXT NOT NULL
  )
  `);

  await pool.query(`
  CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
                                           date DATE NOT NULL,
                                           time TEXT NOT NULL,
                                           UNIQUE(date, time)
  )
  `);

  // Demo user
  await pool.query(`
  INSERT INTO users (id, passcode)
  VALUES ('user01', '1234')
  ON CONFLICT (id) DO NOTHING
  `);
}

initDB();

/* ---------- LOGIN ---------- */
app.post("/login", async (req, res) => {
  const { id, passcode } = req.body;

  const result = await pool.query(
    "SELECT * FROM users WHERE id=$1 AND passcode=$2",
    [id, passcode]
  );

  res.json({ success: result.rows.length > 0 });
});

/* ---------- GET APPOINTMENTS ---------- */
app.get("/appointments", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM appointments ORDER BY date, time"
  );
  res.json(result.rows);
});

/* ---------- BOOK APPOINTMENT ---------- */
app.post("/book", async (req, res) => {
  const { user_id, date, time } = req.body;

  try {
    await pool.query(
      "INSERT INTO appointments (user_id, date, time) VALUES ($1, $2, $3)",
                     [user_id, date, time]
    );
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: "Slot already booked" });
  }
});

<<<<<<< HEAD
/* ---------- REGISTER USER ---------- */
app.post("/register", async (req, res) => {
  const { id, passcode, adminKey } = req.body;

  // Simple admin protection
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.json({ success: false, message: "Unauthorized" });
  }

  try {
    await pool.query(
      "INSERT INTO users (id, passcode) VALUES ($1, $2)",
                     [id, passcode]
    );
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: "User already exists" });
  }
});


=======
>>>>>>> 88e6bbf0762264dd5849d1a84e3541244e8c57ce
/* ---------- START SERVER ---------- */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
