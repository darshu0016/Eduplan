const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

/* =========================
   DATABASE CONNECTION
========================= */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "9964888718",
  database: "eduplan",
});

db.connect((err) => {
  if (err) {
    console.error("DB Connection Failed:", err);
    return;
  }
  console.log("Connected to MySQL");
});

/* =========================
   ROUTES
========================= */

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

/* =========================
   COURSES API
========================= */

app.get("/api/courses", (req, res) => {
  db.query("SELECT * FROM courses", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

/* =========================
   YEARS API
========================= */

app.get("/api/years", (req, res) => {
  db.query("SELECT * FROM years", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

/* =========================
   SUBJECTS API
========================= */

// Get all subjects (with readable names)
app.get("/api/subjects", (req, res) => {
  const sql = `
    SELECT 
      s.id,
      s.name,
      c.name AS course_name,
      y.year_name,
      s.teacher_name
    FROM subjects s
    JOIN courses c ON s.course_id = c.id
    JOIN years y ON s.year_id = y.id
    ORDER BY c.name, y.year_name
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// Add new subject
app.post("/api/subjects", (req, res) => {
  const { name, course, year, teacher } = req.body;

  if (!name || !course || !year || !teacher) {
    return res.status(400).json({ error: "All fields required" });
  }

  const sql = `
    INSERT INTO subjects (name, course_id, year_id, teacher_name)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, Number(course), Number(year), teacher],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Insert failed" });
      }
      res.json({ message: "Subject added successfully" });
    }
  );
});

/* =========================
   CLASSROOMS API
========================= */

app.get("/api/classrooms", (req, res) => {
  db.query("SELECT * FROM classrooms", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

app.post("/api/classrooms", (req, res) => {
  const { room_name, capacity } = req.body;

  if (!room_name) {
    return res.status(400).json({ error: "Room name required" });
  }

  const sql = `
    INSERT INTO classrooms (room_name, capacity)
    VALUES (?, ?)
  `;

  db.query(sql, [room_name, capacity || null], (err) => {
    if (err) return res.status(500).json({ error: "Insert failed" });
    res.json({ message: "Classroom added successfully" });
  });
});
app.delete("/api/classrooms/:id", (req, res) => {

  const id = req.params.id;

  db.query(
    "DELETE FROM classrooms WHERE id = ?",
    [id],
    (err) => {

      if (err)
        return res.status(500).json({ error: "Delete failed" });

      res.json({ message: "Deleted successfully" });
    }
  );
});
app.put("/api/classrooms/:id", (req, res) => {

  const id = req.params.id;
  const { room_name, capacity } = req.body;

  if (!room_name)
    return res.status(400).json({ error: "Room name required" });

  db.query(
    "UPDATE classrooms SET room_name = ?, capacity = ? WHERE id = ?",
    [room_name, capacity || null, id],
    (err) => {

      if (err)
        return res.status(500).json({ error: "Update failed" });

      res.json({ message: "Updated successfully" });
    }
  );
});

/* =========================
   ALLOCATIONS API
========================= */

// Get allocations
/* =========================
   FILTERED ALLOCATIONS API
========================= */

app.get("/api/allocations", (req, res) => {

  const { course, year } = req.query;

  let sql = `
    SELECT 
      a.id,
      a.day,
      a.start_time,
      a.end_time,
      c.room_name AS classroom,
      s.name AS subject,
      s.teacher_name,
      s.course_id,
      s.year_id
    FROM allocations a
    JOIN classrooms c ON a.classroom_id = c.id
    JOIN subjects s ON a.subject_id = s.id
    WHERE 1=1
  `;

  const params = [];

  if (course) {
    sql += " AND s.course_id = ?";
    params.push(course);
  }

  if (year) {
    sql += " AND s.year_id = ?";
    params.push(year);
  }

  sql += " ORDER BY a.day, a.start_time";

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});
/* =========================
   DELETE ALLOCATION
========================= */

app.delete("/api/allocations/:id", (req, res) => {

  const { id } = req.params;

  db.query(
    "DELETE FROM allocations WHERE id = ?",
    [id],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Delete failed" });
      }

      res.json({ message: "Allocation deleted successfully" });
    }
  );

});
app.put("/api/allocations/:id", (req, res) => {

  const id = req.params.id;
  const { subject_id, classroom_id, day, start_time, end_time } = req.body;

  db.query(
    `UPDATE allocations 
     SET subject_id = ?, classroom_id = ?, day = ?, start_time = ?, end_time = ?
     WHERE id = ?`,
    [subject_id, classroom_id, day, start_time, end_time, id],
    (err) => {

      if (err)
        return res.status(500).json({ error: "Update failed" });

      res.json({ message: "Updated successfully" });
    }
  );
});
// Create allocation with clash detection
app.post("/api/allocations", (req, res) => 
  
  {
  const { subject_id, classroom_id, day, start_time, end_time } = req.body;

  if (!subject_id || !classroom_id || !day || !start_time || !end_time) {
    return res.status(400).json({ error: "All fields required" });
  }
  // ✅ Allowed time values
const allowedTimes = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:30",
  "15:30",
  "16:30"
];

// Validate times exist in allowed list
if (!allowedTimes.includes(start_time) || !allowedTimes.includes(end_time)) {
  return res.status(400).json({ error: "Invalid time selected" });
}

// End must be after start
if (start_time >= end_time) {
  return res.status(400).json({ error: "End time must be after start time" });
}
// 🚫 Prevent lunch overlap (13:00–13:30)
if (start_time < "13:30" && end_time > "13:00") {
  return res.status(400).json({
    error: "Cannot allocate during lunch break (01:00 - 01:30)"
  });
}
  // 1️⃣ Classroom Clash
  const classroomClash = `
    SELECT * FROM allocations
    WHERE classroom_id = ?
    AND day = ?
    AND start_time < ?
    AND end_time > ?
  `;

  db.query(
    classroomClash,
    [classroom_id, day, end_time, start_time],
    (err, classroomResult) => {

      if (classroomResult.length > 0) {
        return res.status(400).json({ error: "Classroom clash detected" });
      }

      // 2️⃣ Teacher Clash
      const teacherClash = `
        SELECT a.* FROM allocations a
        JOIN subjects s ON a.subject_id = s.id
        WHERE s.teacher_name = (
          SELECT teacher_name FROM subjects WHERE id = ?
        )
        AND a.day = ?
        AND a.start_time < ?
        AND a.end_time > ?
      `;

      db.query(
        teacherClash,
        [subject_id, day, end_time, start_time],
        (err, teacherResult) => {

          if (teacherResult.length > 0) {
            return res.status(400).json({ error: "Teacher clash detected" });
          }

          // 3️⃣ Student Clash (Course + Year)
          const studentClash = `
            SELECT a.* FROM allocations a
            JOIN subjects s1 ON a.subject_id = s1.id
            JOIN subjects s2 ON s2.id = ?
            WHERE s1.course_id = s2.course_id
            AND s1.year_id = s2.year_id
            AND a.day = ?
            AND a.start_time < ?
            AND a.end_time > ?
          `;

          db.query(
            studentClash,
            [subject_id, day, end_time, start_time],
            (err, studentResult) => {

              if (studentResult.length > 0) {
                return res.status(400).json({ error: "Student timetable clash detected" });
              }

              // 4️⃣ Insert Allocation
              const insert = `
                INSERT INTO allocations
                (subject_id, classroom_id, day, start_time, end_time)
                VALUES (?, ?, ?, ?, ?)
              `;

              db.query(
                insert,
                [subject_id, classroom_id, day, start_time, end_time],
                (err) => {
                  if (err)
                    return res.status(500).json({ error: "Insert failed" });

                  res.json({ message: "Allocation created successfully" });
                }
              );
            }
          );
        }
      );
    }
  );
});
app.get("/api/available-classrooms", (req, res) => {

  const { day, start_time, end_time } = req.query;

  if (!day || !start_time || !end_time) {
    return res.status(400).json({ error: "Missing parameters" });
  }

  const sql = `
    SELECT * FROM classrooms
    WHERE id NOT IN (
      SELECT classroom_id FROM allocations
      WHERE day = ?
      AND start_time < ?
      AND end_time > ?
    )
  `;

  db.query(sql, [day, end_time, start_time], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }

    res.json(results);
  });

});
app.delete("/api/subjects/:id", (req, res) => {

  const id = req.params.id;

  db.query("DELETE FROM subjects WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });

    res.json({ message: "Deleted" });
  });
});
app.put("/api/subjects/:id", (req, res) => {

  const id = req.params.id;
  const { name, course, year, teacher } = req.body;

  db.query(
    "UPDATE subjects SET name=?, course_id=?, year_id=?, teacher_name=? WHERE id=?",
    [name, course, year, teacher, id],
    (err) => {
      if (err) return res.status(500).json({ error: "Database error" });

      res.json({ message: "Updated" });
    }
  );
});


/* =========================
   START SERVER
========================= */

app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
