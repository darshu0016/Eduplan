console.log("EduPlan frontend loaded");

/* ======================
   LOAD COURSES
====================== */
function loadCourses() {
  fetch("http://localhost:3000/api/courses")
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("course_id");
      if (!select) return;

      select.innerHTML = `<option value="">Select Course</option>`;

      data.forEach(c => {
        select.innerHTML += `
          <option value="${c.id}">${c.name}</option>
        `;
      });
    })
    .catch(err => console.error(err));
}

/* ======================
   LOAD YEARS
====================== */
function loadYears() {
  fetch("http://localhost:3000/api/years")
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("year_id");
      if (!select) return;

      select.innerHTML = `<option value="">Select Year</option>`;

      data.forEach(y => {
        select.innerHTML += `
          <option value="${y.id}">${y.year_name}</option>
        `;
      });
    })
    .catch(err => console.error(err));
}

/* ======================
   LOAD SUBJECTS
====================== */
function loadSubjects() {
  fetch("http://localhost:3000/api/subjects")
    .then(res => res.json())
    .then(data => {
      const grid = document.getElementById("subjectsGrid");
      if (!grid) return;

      grid.innerHTML = "";

      data.forEach(s => {
       grid.innerHTML += `
  <div class="info-card action-card">

    <button class="edit-btn" onclick="editSubject(${s.id})">Edit</button>

    <h3>${s.name}</h3>
    <p>${s.course_name} - ${s.year_name}</p>
    <span>${s.teacher_name}</span>

    <button class="delete-btn" onclick="deleteSubject(${s.id})">
      Delete
    </button>

  </div>
`;

      });
    })
    .catch(err => console.error(err));
}

/* ======================
   SAVE SUBJECT
====================== */
async function saveSubject() {
  const name = document.getElementById("name").value.trim();
  const course = document.getElementById("course_id").value;
  const year = document.getElementById("year_id").value;
  const teacher = document.getElementById("teacher").value.trim();

  if (!name || !course || !year || !teacher) {
    alert("All fields are required");
    return;
  }

  try {
    let url = "/api/subjects";
let method = "POST";

if (window.editingSubjectId) {
  url = `/api/subjects/${window.editingSubjectId}`;
  method = "PUT";
}

const res = await fetch(url, {
  method,

      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        course,
        year,
        teacher
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Subject saved successfully");

    // clear form
    document.getElementById("name").value = "";
    document.getElementById("course_id").value = "";
    document.getElementById("year_id").value = "";
    document.getElementById("teacher").value = "";
    window.editingSubjectId = null;


    loadSubjects();

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
}
async function deleteSubject(id) {

  if (!confirm("Delete this subject?")) return;

  const res = await fetch(`/api/subjects/${id}`, {
    method: "DELETE"
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error);
    return;
  }

  alert("Deleted successfully");
  loadSubjects();
}
async function editSubject(id) {

  const res = await fetch(`/api/subjects`);
  const data = await res.json();

  const subject = data.find(s => s.id === id);
  if (!subject) return;

  document.getElementById("name").value = subject.name;
  document.getElementById("course_id").value = subject.course_id;
  document.getElementById("year_id").value = subject.year_id;
  document.getElementById("teacher").value = subject.teacher_name;

  window.editingSubjectId = id;
}

/* ======================
   LOAD CLASSROOMS
====================== */
function loadClassrooms() {
  fetch("http://localhost:3000/api/classrooms")
    .then(res => res.json())
    .then(data => {
      const grid = document.getElementById("classroomsGrid");
      if (!grid) return;

      grid.innerHTML = "";

      data.forEach(c => {
        grid.innerHTML += `
  <div class="info-card action-card">
    <h3>${c.room_name}</h3>
    <p>${c.capacity ? c.capacity + " Seats" : "No capacity set"}</p>

    <button class="edit-btn"
      onclick="editClassroom(${c.id}, '${c.room_name}', '${c.capacity || ""}')">
      Edit
    </button>

    <button class="delete-btn"
      onclick="deleteClassroom(${c.id})">
      Delete
    </button>
  </div>
`;
      });
    })
    .catch(err => console.error(err));
}

/* ======================
   SAVE CLASSROOM
====================== */
async function saveClassroom() {
  const room_name = document.getElementById("room_name").value.trim();
  const capacity = document.getElementById("capacity").value;

  if (!room_name) {
    alert("Room name required");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/classrooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_name, capacity })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Classroom added successfully");

    document.getElementById("room_name").value = "";
    document.getElementById("capacity").value = "";

    loadClassrooms();

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
}
/* ======================
   LOAD SUBJECTS FOR DROPDOWN
====================== */
function loadSubjectsDropdown() {
  fetch("http://localhost:3000/api/subjects")
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("subject_id");
      if (!select) return;

      select.innerHTML = `<option value="">Select Subject</option>`;

      data.forEach(s => {
        select.innerHTML += `
          <option value="${s.id}">
            ${s.name} (${s.course_name} - ${s.year_name})
          </option>
        `;
      });
    });
}

/* ======================
   LOAD CLASSROOMS DROPDOWN
====================== */
function loadClassroomsDropdown() {
  fetch("http://localhost:3000/api/classrooms")
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("classroom_id");
      if (!select) return;

      select.innerHTML = `<option value="">Select Classroom</option>`;

      data.forEach(c => {
        select.innerHTML += `
          <option value="${c.id}">
            ${c.room_name}
          </option>
        `;
      });
    });
}

/* ======================
   LOAD ALLOCATIONS
====================== */
function loadAllocations() {
  fetch("http://localhost:3000/api/allocations")
    .then(res => res.json())
    .then(data => {
      const grid = document.getElementById("allocationsGrid");
      if (!grid) return;

      grid.innerHTML = "";

      data.forEach(a => {
       grid.innerHTML += `
  <div class="info-card action-card">
    <h3>${a.subject}</h3>
    <p>${a.day} | ${a.start_time} - ${a.end_time}</p>
    <span>${a.classroom} | ${a.teacher_name}</span>

    <button class="edit-btn"
      onclick="editAllocation(${a.id}, ${a.subject_id}, ${a.classroom_id}, '${a.day}', '${a.start_time}', '${a.end_time}')">
      Edit
    </button>

    <button class="delete-btn"
      onclick="deleteAllocation(${a.id})">
      Delete
    </button>
  </div>
`;
      });
    });
}

/* ======================
   SAVE ALLOCATION
====================== */
async function saveAllocation() {
  const subject_id = document.getElementById("subject_id").value;
  const classroom_id = document.getElementById("classroom_id").value;
  const day = document.getElementById("day").value;
  const start_time = document.getElementById("start_time").value;
  const end_time = document.getElementById("end_time").value;

  if (!subject_id || !classroom_id || !day || !start_time || !end_time) {
    alert("All fields are required");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/allocations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id,
        classroom_id,
        day,
        start_time,
        end_time
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Allocation created successfully");

    loadAllocations();

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
}
async function deleteAllocation(id) {

  if (!confirm("Are you sure you want to delete this allocation?"))
    return;

  try {

    const res = await fetch(`/api/allocations/${id}`, {
      method: "DELETE"
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Deleted successfully");
    loadAllocations();

  } catch (err) {
    console.error(err);
    alert("Server error");
  }

}
/* ======================
   INIT PAGE
====================== */
if (window.location.pathname.includes("subjects.html")) {
  loadCourses();
  loadYears();
  loadSubjects();
}
if (window.location.pathname.includes("classrooms.html")) {
  loadClassrooms();
}
if (window.location.pathname.includes("allocations.html")) {
  loadSubjectsDropdown();
  loadClassroomsDropdown();
  loadAllocations();

  setTimeout(() => {
   if (!document.querySelector("#subject_id").tomselect) {
      new TomSelect("#subject_id", {
        create: false,
        sortField: { field: "text", direction: "asc" }
      });
    }

    if (!document.querySelector("#classroom_id").tomselect) {
      new TomSelect("#classroom_id", {
        create: false
      });
    }

  }, 500);
}
/* ======================
   DASHBOARD FILTERS
====================== */

async function loadDashboardFilters() {

  const courseRes = await fetch("/api/courses");
  const courses = await courseRes.json();

  const courseSelect = document.getElementById("filterCourse");
  if (courseSelect) {
    courseSelect.innerHTML = `<option value="">Select Course</option>`;
    courses.forEach(c => {
      courseSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });
  }

  const yearRes = await fetch("/api/years");
  const years = await yearRes.json();

  const yearSelect = document.getElementById("filterYear");
  if (yearSelect) {
    yearSelect.innerHTML = `<option value="">Select Year</option>`;
    years.forEach(y => {
      yearSelect.innerHTML += `<option value="${y.id}">${y.year_name}</option>`;
    });
  }
}

/* ======================
   LOAD TIMETABLE (GRID)
====================== */
async function loadTimetable() {

  const course = document.getElementById("filterCourse").value;
  const year = document.getElementById("filterYear").value;

  if (!course || !year) {
    alert("Please select course and year");
    return;
  }

  const res = await fetch(`/api/allocations?course=${course}&year=${year}`);
  const data = await res.json();

  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  const times = [
    "10:00-11:00",
    "11:00-12:00",
    "12:00-13:00",
    "13:30-14:30",
    "14:30-15:30",
    "15:30-16:30"
  ];

  const tbody = document.getElementById("timetableBody");
  tbody.innerHTML = "";

  days.forEach(day => {

    let row = `<tr><td><strong>${day}</strong></td>`;

    let skipSlots = 0;

    for (let i = 0; i < times.length; i++) {

      if (skipSlots > 0) {
        skipSlots--;
        continue;
      }

      const [slotStart, slotEnd] = times[i].split("-");

      const slot = data.find(a => {
        if (a.day !== day) return false;

        const allocStart = a.start_time.slice(0,5);
        const allocEnd = a.end_time.slice(0,5);

        return allocStart === slotStart;
      });

      if (slot) {

        const duration =
          (new Date(`1970-01-01T${slot.end_time}`) -
           new Date(`1970-01-01T${slot.start_time}`)) / (1000 * 60);

        const colspan = duration / 60;

        skipSlots = colspan - 1;

        row += `
          <td colspan="${colspan}">
            <div class="subject-block lab-block">
              <strong>${slot.subject}</strong><br>
              <small>Room: ${slot.classroom}</small><br>
              <small>${slot.teacher_name}</small>
              ${colspan > 1 ? `<div class="lab-tag">LAB</div>` : ""}
            </div>
          </td>
        `;

      } else {

        // Insert Lunch in correct column
        if (times[i] === "13:30-14:30") {
          row += `<td class="lunch">Lunch</td>`;
        } else {
          row += `<td></td>`;
        }

      }
    }

    row += `</tr>`;
    tbody.innerHTML += row;
  });
}

 

function loadAvailableRooms() {

  const day = document.getElementById("day").value;
  const start_time = document.getElementById("start_time").value;
  const end_time = document.getElementById("end_time").value;

  if (!day || !start_time || !end_time) return;

  fetch(`/api/available-classrooms?day=${day}&start_time=${start_time}&end_time=${end_time}`)
    .then(res => res.json())
    .then(data => {

      const select = document.getElementById("classroom_id");
      select.innerHTML = `<option value="">Select Classroom</option>`;

      data.forEach(room => {
        select.innerHTML += `
          <option value="${room.id}">
            ${room.room_name}
          </option>
        `;
      });

    });
}
/* ======================
   DOWNLOAD PDF
====================== */

async function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const element = document.getElementById("timetableContainer");
  const canvas = await html2canvas(element);
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("l", "mm", "a4");
  pdf.addImage(imgData, "PNG", 10, 10, 270, 150);
  pdf.save("timetable.pdf");
}

/* ======================
   INIT DASHBOARD
====================== */

if (window.location.pathname.endsWith("index.html") || window.location.pathname === "/") {
  loadDashboardFilters();
}
async function deleteClassroom(id) {

  if (!confirm("Delete this classroom?")) return;

  const res = await fetch(`/api/classrooms/${id}`, {
    method: "DELETE"
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error);
    return;
  }

  alert("Deleted successfully");
  loadClassrooms();
}
function editClassroom(id, name, capacity) {

  document.getElementById("room_name").value = name;
  document.getElementById("capacity").value = capacity;

  const button = document.querySelector(".form button");

  button.innerText = "Update Classroom";

  button.onclick = async function () {

    const updatedName = document.getElementById("room_name").value;
    const updatedCapacity = document.getElementById("capacity").value;

    const res = await fetch(`/api/classrooms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room_name: updatedName,
        capacity: updatedCapacity
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Updated successfully");

    button.innerText = "Add Classroom";
    button.onclick = saveClassroom;

    document.getElementById("room_name").value = "";
    document.getElementById("capacity").value = "";

    loadClassrooms();
  };
}
function editAllocation(id, subject_id, classroom_id, day, start_time, end_time) {

  document.getElementById("subject_id").value = subject_id;
  document.getElementById("classroom_id").value = classroom_id;
  document.getElementById("day").value = day;
  document.getElementById("start_time").value = start_time;
  document.getElementById("end_time").value = end_time;

  const button = document.querySelector(".form button");

  button.innerText = "Update Allocation";

  button.onclick = async function () {

    const updatedSubject = document.getElementById("subject_id").value;
    const updatedRoom = document.getElementById("classroom_id").value;
    const updatedDay = document.getElementById("day").value;
    const updatedStart = document.getElementById("start_time").value;
    const updatedEnd = document.getElementById("end_time").value;

    const res = await fetch(`/api/allocations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: updatedSubject,
        classroom_id: updatedRoom,
        day: updatedDay,
        start_time: updatedStart,
        end_time: updatedEnd
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert("Allocation updated successfully");

    button.innerText = "Add Allocation";
    button.onclick = saveAllocation;

    loadAllocations();
  };
}
function filterClassrooms() {

  const input = document.getElementById("classroomSearch").value.toLowerCase();
  const cards = document.querySelectorAll("#classroomsGrid .info-card");

  cards.forEach(card => {
    const text = card.innerText.toLowerCase();

    if (text.includes(input)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });

}
function filterSubjects() {

  const input = document.getElementById("subjectSearch").value.toLowerCase();
  const cards = document.querySelectorAll("#subjectsGrid .info-card");

  cards.forEach(card => {
    const text = card.innerText.toLowerCase();

    if (text.includes(input)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });

}