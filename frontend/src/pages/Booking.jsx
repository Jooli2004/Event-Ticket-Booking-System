import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

function Booking() {
  const { eventId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const event = state?.event;

  const [ticketCount, setTicketCount] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/bookings", {
        eventId,
        ticketCount: Number(ticketCount),
      });

      navigate("/my-bookings");
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return (
      <main className="page-container">
        <p>Event details are unavailable. Please return to events and select an event again.</p>
        <button onClick={() => navigate("/")}>View Events</button>
      </main>
    );
  }

  return (
    <main className="page-container">
      <h1>Book Tickets</h1>

      <div className="booking-card">
        <h2>{event.name}</h2>
        <p>Venue: {event.venue}</p>
        <p>Ticket Price: ₹{event.ticketPrice}</p>
        <p>Available Seats: {event.availableSeats}</p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleBooking}>
          <label>Number of Tickets</label>

          <input
            type="number"
            min="1"
            max={event.availableSeats}
            value={ticketCount}
            onChange={(e) => setTicketCount(e.target.value)}
            required
          />

          <p>
            Total: ₹{Number(ticketCount) * event.ticketPrice}
          </p>

          <button
            type="submit"
            disabled={
              loading ||
              event.availableSeats <= 0 ||
              Number(ticketCount) < 1 ||
              Number(ticketCount) > event.availableSeats
            }
          >
            {loading ? "Booking..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Booking;