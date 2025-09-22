<?php
require_once "connect.php";

// সর্বশেষ plan_days নাও
$sql = "SELECT days FROM load_plan ORDER BY id DESC LIMIT 1";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    echo json_encode([
        "status" => "success",
        "plan_days" => $row['days']
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "No plan found"
    ]);
}
