import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function CreateEvent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    eventCode: "",
    description: "",
    venue: "",
    category: "",
    eventDate: "",
    ticketPrice: "",
    totalSeats: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/events", {
        ...formData,
        ticketPrice: Number(formData.ticketPrice),
        totalSeats: Number(formData.totalSeats),
        availableSeats: Number(formData.totalSeats),
      });

      navigate("/admin");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create event."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container">
      <h1>Create New Event</h1>

      <form className="event-form" onSubmit={handleSubmit}>
        {error && <p className="error-message">{error}</p>}

        <input name="name" placeholder="Event name" value={formData.name} onChange={handleChange} required />

        <input name="eventCode" placeholder="Unique event code" value={formData.eventCode} onChange={handleChange} required />

        <textarea name="description" placeholder="Event description" value={formData.description} onChange={handleChange} required />

        <input name="venue" placeholder="Venue" value={formData.venue} onChange={handleChange} required />

        <input name="category" placeholder="Category" value={formData.category} onChange={handleChange} required />

        <label>Event date and time</label>
        <input type="datetime-local" name="eventDate" value={formData.eventDate} onChange={handleChange} required />

        <input type="number" name="ticketPrice" placeholder="Ticket price" min="0" value={formData.ticketPrice} onChange={handleChange} required />

        <input type="number" name="totalSeats" placeholder="Total seats" min="1" step="1" value={formData.totalSeats} onChange={handleChange} required />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Event"}
        </button>
      </form>
    </main>
  );
}

export default CreateEvent;