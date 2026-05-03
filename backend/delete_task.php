<?php
include "auth.php";

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data['id'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Task ID is required"
    ]);
    exit;
}

$stmt = mysqli_prepare(
    $conn,
    "DELETE FROM tasks WHERE id = ? AND user_id = ?"
);

mysqli_stmt_bind_param($stmt, "ii", $id, $user['id']);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "status" => "success",
        "message" => "Task deleted successfully"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Task delete failed"
    ]);
}
?>
