<?php
$year = $_GET['year'] ?? '';

$connection = new mysqli("localhost", "root", "", "shorthand_practice");

if ($connection->connect_error) {
    die("Connection failed: " . $connection->connect_error);
}

$query = "SELECT DISTINCT month FROM passages WHERE year = ? ORDER BY month";
$stmt = $connection->prepare($query);
$stmt->bind_param("s", $year);
$stmt->execute();
$result = $stmt->get_result();

$months = [];
while ($row = $result->fetch_assoc()) {
    $months[] = $row['month'];
}

echo json_encode($months);

$stmt->close();
$connection->close();
?>
