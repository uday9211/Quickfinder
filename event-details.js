const event = JSON.parse(localStorage.getItem("selectedEvent"));

if (!event) {
  document.body.innerHTML = "<h2>No Event Found</h2>";
} else {

  document.getElementById("title").innerText = event.title;

  document.getElementById("image").src =
    event.image || "https://via.placeholder.com/400";

  document.getElementById("location").innerText =
    "📍 " + (event.city || "Online") +
    (event.state ? ", " + event.state : "");

  document.getElementById("date").innerText =
    "📅 " + (event.date || "N/A");

  document.getElementById("price").innerText =
    event.price ? "₹" + event.price : "Free";
}