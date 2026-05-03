window.addEventListener("load", function () {
    const search = new URLSearchParams(window.location.search);
    const property_id = search.get('property_id');
  
    // Interested Button Logic
    var is_interested_image = document.getElementsByClassName("is-interested-image")[0];
    is_interested_image.addEventListener("click", function (event) {
      var XHR = new XMLHttpRequest();
  
      // On success
      XHR.addEventListener("load", toggle_interested_success);
  
      // On error
      XHR.addEventListener("error", function() {
        console.error('Network Error');
        alert('An error occurred while processing your request.'); 
      });
  
      // Set up request
      XHR.open("GET", "api/toggle_interested.php?property_id=" + property_id);
  
      // Initiate the request
      XHR.send();
  
      document.getElementById("loading").style.display = 'block';
      event.preventDefault();
    });
  
    var toggle_interested_success = function (event) {
      document.getElementById("loading").style.display = 'none';
  
      var response = JSON.parse(event.target.responseText);
      if (response.success) {
        var is_interested_image = document.getElementsByClassName("is-interested-image")[0];
        var interested_user_count = document.getElementsByClassName("interested-user-count")[0];
  
        if (response.is_interested) {
          is_interested_image.classList.add("fas");
          is_interested_image.classList.remove("far");
          interested_user_count.innerHTML = parseFloat(interested_user_count.innerHTML) + 1;
        } else {
          is_interested_image.classList.add("far");
          is_interested_image.classList.remove("fas");
          interested_user_count.innerHTML = parseFloat(interested_user_count.innerHTML) - 1;
        }
      } else if (!response.success && !response.is_logged_in) {
        window.$("#login-modal").modal("show");
      } else { 
        alert('Booking failed: ' + (response.message || 'An unknown error occurred.')); 
      }
    };
  
    // Booking Button Logic
  const bookNowBtn = document.getElementById('bookNowBtn');
  const cancelBookingBtn = document.getElementById('cancelBookingBtn');

  let isBooked = false; // Initially assume property is not booked

  const loadBookingStateFromStorage = () => {
    const storedIsBooked = localStorage.getItem(`booked-${property_id}`);
    if (storedIsBooked !== null) {
      isBooked = JSON.parse(storedIsBooked);
    }
  };

  const saveBookingStateToStorage = () => {
    localStorage.setItem(`booked-${property_id}`, JSON.stringify(isBooked));
  };

  const checkBookingStatus = async () => {
    try {
      const response = await fetch(`/api/check_booking.php?property_id=${property_id}`);
      const data = await response.json();
      return data.is_booked;
    } catch (error) {
      console.error('Error checking booking status:', error);
      return false; // Assume not booked on error
    }
  };

  const updateButtonStates = (isBooked) => {
    bookNowBtn.style.display = isBooked ? 'none' : 'block';
    cancelBookingBtn.style.display = isBooked ? 'block' : 'none';
  };

  loadBookingStateFromStorage(); // Load initial state from storage

  checkBookingStatus()
    .then(isBookedFromApi => {
      isBooked = isBookedFromApi || isBooked; // Combine state from API and storage
      saveBookingStateToStorage(); // Save combined state to storage
      updateButtonStates(isBooked);
    });

  bookNowBtn.addEventListener('click', async () => {
    if (isBooked) {
      return; // Prevent booking if already booked (alert not modified)
    }

    const XHR = new XMLHttpRequest();

    // On success
    XHR.addEventListener("load", toggle_booking_success);

    // On error
    XHR.addEventListener("error", function() {
      console.error('Network Error');
      alert('An error occurred while processing your request.');
    });

    // Set up request
    XHR.open("POST", "api/toggle_booking.php", true);
    XHR.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    XHR.send(`property_id=${property_id}&action=book`);

    // Display loading indicator (optional)
    document.getElementById("loading").style.display = 'block';
  });

  cancelBookingBtn.addEventListener('click', () => {
    if (!isBooked) {
      return; // Prevent cancellation if not booked (alert not modified)
    }

    const XHR = new XMLHttpRequest();

    // On success
    XHR.addEventListener("load", toggle_booking_success);

    // On error
    XHR.addEventListener("error", function() {
      console.error('Network Error');
      alert('An error occurred while processing your request.');
    });

    // Set up request
    XHR.open("POST", "api/toggle_booking.php", true);
    XHR.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    XHR.send(`property_id=${property_id}&action=cancel`);

    // Display loading indicator (optional)
    document.getElementById("loading").style.display = 'block';
  });

  var toggle_booking_success = function (event) {
    document.getElementById("loading").style.display = 'none';

    var response = JSON.parse(event.target.responseText);
    if (response.success) {
      if (!isBooked) {
        alert('Property booking successful! We will contact you shortly to confirm the details.');
        isBooked = true; // Update booking state
      } else {
        alert('Booking canceled.');
        isBooked = false; // Update booking state
      }
      saveBookingStateToStorage(); // Save updated state to storage
      updateButtonStates(isBooked);
    } else {
      if (response.message) { // Display error message only if it exists
        alert('Booking failed: ' + response.message); 
      }else if (!response.success && !response.is_logged_in) {
        window.$("#login-modal").modal("show");
      } else {
        // Handle cases where the property is already booked without displaying an error message
        if (!isBooked) { 
          alert('This property is already booked.'); 
        }
      }
    }
  };
});