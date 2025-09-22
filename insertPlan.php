<?php 
    require_once "connect.php";

    if($_SERVER["REQUEST_METHOD"] === "POST"){
        $plan_days = $_POST['plan_days'];

        $sql = "Insert into load_plan (days) values (?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $plan_days);

        if ($stmt->execute()) {
            echo "success";
        } else {
            echo "error: " . $stmt->error;
        }
    }