<?php
include "db.php";

$headers = getallheaders();
$token = $headers['Authorization'] ?? '';

if ($token === '') {
    http_response_code(401);
    echo json_encode([
        "status" => "unauthorized",
        "message" => "Missing authorization token"
    ]);
    exit;
}

$stmt = mysqli_prepare($conn, "SELECT * FROM users WHERE token = ?");
mysqli_stmt_bind_param($stmt, "s", $token);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (!$user) {
    http_response_code(401);
    echo json_encode([
        "status" => "unauthorized",
        "message" => "Invalid or expired token"
    ]);
    exit;
}
?>
