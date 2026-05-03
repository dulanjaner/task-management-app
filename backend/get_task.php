<?php
include "auth.php";

$stmt = mysqli_prepare(
    $conn,
    "SELECT id, task, priority, status, due_date, created_at 
     FROM tasks 
     WHERE user_id = ? 
     ORDER BY 
        CASE priority 
            WHEN 'High' THEN 1 
            WHEN 'Medium' THEN 2 
            ELSE 3 
        END,
        id DESC"
);

mysqli_stmt_bind_param($stmt, "i", $user['id']);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$tasks = [];

while ($row = mysqli_fetch_assoc($result)) {
    $tasks[] = $row;
}

echo json_encode($tasks);
?>
