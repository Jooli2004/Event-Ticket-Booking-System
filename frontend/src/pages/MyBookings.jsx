
import { useEffect, useState } from "react";
import api from "../api/axios";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my-bookings");
      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const loadBookings = async () => {
      try {
        const response = await api.get("/bookings/my-bookings");

        if (isActive) {
          setBookings(response.data.bookings || []);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message || "Unable to load your bookings."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      isActive = false;
    };
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    }
  };

  if (loading) {
    return <p className="page-container">Loading bookings...</p>;
  }

  return (
    <main className="page-container">
      <h1>My Bookings</h1>

      {error && <p className="error-message">{error}</p>}

      {bookings.length === 0 ? (
        <p>You have no bookings yet.</p>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <h3>{booking.event?.name || "Event"}</h3>

              <p>
                <strong>Venue:</strong> {booking.event?.venue || "N/A"}
              </p>

              <p>
                <strong>Tickets:</strong> {booking.ticketCount}
              </p>

              <p>
                <strong>Total Price:</strong> ₹{booking.totalPrice}
              </p>

              <p>
                <strong>Booking Status:</strong> {booking.status}
              </p>

              {booking.status === "confirmed" && (
                <button onClick={() => handleCancel(booking._id)}>
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyBookings;
