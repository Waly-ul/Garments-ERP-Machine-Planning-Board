<?php 
    require_once 'connect.php';

    $sql = "Select * from machines";
    $stmt = $conn->prepare($sql);

    if ($stmt->execute()) {
        $result = $stmt->get_result();

        // সব row কে associative array তে convert করা
        $rows = $result->fetch_all(MYSQLI_ASSOC);

        header("Content-Type: application/json");
        echo json_encode([
            "status" => "Success",
            "data"   => $rows
        ]);
    } else {
        header("Content-Type: application/json");
        echo json_encode([
            "status"  => "Error",
            "message" => $stmt->error
        ]);
    }

?>