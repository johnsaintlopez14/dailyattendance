//LOGIN SECTION//
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // List of allowed users //
  const users = {
    "admin": "1234",   // Admin account
    "juan": "pass123", //  employee
    "maria": "abc123",  //  employee
    "kyla" : "tuble123", // employee
    "john": "bandilopez",  //  employee
  };

  //  Check credentials //
  if (!users[username] || users[username] !== password) {
    document.getElementById("loginError").style.display = "block";
    return;
  }

  //  Hide error if login works //
  document.getElementById("loginError").style.display = "none";

  //  Save logged-in user in localStorage //
  localStorage.setItem("currentUser", username);

  //  Load their saved employee name //
  document.getElementById("empName").value =
    localStorage.getItem(`${username}_empName`) || "";

  //  Load attendance inputs for this user //
  loadAttendanceInputs(username);

  //  Show payroll section //
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("payrollApp").style.display = "block";

  //  Start auto-save for attendance //
  startAttendanceAutoSave(username);

  //  Only admin can see payslip history //
  if (username === "admin") {
    document.querySelector(".payslip-history-section").style.display = "block";
    displayPayslipHistory();
  } else {
    document.querySelector(".payslip-history-section").style.display = "none";
  }

   // Load that user's attendance records //
  saveAttendanceInputs();

  document.getElementById("loginSection").style.display = "none";
  document.getElementById("payrollApp").style.display = "block";

}
  





// Function to load attendance inputs from localStorage //
function loadAttendanceInputs(username) {
  document.querySelectorAll(".attendance-input").forEach(input => {
    const savedValue = localStorage.getItem(`${username}_${input.id}`);
    if (savedValue !== null) {
      input.value = savedValue;
    }
  });
}

// Function to save attendance automatically //
function startAttendanceAutoSave(username) {
  document.querySelectorAll(".attendance-input").forEach(input => {
    input.addEventListener("input", () => {
      localStorage.setItem(`${username}_${input.id}`, input.value);
    });
  });
}


//months//
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

//days//
const weekdayNames = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
];

//date//
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();
const daysInMonth = new Date(year, month + 1, 0).getDate();

const cutoff1Container = document.getElementById("cutoff1");
const cutoff2Container = document.getElementById("cutoff2");

const weekdays1 = [], weekdays2 = [];

for (let day = 1; day <= daysInMonth; day++) {
  const date = new Date(year, month, day);
  const dow = date.getDay();
  const label = `${monthNames[month]} ${day} - ${weekdayNames[dow]}`;

  const row = document.createElement("div");
  row.className = "attendance-row";

  if (dow === 0 || dow === 6) {
  row.innerHTML = `<span>${label}</span>
    <input type="text" value="Rest Day" disabled style="color:gray;">`;
} else {
  row.innerHTML = `<span>${label}</span>
    <input type="text" id="day${day}" class="attendance-input" maxlength="4" autocomplete="off">`;

  if (day <= 15) weekdays1.push(day);
  else weekdays2.push(day);
}


  if (day <= 15) {
    cutoff1Container.appendChild(row);
  } else {
    cutoff2Container.appendChild(row);
  }
}


function calculateGross(daysList) {
  let gross = 0, paidDays = 0, undertimeCount = 0;
  for (const day of daysList) {
    const val = document.getElementById(`day${day}`).value.trim().toUpperCase();
    if (val === "P" || val === "X") {
      gross += 450;
      paidDays++;
    } else if (val === "H") {
      gross += 225;
      paidDays += 0.5;
    } else if (val === "UT" || val === "U") {
      gross += 400;
      paidDays++;
      undertimeCount++;
    } else if (val === "OFF" || val === "" || val === "A") {
      // No pay
    } else {
      alert(`Invalid input on Day ${day}: "${val}"`);
      return { error: true };
    }
  }
  return { gross, paidDays, undertimeCount };
}

function generateCalendarGrid(dayList) {
  const labelMap = {
    "P": "Present", "X": "Present",
    "H": "Half-Day", "UT": "Undertime", "U": "Undertime",
    "OFF": "Off", "A": "Absent", "": "-"
  };

  let html = `
    <div class="calendar-label">
      <div>Monday</div><div>Tuesday</div><div>Wednesday</div>
      <div>Thursday</div><div>Friday</div>
    </div>
    <div class="calendar">
  `;
  for (const day of dayList) {
    let val = document.getElementById(`day${day}`).value.trim().toUpperCase();
    const displayText = labelMap[val] || "-";

    html += `
      <div class="calendar-day">
        <span>${monthNames[month]} ${day}</span>
        ${displayText}
      </div>
    `;
  }

  html += `</div>`;
  return html;
}

function displayPayslipHistory() {
  const historyDiv = document.getElementById("history");
  const currentUser = localStorage.getItem("currentUser");

  if (!currentUser) {
    historyDiv.innerHTML = "<p>Please log in to see payslip history.</p>";
    return;
  }

  let history = JSON.parse(localStorage.getItem(`payslipHistory_${currentUser}`)) || [];

  if (history.length === 0) {
    historyDiv.innerHTML = "<p>No payslip history found for this user.</p>";
    return;
  }

  historyDiv.innerHTML = history.map((entry, index) => `
    <div class="history-item">
      <strong>${index + 1}. ${entry.name}</strong><br>
      Month: ${entry.month}<br><br>
      ${entry.result}
    </div>
  `).join("");
}
function downloadPayslipWord() {
  const outputDiv = document.getElementById("output");
  if (!outputDiv.innerHTML.trim()) {
    alert("Please generate a payslip first.");
    return;
  }

  const name = document.getElementById("empName").value || "Payslip";
  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Payslip</title></head>
      <body>${outputDiv.innerHTML}</body>
    </html>
  `;

  const blob = new Blob([htmlContent], {
    type: "application/msword;charset=utf-8"
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${name}-Payslip.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function clearPayslipHistory() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  if (confirm("Are you sure you want to delete all payslip history for this user?")) {
    localStorage.removeItem(`payslipHistory_${currentUser}`);
    displayPayslipHistory();
  }
}
//SAVE PAYSLIP//
function savePayslip(cutoff, gross, deductions, net) {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  let allPayslips = JSON.parse(localStorage.getItem("payslipHistory") || "{}");
  if (!allPayslips[currentUser]) {
    allPayslips[currentUser] = [];
  }

  allPayslips[currentUser].push({
    date: new Date().toLocaleDateString(),
    cutoff,
    gross,
    deductions,
    net
  });

  localStorage.setItem("payslipHistory", JSON.stringify(allPayslips));
}
  // Example when payslip is created//
savePayslip("Aug 1-15", 5000, 500, 4500);

//GENERATEPAYSLIP//

function generatePayslip() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    alert("You must log in first!");
    return;
  }

  const name = document.getElementById("empName").value.trim();
  const cashAdvance = parseFloat(document.getElementById("cashAdvance").value) || 0;
  const cashAdvSplit = cashAdvance / 2;

  if (!name) {
    alert("Please enter employee name.");
    return;
  }

  const result1 = calculateGross(weekdays1);
  const result2 = calculateGross(weekdays2);
  if (result1.error || result2.error) return;

  const pagibig = 100, philhealth = 250, sss = 150;

  const undertimePenalty1 = result1.undertimeCount * 50;
  const undertimePenalty2 = result2.undertimeCount * 50;

  const deductions1 = pagibig + philhealth + sss + cashAdvSplit + undertimePenalty1;
  const deductions2 = cashAdvSplit + undertimePenalty2;

  const net1 = result1.gross - deductions1;
  const net2 = result2.gross - deductions2;
  const totalNet = net1 + net2;

  const calendar1 = generateCalendarGrid(weekdays1);
  const calendar2 = generateCalendarGrid(weekdays2);

  const output = `
    <strong>Payslip for ${name}</strong><br><br>
    Month: ${monthNames[month]} ${year}<br><br>

    <p>1st Cutoff (1st–15th)</p>
    Days Paid: ${result1.paidDays}<br>
    Gross Pay: ₱${result1.gross.toFixed(2)}<br>
    Deductions:<br>
    ▸ Pag-IBIG: ₱${pagibig}<br>
    ▸ PhilHealth: ₱${philhealth}<br>
    ▸ SSS: ₱${sss}<br>
    ▸ Cash Advance (½): ₱${cashAdvSplit.toFixed(2)}<br>
    ▸ Undertime Penalty: ₱${undertimePenalty1.toFixed(2)}<br>
    <strong>Net Pay (1st Cutoff): ₱${net1.toFixed(2)}</strong><br><br>
    ${calendar1}<br><br>

    <p>2nd Cutoff (16th–End)</p>
    Days Paid: ${result2.paidDays}<br>
    Gross Pay: ₱${result2.gross.toFixed(2)}<br>
    Deductions:<br>
    ▸ Cash Advance (½): ₱${cashAdvSplit.toFixed(2)}<br>
    ▸ Undertime Penalty: ₱${undertimePenalty2.toFixed(2)}<br>
    <strong>Net Pay (2nd Cutoff): ₱${net2.toFixed(2)}</strong><br><br>
    ${calendar2}<br><br>

    <strong>🧾 Total Net Pay for Month: ₱${totalNet.toFixed(2)}</strong>
  `;

  document.getElementById("output").innerHTML = output;
  document.getElementById("output").style.display = "block";

  const payslipData = {
    name,
    month: `${monthNames[month]} ${year}`,
    result: output
  };

  let history = JSON.parse(localStorage.getItem(`payslipHistory_${currentUser}`)) || [];
  history.push(payslipData);
  localStorage.setItem(`payslipHistory_${currentUser}`, JSON.stringify(history));

  displayPayslipHistory();


}

//CALCULATE UNDERTIME//

function calculateUndertime(timeIn, timeOut, requiredHours = 8) {
  const start = new Date(`1970-01-01T${timeIn}:00`);
  const end = new Date(`1970-01-01T${timeOut}:00`);
  const workedMs = end - start;
  const workedHours = workedMs / (1000 * 60 * 60);

  const undertime = Math.max(0, requiredHours - workedHours);

  return {
    undertimeHours: Math.floor(undertime),
    undertimeMinutes: Math.round((undertime % 1) * 60)
  };
}

// LOGOUT SECTION//

function logout() {
  localStorage.removeItem("currentUser"); // only removes who is logged in
  document.getElementById("payrollApp").style.display = "none";
  document.getElementById("loginSection").style.display = "block";
}


// AUTOSAVEINPUTS//

function setupAutoSaveInputs() {
  const inputs = document.querySelectorAll("input[type='text'], input[type='number']");
  
  inputs.forEach(input => {
    input.addEventListener("input", () => {
      localStorage.setItem(`input_${input.id}`, input.value);
    });

    // LOAD SAVE VALUE //
    const saved = localStorage.getItem(`input_${input.id}`);
    if (saved !== null) {
      input.value = saved;
    }
  });
}

payslipOutput += `<p>Undertime Deduction: ₱${undertimeDeduction.toFixed(2)}</p>`;
window.onload = function () {
  const currentUser = localStorage.getItem("currentUser");

  if (currentUser) {
    // SKIP LOGIN, GO TO PAYROLL//
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("payrollApp").style.display = "block";
    document.getElementById("empName").value = localStorage.getItem(`${currentUser}_empName`) || "";

    displayPayslipHistory();
    saveAttendanceInputs();
  } else {
    // NO ONE LOGIN, SHOW LOGIN SCREEN//
    document.getElementById("loginSection").style.display = "block";
  }

  setupAutoSaveInputs();
};


//SAVE ATTENDANCE INPUTS//
function saveAttendanceInputs() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  const attendanceInputs = document.querySelectorAll(".attendance-input");

  attendanceInputs.forEach(input => {
    
    // LOAD SAVE VALUE FOR THIS USER + DAY //
    const savedValue = localStorage.getItem(`${currentUser}_attendance_${input.id}`);
    if (savedValue !== null) {
      input.value = savedValue;
    }

    // SAVE WHENEVER THE VALUE CHANGES //
    input.addEventListener("input", () => {
      localStorage.setItem(`${currentUser}_attendance_${input.id}`, input.value);
    });
  });
}

// SAVE EMPLOYEE NAME //
function saveEmployeeName() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  const empName = document.getElementById("empName").value;
  localStorage.setItem(`${currentUser}_empName`, empName);
}

document.getElementById("empName").addEventListener("input", saveEmployeeName);


// After the for loop that creates cutoff1 and cutoff2 inputs //
setupAutoSaveInputs();

savePayslip(cutoffValue, grossValue, deductionsValue, netValue);
