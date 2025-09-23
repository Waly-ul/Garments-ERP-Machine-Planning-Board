// ================= Zoom Functions =================
let zoomLevel = 1;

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

// ================= Utilities =================
function pad(n){ return n < 10 ? '0' + n : n; }

// Local ISO date string (YYYY-MM-DD) without timezone issues
function formatDateISO(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function formatDateTimeForSQL(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
           ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
}

// Globals: machines, jobs, planDays
window.machines = [];
window.jobs = [];
window.currentPlanDays = 0;

// ================= Dynamic Table Header =================
function addColumnToTable(plan_days) {
    const tableHeader = document.getElementById('table_header');
    tableHeader.innerHTML = "";

    let row1 = document.createElement('tr'); 
    let row2 = document.createElement('tr'); 
    row2.setAttribute('id','sub_header');

    row1.innerHTML = `
        <th style="width: 100px;" rowspan="2">MC</th>
        <th style="width: 100px;" rowspan="2">KG</th>
    `;

    let row2Cells = ""; 

    for (let i = 1; i <= plan_days; i++) {
        const today = new Date();
        today.setHours(0,0,0,0);
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + (i - 1));

        const formattedDate = formatDateISO(futureDate);
        row1.innerHTML += `<th id="date${i}" colspan="24">${formattedDate}</th>`;

        for (let h = 0; h < 24; h++) {
            row2Cells += `<th class="hour-cell">${h}</th>`;
        }
    }

    row2.innerHTML = row2Cells;
    tableHeader.appendChild(row1);
    tableHeader.appendChild(row2);
}

// ================= Build Empty Machine Rows =================
function buildEmptyMachineRows(plan_days) {
    const tbody = document.getElementById("data_table");
    tbody.innerHTML = "";

    window.machines.forEach(machine => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-machine-id', machine.id);

        let inner = `<td>${machine.machine_name}</td><td>${machine.machine_weight}</td>`;

        for (let day = 1; day <= plan_days; day++) {
            const today = new Date();
            today.setHours(0,0,0,0);
            const futureDate = new Date(today);
            futureDate.setDate(today.getDate() + (day - 1));

            const formattedDate = formatDateISO(futureDate);

            for (let hour = 0; hour < 24; hour++) {
                inner += `<td class="hour-cell" data-machine-id="${machine.id}" data-date="${formattedDate}" data-hour="${hour}"></td>`;
            }
        }

        tr.innerHTML = inner;
        tbody.appendChild(tr);
    });
}

// ================= Render Scheduled Jobs =================
function renderSchedules(plan_days) {
    const tbody = document.getElementById("data_table");
    tbody.innerHTML = "";

    const jobsByMachine = {};
    window.jobs.forEach(job => {
        if (job.machine_id) {
            if (!jobsByMachine[job.machine_id]) jobsByMachine[job.machine_id] = [];
            if (job.start_time) {
                jobsByMachine[job.machine_id].push({
                    ...job,
                    start: new Date(job.start_time.replace(' ', 'T')),
                    duration: parseInt(job.duration, 10)
                });
            }
        }
    });

    window.machines.forEach(machine => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-machine-id', machine.id);

        let inner = `<td>${machine.machine_name}</td><td>${machine.machine_weight}</td>`;

        for (let day = 1; day <= plan_days; day++) {
            const today = new Date();
            today.setHours(0,0,0,0);
            const futureDate = new Date(today);
            futureDate.setDate(today.getDate() + (day - 1));

            const formattedDate = formatDateISO(futureDate);

            for (let hour = 0; hour < 24; ) {
                const cellDate = new Date(futureDate);
                cellDate.setHours(hour, 0, 0, 0);

                const machineJobs = jobsByMachine[machine.id] || [];
                const jobStarting = machineJobs.find(j =>
                    j.start.getFullYear() === cellDate.getFullYear() &&
                    j.start.getMonth() === cellDate.getMonth() &&
                    j.start.getDate() === cellDate.getDate() &&
                    j.start.getHours() === cellDate.getHours()
                );

                if (jobStarting) {
                    let colspan = jobStarting.duration;
                    const remainingHours = ((plan_days - (day-1)) * 24) - hour;
                    if (colspan > remainingHours) colspan = remainingHours;

                    inner += `<td class="hour-cell scheduled-td" data-machine-id="${machine.id}" data-start="${formatDateTimeForSQL(jobStarting.start)}" colspan="${colspan}">
                                <div class="scheduled-job" data-job-id="${jobStarting.id}" draggable="true" style="width:${jobStarting.duration * 20}px;">
                                    ${jobStarting.job_name} (${jobStarting.duration}h)
                                </div>
                              </td>`;
                    hour += colspan;
                } else {
                    inner += `<td class="hour-cell" data-machine-id="${machine.id}" data-date="${formattedDate}" data-hour="${hour}"></td>`;
                    hour += 1;
                }
            }
        }

        tr.innerHTML = inner;
        tbody.appendChild(tr);
    });

    document.querySelectorAll('.scheduled-job').forEach(el => {
        el.addEventListener('dragstart', scheduledJobDragStart);
    });

    attachDropHandlers();
}

// ================= Job Pool =================
function renderJobPool() {
    const pool = document.getElementById('job_pool');
    pool.innerHTML = '';
    const unscheduled = window.jobs.filter(j => !j.machine_id || j.machine_id === null || j.machine_id === "0");

    unscheduled.forEach(job => {
        const div = document.createElement('div');
        div.className = 'job-block';
        div.setAttribute('draggable', 'true');
        div.setAttribute('data-job-id', job.id);
        div.style.width = (parseInt(job.duration,10) * 20) + 'px';
        div.innerText = `${job.job_name} (${job.duration}h)`;
        div.addEventListener('dragstart', jobDragStart);
        pool.appendChild(div);
    });
}

// ================= Drag & Drop =================
function jobDragStart(e) {
    const jobId = this.getAttribute('data-job-id');
    e.dataTransfer.setData('text/plain', jobId);
    e.dataTransfer.effectAllowed = 'move';
}

function scheduledJobDragStart(e) {
    const jobId = this.getAttribute('data-job-id');
    e.dataTransfer.setData('text/plain', jobId);
    e.dataTransfer.effectAllowed = 'move';
}

function attachDropHandlers() {
    document.querySelectorAll('.hour-cell').forEach(cell => {
        cell.addEventListener('dragover', e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });

        cell.addEventListener('drop', async function(e){
            e.preventDefault();
            const jobId = e.dataTransfer.getData('text/plain');
            if (!jobId) return;

            let machineId = this.getAttribute('data-machine-id');
            let date = this.getAttribute('data-date');
            let hour = this.getAttribute('data-hour');

            if (!date || !hour) {
                const parentTd = this.closest('td');
                if (parentTd && parentTd.classList.contains('scheduled-td')) {
                    const startStr = parentTd.getAttribute('data-start');
                    const dt = new Date(startStr.replace(' ', 'T'));
                    date = formatDateISO(dt);
                    hour = dt.getHours();
                    machineId = parentTd.getAttribute('data-machine-id');
                } else {
                    alert('Invalid drop target');
                    return;
                }
            }

            const startDate = new Date(date);
            startDate.setHours(parseInt(hour,10), 0, 0, 0);
            await handleJobDrop(parseInt(jobId,10), parseInt(machineId,10), startDate);
        });
    });
}

// ================= Handle job drop =================
async function handleJobDrop(jobId, machineId, startDate) {
    const job = window.jobs.find(j => parseInt(j.id,10) === parseInt(jobId,10));
    if (!job) { alert('Job not found'); return; }

    const machineJobs = window.jobs
        .filter(j => j.machine_id && parseInt(j.machine_id,10) === parseInt(machineId,10))
        .map(j => ({ ...j, start: j.start_time ? new Date(j.start_time.replace(' ', 'T')) : null, duration: parseInt(j.duration,10) }))
        .filter(j => j.start !== null)
        .sort((a,b) => a.start - b.start);

    const newJob = { id: job.id, job_name: job.job_name, duration: parseInt(job.duration,10), start: new Date(startDate) };
    machineJobs.push(newJob);
    machineJobs.sort((a,b) => a.start - b.start);

    for (let i = 0; i < machineJobs.length-1; i++) {
        const cur = machineJobs[i];
        const next = machineJobs[i+1];
        const curEnd = new Date(cur.start.getTime() + cur.duration * 60 * 60 * 1000);
        if (next.start < curEnd) {
            next.start = new Date(curEnd);
        }
    }

    const updates = [];
    const originalJobs = window.jobs.reduce((m, j) => { m[j.id] = j; return m; }, {});

    for (let j of machineJobs) {
        const orig = originalJobs[j.id];
        const origStartStr = orig.start_time ? (new Date(orig.start_time)).toISOString() : null;
        const newStartStr = formatDateTimeForSQL(j.start);

        const needUpdate = (parseInt(j.id,10) === parseInt(job.id,10))
            || (orig.start_time && origStartStr !== j.start.toISOString())
            || (!orig.start_time && newStartStr);

        if (needUpdate) {
            updates.push({
                id: j.id,
                machine_id: machineId,
                start_time: newStartStr
            });
        }
    }

    for (let u of updates) {
        const form = new FormData();
        form.append('job_id', u.id);
        form.append('machine_id', u.machine_id);
        form.append('start_time', u.start_time);
        const res = await fetch('assignJob.php', { method: 'POST', body: form });
        const data = await res.json();
        if (!data || data.status !== 'success') {
            alert('Server error updating job: ' + (data.message || JSON.stringify(data)));
            return;
        }
    }

    await loadEverythingAndRender();
}

// ================= DB Loaders =================
async function loadMachinesFromDB() {
    const res = await fetch('getData.php');
    const json = await res.json();
    if (json.status === "Success") {
        window.machines = json.data;
    } else {
        window.machines = [];
    }
}

async function loadJobsFromDB() {
    const res = await fetch('getJobs.php');
    const json = await res.json();
    if (json.status === 'success') {
        window.jobs = json.jobs;
    } else {
        window.jobs = [];
    }
}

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

async function loadEverythingAndRender() {
    const plan_days = await loadPlanFromDB();
    if (plan_days) {
        window.currentPlanDays = plan_days;
        await loadMachinesFromDB();
        await loadJobsFromDB();
        addColumnToTable(plan_days);
        renderSchedules(plan_days);
        renderJobPool();
    } else {
        window.currentPlanDays = 0;
        document.getElementById('table_header').innerHTML = '';
        document.getElementById('data_table').innerHTML = '';
    }
}

// ================= Form Submits =================
async function submitMachineForm(e) {
    e.preventDefault();
    const machineForm = document.getElementById("modalForm");
    const formData = new FormData(machineForm);

    try {
        const res = await fetch("insert.php", { method: "POST", body: formData });
        const text = await res.text();
        if (text.trim() === "success") {
            alert("Machine added successfully!");
            machineForm.reset();
            document.getElementById("modal").style.display = "none";
            await loadEverythingAndRender();
        } else {
            alert("Error: " + text);
        }
    } catch(err) {
        console.error(err);
    }
}

async function submitJobForm(e) {
    e.preventDefault();
    const jobForm = document.getElementById("jobForm");
    const formData = new FormData(jobForm);

    try {
        const res = await fetch("insertJob.php", { method: "POST", body: formData });
        const data = await res.json();
        if (data.status === "success") {
            alert("Job added successfully!");
            jobForm.reset();
            document.getElementById("job_modal").style.display = "none";
            window.jobs.push({
                id: data.job.id,
                job_name: data.job.job_name,
                duration: data.job.duration,
                machine_id: null,
                start_time: null,
                end_time: null
            });
            renderJobPool();
        } else {
            alert("Error: " + (data.message || JSON.stringify(data)));
        }
    } catch(err) {
        console.error(err);
    }
}

async function submitPlanForm(e) {
    e.preventDefault();
    const planForm = document.getElementById("planForm");
    const formData = new FormData(planForm);

    try {
        const res = await fetch("insertPlan.php", { method: "POST", body: formData });
        const text = await res.text();
        if (text.trim() === "success") {
            alert("Load Plan Successfully!");
            planForm.reset();
            document.getElementById("plan_modal").style.display = "none";
            await loadEverythingAndRender();
        } else {
            alert("Error: " + text);
        }
    } catch(err) {
        console.error(err);
    }
}


document.addEventListener("DOMContentLoaded", async () => {
    await loadEverythingAndRender();

    document.getElementById("modalForm").addEventListener("submit", submitMachineForm);
    document.getElementById("planForm").addEventListener("submit", submitPlanForm);
    document.getElementById("jobForm").addEventListener("submit", submitJobForm);

    document.getElementById('add_machine').addEventListener('click', () => document.getElementById('modal').style.display = 'flex');
    document.getElementById('closeModal').addEventListener('click', () => document.getElementById('modal').style.display = 'none');

    document.getElementById('create_job').addEventListener('click', () => document.getElementById('job_modal').style.display = 'flex');
    document.getElementById('closeJobModal').addEventListener('click', () => document.getElementById('job_modal').style.display = 'none');

    document.getElementById('load_plan').addEventListener('click', () => document.getElementById('plan_modal').style.display = 'flex');
    document.getElementById('closePlanModal').addEventListener('click', () => document.getElementById('plan_modal').style.display = 'none');
});

document.addEventListener('dragend', function(e){
    // reserved
});
