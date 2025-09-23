<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dyeing Machine Planing</title>

    <!-- Custom style -->
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h2>Machine Planning Board</h2>
    <button onclick="zoomIn()">Zoom In +</button>
    <button onclick="zoomOut()">Zoom Out -</button>
    <button onclick="resetZoom()">Reset - 100%</button>
    <!-- <br><br> -->

    <button id="add_machine">Add Machine</button>
    <div id="modal">
        <div style="background:#fff; padding:20px; border-radius:5px;">
            <form id="modalForm">
                <label>Machine Name:</label><br>
                <input type="text" name="machine_name" required><br><br>

                <label>Weight:</label><br>
                <input type="number" name="machine_weight" required><br><br>

                <button type="submit">Submit</button>
                <button type="button" id="closeModal">Close</button>
            </form>
        </div>
    </div>

    <button id="create_job">Create Job</button>
    <div id="job_modal" style="display:none;">
        <div style="background:#fff; padding:20px; border-radius:5px;">
            <form id="jobForm">
                <label>Job Name:</label><br>
                <input type="text" name="job_name" required><br><br>
                <label>Duration (hours):</label><br>
                <input type="number" name="duration" min="1" required><br><br>
                <button type="submit">Submit</button>
                <button type="button" id="closeJobModal">Close</button>
            </form>
        </div>
    </div>

    <button id="load_plan">Load plan</button>
    <div id="plan_modal" style="display:none;">
        <div style="background:#fff; padding:20px; border-radius:5px;">
            <form id="planForm">
                <label>Days to show:</label><br>
                <input type="number" name="plan_days" min="1" required><br><br>
                <button type="submit">Submit</button>
                <button type="button" id="closePlanModal">Close</button>
            </form>
        </div>
    </div>
    <br><br>

    <!-- Job Pool (unscheduled jobs) -->
    <div id="job_pool_wrapper">
        <h3>Job Pool (unscheduled)</h3>
        <div id="job_pool"></div>
    </div>

    <br>

    <div class="table-container" id="table_container">
        <table id="planning_table">
            <thead id="table_header">
                
            </thead>

            <tbody id="data_table">
                
            </tbody>
        </table>
    </div>

    <!-- Custom JS -->
    <script src="script.js"></script>
</body>
</html>
