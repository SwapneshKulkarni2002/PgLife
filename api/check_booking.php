<?php
session_start();

header("Access-Control-Allow-Origin: *");
header('Content-Type: application/json');

require "../includes/database_connect.php";

if (!isset($_SESSION['user_id'])) {
    echo json_encode(array("is_booked" => false)); 
    exit;
}

$user_id = $_SESSION['user_id'];
$property_id = isset($_GET["property_id"]) ? intval($_GET["property_id"]) : 0; 

$sql = "SELECT * FROM purchased_users_properties WHERE user_id = ? AND property_id = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "ii", $user_id, $property_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$is_booked = mysqli_num_rows($result) > 0;

echo json_encode(array("is_booked" => $is_booked));

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>