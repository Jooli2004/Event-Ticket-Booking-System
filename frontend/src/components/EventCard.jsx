import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function EventCard({ event }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleBooking = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    navigate(`/book/${event._id}`, { state: { event } });
  };

  return (
    <div className="event-card">
      <div className="event-card-content">
        <span className="event-category">{event.category}</span>

        <h3>{event.name}</h3>

        <p>{event.description}</p>

        <p><strong>Venue:</strong> {event.venue}</p>

        <p>
          <strong>Date:</strong>{" "}
          {new Date(event.eventDate).toLocaleDateString()}
        </p>

        <p><strong>Price:</strong> ₹{event.ticketPrice}</p>

        <p><strong>Available seats:</strong> {event.availableSeats}</p>

        <button
          onClick={handleBooking}
          disabled={event.availableSeats <= 0}
        >
          {event.availableSeats > 0 ? "Book Tickets" : "Sold Out"}
        </button>
      </div>
    </div>
  );
}

export default EventCard;