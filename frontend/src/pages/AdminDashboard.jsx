
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [seatInputs, setSeatInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [addingEventId, setAddingEventId] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");
        setEvents(response.data.events || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleSeatInput = (eventId, value) => {
    setSeatInputs((previous) => ({
      ...previous,
      [eventId]: value,
    }));
  };

  const handleAddSeats = async (eventId) => {
    setMessage("");
    setError("");

    const additionalSeats = Number(seatInputs[eventId]);

    if (!Number.isInteger(additionalSeats) || additionalSeats <= 0) {
      setError("Please enter a positive whole number of seats.");
      return;
    }

    setAddingEventId(eventId);

    try {
      const response = await api.patch(
        `/events/${eventId}/add-seats`,
        { additionalSeats }
      );

      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event._id === eventId ? response.data.event : event
        )
      );

      setSeatInputs((previous) => ({
        ...previous,
        [eventId]: "",
      }));

      setMessage("Seats added successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add seats."
      );
    } finally {
      setAddingEventId("");
    }
  };

  return (
    <main className="page-container">
      <h1>Admin Dashboard</h1>
      <p>Manage your events from here.</p>

      <div className="admin-actions">
        <Link to="/admin/create-event" className="admin-action-card">
          <h3>Create Event</h3>
          <p>Add a new event to the platform.</p>
        </Link>

        <Link to="/admin/edit-events" className="admin-action-card">
          <h3>Manage Events</h3>
          <p>View and update existing events.</p>
        </Link>
      </div>

      <section className="admin-events-section">
        <h2>Add More Seats</h2>
        <p>Choose an event and enter the number of additional seats.</p>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        {loading && <p>Loading events...</p>}

        {!loading && events.length === 0 && (
          <p>No upcoming events found.</p>
        )}

        <div className="admin-event-list">
          {events.map((event) => (
            <div className="admin-event-card" key={event._id}>
              <div>
                <h3>{event.name}</h3>
                <p><strong>Venue:</strong> {event.venue}</p>
                <p>
                  <strong>Total seats:</strong> {event.totalSeats}
                </p>
                <p>
                  <strong>Available seats:</strong> {event.availableSeats}
                </p>
              </div>

              <div className="add-seats-form">
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Additional seats"
                  value={seatInputs[event._id] ?? ""}
                  onChange={(e) =>
                    handleSeatInput(event._id, e.target.value)
                  }
                />

                <button
                  type="button"
                  onClick={() => handleAddSeats(event._id)}
                  disabled={addingEventId === event._id}
                >
                  {addingEventId === event._id
                    ? "Adding..."
                    : "Add Seats"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;
