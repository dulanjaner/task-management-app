<?php
include "auth.php";

$data = json_decode(file_get_contents("php://input"), true);

$task = trim($data['task'] ?? '');
$priority = trim($data['priority'] ?? 'Medium');
$dueDate = $data['due_date'] ?? null;

$allowedPriorities = ['Low', 'Medium', 'High'];

if ($task === '') {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Task title is required"
    ]);
    exit;
}

if (!in_array($priority, $allowedPriorities)) {
    $priority = 'Medium';
}

$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO tasks (user_id, task, priority, status, due_date) VALUES (?, ?, ?, 'Pending', ?)"
);

mysqli_stmt_bind_param($stmt, "isss", $user['id'], $task, $priority, $dueDate);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "status" => "success",
        "message" => "Task added successfully",
        "task_id" => mysqli_insert_id($conn)
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Task add failed: " . mysqli_error($conn)
    ]);
}
?>
