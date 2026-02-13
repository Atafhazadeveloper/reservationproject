let currentUser = localStorage.getItem("user");

function login() {
  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: document.getElementById("id").value,
      passcode: document.getElementById("passcode").value
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      localStorage.setItem("user", document.getElementById("id").value);
      window.location = "dashboard.html";
    } else {
      alert("Invalid login");
    }
  });
}

/* ---------- TIME SLOTS ---------- */
const timeSelect = document.getElementById("time");
if (timeSelect) {
  for (let h = 9; h < 21; h++) {
    timeSelect.innerHTML += `<option>${h}:00</option>`;
  }
}

function book() {
  fetch("/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: localStorage.getItem("user"),
      date: document.getElementById("date").value,
      time: document.getElementById("time").value
    })
  })
  .then(res => res.json())
  .then(data => {
    if (!data.success) alert(data.message);
    loadAppointments();
  });
}

function loadAppointments() {
  fetch("/appointments")
    .then(res => res.json())
    .then(data => {
      document.getElementById("appointments").innerHTML =
        data.map(a =>
          `<li>${a.date} – ${a.time} (User: ${a.user_id})</li>`
        ).join("");
    });
}

if (document.getElementById("appointments")) {
  loadAppointments();
}
