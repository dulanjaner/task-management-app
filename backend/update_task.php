<?php
include "auth.php";

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data['id'] ?? 0);
$task = trim($data['task'] ?? '');
$priority = trim($data['priority'] ?? 'Medium');
$dueDate = $data['due_date'] ?? null;

$allowedPriorities = ['Low', 'Medium', 'High'];

if ($id <= 0 || $task === '') {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Task ID and task title are required"
    ]);
    exit;
}

if (!in_array($priority, $allowedPriorities)) {
    $priority = 'Medium';
}

$stmt = mysqli_prepare(
    $conn,
    "UPDATE tasks 
     SET task = ?, priority = ?, due_date = ? 
     WHERE id = ? AND user_id = ?"
);

mysqli_stmt_bind_param($stmt, "sssii", $task, $priority, $dueDate, $id, $user['id']);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "status" => "success",
        "message" => "Task updated successfully"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Task update failed"
    ]);
}
?>
