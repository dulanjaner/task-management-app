<?php
include "auth.php";

$stmt = mysqli_prepare($conn, "UPDATE users SET token = NULL WHERE id = ?");
mysqli_stmt_bind_param($stmt, "i", $user['id']);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "status" => "success",
        "message" => "Logged out successfully"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Logout failed"
    ]);
}
?>
