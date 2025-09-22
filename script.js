let zoomLevel = 1;

// ================= Zoom Functions =================
function zoomIn() {
  zoomLevel += 0.1;
  document.body.style.transform = `scale(${zoomLevel})`;
  document.body.style.transformOrigin = "0 0";
}

function zoomOut() {
  zoomLevel -= 0.1;
  if (zoomLevel < 0.5) zoomLevel = 0.5;
  document.body.style.transform = `scale(${zoomLevel})`;
  document.body.style.transformOrigin = "0 0";
}

function resetZoom() {
  zoomLevel = 1;
  document.body.style.transform = "scale(1)";
}

// ================= Dynamic Table Header =================
function addColumnToTable(plan_days) {
    const tableHeader = document.getElementById('table_header');
    tableHeader.innerHTML = ""; // Clear old header

    let row1 = document.createElement('tr'); 
    let row2 = document.createElement('tr'); 
    row2.setAttribute('id','sub_header')

    row1.innerHTML = `
        <th style="width: 100px;" rowspan="2">MC</th>
        <th style="width: 100px;" rowspan="2">KG</th>
    `;

    let row2Cells = ""; 

    for (let i = 1; i <= plan_days; i++) {
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + (i - 1));
        const formattedDate = futureDate.toISOString().slice(0,10);

        row1.innerHTML += `<th id="date${i}" colspan="24">${formattedDate}</th>`;

        for (let h = 0; h < 24; h++) {
            // প্রতিটি hour cell এর জন্য unique id
            row2Cells += `<th id="cell-${i}-${h}">${h}</th>`;
        }
    }

    row2.innerHTML = row2Cells;

    tableHeader.appendChild(row1);
    tableHeader.appendChild(row2);
}


// ================= Add Machine Row =================
function addRowToTable(machine, plan_days) {
    const tbody = document.getElementById("data_table");
    const row = document.createElement("tr");

    let dynamicCells = "";
    for (let day = 1; day <= plan_days; day++) {
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + (day - 1));
        const formattedDate = futureDate.toISOString().slice(0,10);

        for (let hour = 0; hour <= 23; hour++) {
            const cellId = `cell_${machine.id}_${formattedDate}_${hour}`;
            dynamicCells += `<td id="${cellId}"></td>`;
        }
    }

    row.innerHTML = `
        <td>${machine.machine_name}</td>
        <td>${machine.machine_weight}</td>
        ${dynamicCells}
    `;
    tbody.appendChild(row);
}


// ================= Load Machines =================
function loadMachines(plan_days) {
    fetch('getData.php')
        .then(res => res.json())
        .then(data => {
            if (data.status === "Success") {
                const tbody = document.getElementById("data_table");
                tbody.innerHTML = ""; // clear before loading
                data.data.forEach(machine => addRowToTable(machine, plan_days));
            } else {
                console.error(data.message);
            }
        });
}

// ================= Load Plan =================
function loadPlanFromDB() {
    return fetch("getPlan.php")
        .then(res => res.json())
        .then(data => {
            if (data.status === "success" && data.plan_days) {
                return parseInt(data.plan_days, 10);
            } else {
                return null;
            }
        })
        .catch(err => {
            console.error("Error fetching plan:", err);
            return null;
        });
}

// ================= DOMContentLoaded =================
document.addEventListener("DOMContentLoaded", async () => {
    const plan_days = await loadPlanFromDB();
    if (plan_days) {
        window.currentPlanDays = plan_days;
        addColumnToTable(plan_days);
        loadMachines(plan_days);
    }

    // Machine Form Submit
    const machineForm = document.getElementById("modalForm");
    machineForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const formData = new FormData(machineForm);

        fetch("insert.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.text())
        .then(data => {
            if (data.trim() === "success") {
                alert("Machine added successfully!");
                machineForm.reset();
                document.getElementById("modal").style.display = "none";

                const machine_name = formData.get("machine_name");
                const machine_weight = formData.get("machine_weight");
                addRowToTable({machine_name, machine_weight}, window.currentPlanDays);
            } else {
                alert("Error: " + data);
            }
        })
        .catch(err => console.error(err));
    });

    // Plan Form Submit
    const planForm = document.getElementById("planForm");
    planForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const formData = new FormData(planForm);

        fetch("insertPlan.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.text())
        .then(async (data) => {
            if (data.trim() === "success") {
                alert("Load Plan Successfully!");
                planForm.reset();
                document.getElementById("plan_modal").style.display = "none";

                const plan_days = await loadPlanFromDB();
                if (plan_days) {
                    window.currentPlanDays = plan_days;
                    addColumnToTable(plan_days);
                    loadMachines(plan_days);
                }
            } else {
                alert("Error: " + data);
            }
        })
        .catch(err => console.error(err));
    });

    // Job Form Submit
    const jobForm = document.getElementById("jobForm");
    jobForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const formData = new FormData(jobForm);

        fetch("insertJob.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.text())
        .then(data => {
            if (data.trim() === "success") {
                alert("Job added successfully!");
                jobForm.reset();
                jobModal.style.display = "none";
                // TODO: addJobCard(job)
            } else {
                alert("Error: " + data);
            }
        });
    });
});

// ================= Modals (Machine + Job + plan) =================
const modal = document.getElementById('modal');
const openBtn = document.getElementById('add_machine');
const closeBtn = document.getElementById('closeModal');

openBtn.addEventListener('click', () => modal.style.display = 'flex');
closeBtn.addEventListener('click', () => modal.style.display = 'none');

const jobModal = document.getElementById('job_modal');
const openJobBtn = document.getElementById('create_job');
const closeJobBtn = document.getElementById('closeJobModal');

openJobBtn.addEventListener('click', () => jobModal.style.display = 'flex');
closeJobBtn.addEventListener('click', () => jobModal.style.display = 'none');

const planModal = document.getElementById('plan_modal');
const openPlanBtn = document.getElementById('load_plan');
const closePlanBtn = document.getElementById('closePlanModal');

openPlanBtn.addEventListener('click', () => planModal.style.display = 'flex');
closePlanBtn.addEventListener('click', () => planModal.style.display = 'none');
