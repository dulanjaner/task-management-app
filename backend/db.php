<?php
header("Content-Type: application/json");

$conn = mysqli_connect("localhost", "root", "", "task_app");

if (!$conn) {
    http_response_code(500);
    die(json_encode([
        "status" => "error",
        "message" => "Database connection failed"
    ]));
}
?>
