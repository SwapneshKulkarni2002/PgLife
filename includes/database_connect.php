<?php
$conn = mysqli_connect("sql102.infinityfree.com", "if0_38014707", "IKScJzBTm6P4", "if0_38014707_pglife");

if (mysqli_connect_errno()) {
    // Throw error message based on ajax or not
    echo "Failed to connect to MySQL! Please contact the admin.";
    return;
}
