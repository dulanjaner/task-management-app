<?php
include "auth.php";

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data['id'] ?? 0);
$status = trim($data['status'] ?? 'Pending');

$allowedStatuses = ['Pending', 'Completed'];

if ($id <= 0 || !in_array($status, $allowedStatuses)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Valid task ID and status are required"
    ]);
    exit;
}

$stmt = mysqli_prepare(
    $conn,
    "UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?"
);

mysqli_stmt_bind_param($stmt, "sii", $status, $id, $user['id']);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "status" => "success",
        "message" => "Task status updated"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Status update failed"
    ]);
}
?>
