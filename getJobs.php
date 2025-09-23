<?php
require_once 'connect.php';

$sql = "SELECT id, job_name, duration, machine_id, start_time, end_time FROM jobs ORDER BY id ASC";
$result = $conn->query($sql);

$jobs = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $jobs[] = $row;
    }
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'success',
        'jobs' => $jobs
    ]);
} else {
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => $conn->error
    ]);
}
?>
