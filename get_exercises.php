<?php
$year = $_GET['year'] ?? '';
$month = $_GET['month'] ?? '';

$connection = new mysqli("localhost", "root", "", "shorthand_practice");

if ($connection->connect_error) {
    die("Connection failed: " . $connection->connect_error);
}

$query = "SELECT exercise_no FROM passages WHERE year = ? AND month = ? ORDER BY exercise_no";
$stmt = $connection->prepare($query);
$stmt->bind_param("ss", $year, $month);
$stmt->execute();
$result = $stmt->get_result();

$exercises = [];
while ($row = $result->fetch_assoc()) {
    $exercises[] = $row['exercise_no'];
}

echo json_encode($exercises);

$stmt->close();
$connection->close();
?>
