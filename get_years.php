<?php
$connection = new mysqli("localhost", "root", "", "shorthand_practice");

if ($connection->connect_error) {
    die("Connection failed: " . $connection->connect_error);
}

$query = "SELECT DISTINCT year FROM passages ORDER BY year DESC";
$result = $connection->query($query);

$years = [];
while ($row = $result->fetch_assoc()) {
    $years[] = $row['year'];
}

echo json_encode($years);

$connection->close();
?>
