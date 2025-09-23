<?php
require_once 'connect.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $job_id = isset($_POST['job_id']) ? intval($_POST['job_id']) : null;
    $machine_id = isset($_POST['machine_id']) ? intval($_POST['machine_id']) : null;
    $start_time = isset($_POST['start_time']) ? $_POST['start_time'] : null; // expected 'YYYY-MM-DD HH:MM:SS'

    if (!$job_id || !$start_time) {
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'Missing parameters']);
        exit;
    }

    // get duration for job
    $sql = "SELECT duration FROM jobs WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $job_id);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res->num_rows === 0) {
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'Job not found']);
        exit;
    }
    $row = $res->fetch_assoc();
    $duration = intval($row['duration']);

    // compute end_time in PHP
    $dt = new DateTime($start_time);
    $dt->modify("+{$duration} hours");
    $end_time = $dt->format('Y-m-d H:i:s');

    // update job
    $sql2 = "UPDATE jobs SET machine_id = ?, start_time = ?, end_time = ? WHERE id = ?";
    $stmt2 = $conn->prepare($sql2);
    $stmt2->bind_param("issi", $machine_id, $start_time, $end_time, $job_id);

    if ($stmt2->execute()) {
        header('Content-Type: application/json');
        echo json_encode(['status' => 'success']);
    } else {
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => $stmt2->error]);
    }
    exit;
}
?>
