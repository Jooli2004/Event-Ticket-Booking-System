
import { useEffect, useState } from "react";
import api from "../api/axios";

const formatDateForInput = (date) => {
  const eventDate = new Date(date);
  const offset = eventDate.getTimezoneOffset() * 60000;

  return new Date(eventDate.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

function EditEvent() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState("");

  const fetchEvents = async () => {
    try {
      setError("");
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    api.get("/events")
      .then((response) => {
        if (isActive) {
          setEvents(response.data.events || []);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err.response?.data?.message || "Unable to load events.");
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setSelectedEvent((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setUpdating(true);

    try {
      const updatedData = {
        name: selectedEvent.name,
        eventCode: selectedEvent.eventCode,
        description: selectedEvent.description,
        venue: selectedEvent.venue,
        category: selectedEvent.category,
        eventDate: selectedEvent.eventDate,
        ticketPrice: Number(selectedEvent.ticketPrice),
        totalSeats: Number(selectedEvent.totalSeats),
      };

      await api.put(`/events/${selectedEvent._id}`, updatedData);

      setSelectedEvent(null);
      setMessage("Event updated successfully.");
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update event.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (eventId, eventName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${eventName}"?`
    );

    if (!confirmDelete) {
      return;
    }

    setError("");
    setMessage("");
    setDeletingEventId(eventId);

    try {
      const response = await api.delete(`/events/${eventId}`);

      if (selectedEvent?._id === eventId) {
        setSelectedEvent(null);
      }

      setMessage(response.data.message || "Event deleted successfully.");
      await fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete event."
      );
    } finally {
      setDeletingEventId("");
    }
  };

  if (loading) {
    return <main className="page-container">Loading events...</main>;
  }

  return (
    <main className="page-container">
      <h1>Manage Events</h1>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      {selectedEvent && (
        <form className="event-form" onSubmit={handleUpdate}>
          <h2>Edit Event</h2>

          <label>Event Name</label>
          <input
            type="text"
            name="name"
            value={selectedEvent.name}
            onChange={handleChange}
            required
          />

          <label>Event Code</label>
          <input
            type="text"
            name="eventCode"
            value={selectedEvent.eventCode}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={selectedEvent.description}
            onChange={handleChange}
            required
          />

          <label>Venue</label>
          <input
            type="text"
            name="venue"
            value={selectedEvent.venue}
            onChange={handleChange}
            required
          />

          <label>Category</label>
          <input
            type="text"
            name="category"
            value={selectedEvent.category}
            onChange={handleChange}
            required
          />

          <label>Event Date and Time</label>
          <input
            type="datetime-local"
            name="eventDate"
            value={formatDateForInput(selectedEvent.eventDate)}
            onChange={handleChange}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            name="ticketPrice"
            min="0"
            value={selectedEvent.ticketPrice}
            onChange={handleChange}
            required
          />

          <label>Total Seats</label>
          <input
            type="number"
            name="totalSeats"
            min="1"
            value={selectedEvent.totalSeats}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={updating}>
            {updating ? "Updating..." : "Update Event"}
          </button>

          <button
            type="button"
            onClick={() => setSelectedEvent(null)}
            disabled={updating}
          >
            Cancel
          </button>
        </form>
      )}

      {events.length === 0 ? (
        <p>No events available.</p>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div className="event-card" key={event._id}>
              <h3>{event.name}</h3>
              <p>{event.venue}</p>
              <p>₹{event.ticketPrice}</p>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "12px",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMessage("");
                    setSelectedEvent(event);
                  }}
                >
                  Edit Event
                </button>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => handleDelete(event._id, event.name)}
                  disabled={deletingEventId === event._id}
                >
                  {deletingEventId === event._id
                    ? "Deleting..."
                    : "Delete Event"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default EditEvent;
