<?php
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$username = trim($data['username'] ?? '');
$password = trim($data['password'] ?? '');

if ($username === '' || $password === '') {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Username and password are required"
    ]);
    exit;
}

$stmt = mysqli_prepare($conn, "SELECT * FROM users WHERE username = ?");
mysqli_stmt_bind_param($stmt, "s", $username);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if ($user && password_verify($password, $user['password'])) {
    $token = bin2hex(random_bytes(16));

    $updateStmt = mysqli_prepare($conn, "UPDATE users SET token = ? WHERE id = ?");
    mysqli_stmt_bind_param($updateStmt, "si", $token, $user['id']);
    mysqli_stmt_execute($updateStmt);

    echo json_encode([
        "status" => "success",
        "message" => "Login successful",
        "token" => $token
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid username or password"
    ]);
}
?>
