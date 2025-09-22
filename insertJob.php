<?php
require_once 'connect.php';

if($_SERVER["REQUEST_METHOD"] === "POST"){
    $job_name = $_POST['job_name'];
    $duration = $_POST['duration'];

    $sql = "INSERT INTO jobs (job_name, duration) VALUES (?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("si", $job_name, $duration);

    if($stmt->execute()){
        $job_id = $stmt->insert_id; // নতুন job এর id
        header("Content-Type: application/json");
        echo json_encode([
            "status" => "success",
            "job" => [
                "id" => $job_id,
                "job_name" => $job_name,
                "duration" => $duration
            ]
        ]);
    } else {
        header("Content-Type: application/json");
        echo json_encode([
            "status" => "error",
            "message" => $stmt->error
        ]);
    }
}
