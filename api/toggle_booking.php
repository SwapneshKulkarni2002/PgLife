<?php
session_start();

header("Access-Control-Allow-Origin: *");
header('Content-Type: application/json');

require "../includes/database_connect.php";

if (!isset($_SESSION['user_id'])) {
    echo json_encode(array("success" => false, "is_logged_in" => false));
    exit; 
}

$user_id = $_SESSION['user_id'];
$property_id = isset($_POST["property_id"]) ? intval($_POST["property_id"]) : 0; 
$action = isset($_POST['action']) ? $_POST['action'] : ''; 

if (empty($action) || ($action !== 'book' && $action !== 'cancel')) {
    echo json_encode(array("success" => false, "message" => "Invalid action"));
    exit;
}

try {
    // Check booking status before processing the action
    $check_sql = "SELECT * FROM purchased_users_properties WHERE user_id = ? AND property_id = ?";
    $check_stmt = mysqli_prepare($conn, $check_sql);
    mysqli_stmt_bind_param($check_stmt, "ii", $user_id, $property_id);
    mysqli_stmt_execute($check_stmt);
    $check_result = mysqli_stmt_get_result($check_stmt);
    $is_booked = mysqli_num_rows($check_result) > 0;

    if ($action === 'book') {
        if (!$is_booked) {
            $sql = "INSERT INTO purchased_users_properties (user_id, property_id) VALUES (?, ?)";
            $stmt = mysqli_prepare($conn, $sql);
            mysqli_stmt_bind_param($stmt, "ii", $user_id, $property_id);
        } else {
            echo json_encode(array("success" => false)); // Property already booked
            exit;
        }

    } else { // $action === 'cancel'
        if ($is_booked) {
            $sql = "DELETE FROM purchased_users_properties WHERE user_id = ? AND property_id = ?";
            $stmt = mysqli_prepare($conn, $sql);
            mysqli_stmt_bind_param($stmt, "ii", $user_id, $property_id);
        } else {
            echo json_encode(array("success" => false)); // Property not booked
            exit;
        }
    }

    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(array("success" => true));
    } else {
        echo json_encode(array("success" => false, "message" => mysqli_stmt_error($stmt)));
    }

    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    echo json_encode(array("success" => false, "message" => "An error occurred."));
}

mysqli_close($conn);
?>