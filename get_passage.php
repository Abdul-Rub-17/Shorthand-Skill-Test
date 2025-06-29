<?php
header('Content-Type: application/json');

// Database credentials
$host = "localhost";
$username = "root";
$password = "";
$database = "shorthand_practice";

// Create DB connection
$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed."]);
    exit;
}

// Get values from query string
$year = $_GET['year'] ?? '';
$month = $_GET['month'] ?? '';
$exercise = $_GET['exercise'] ?? '';

if (!$year || !$month || !$exercise) {
    echo json_encode(["success" => false, "message" => "Missing parameters."]);
    exit;
}

// Prepare SQL (avoid injection)
$stmt = $conn->prepare("SELECT passage_txt FROM passages WHERE year = ? AND month = ? AND exercise_no = ?");
$stmt->bind_param("ssi", $year, $month, $exercise);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->bind_result($passage);
    $stmt->fetch();
    echo json_encode(["success" => true, "passage" => $passage]);
} else {
    echo json_encode(["success" => false, "message" => "Passage not found."]);
}

$stmt->close();
$conn->close();
?>
