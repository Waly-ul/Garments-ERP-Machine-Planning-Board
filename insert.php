<?php 
    require_once 'connect.php';

    if($_SERVER["REQUEST_METHOD"] === "POST"){
        $machine_name = $_POST['machine_name'];
        $machine_weight = $_POST['machine_weight'];

        $sql = "Insert into machines (machine_name, machine_weight) values (?,?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("si", $machine_name, $machine_weight);

        if ($stmt->execute()) {
            // header("Location: index.php");
            echo "success";
        } else {
            echo "error: " . $stmt->error;
        }
    }
?>