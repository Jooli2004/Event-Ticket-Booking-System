import { useEffect, useState } from "react";
import api from "../api/axios";
import EventCard from "../components/EventCard";
import SearchFilters from "../components/SearchFilters";

function Events() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({
    name: "",
    venue: "",
    category: "",
    date: "",
    minPrice: "",
    maxPrice: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/events", {
          params: filters,
        });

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
  }, [filters]);

  return (
    <main className="page-container">
      <h1>Upcoming Events</h1>
      <p>Find an event and book your tickets.</p>

      <SearchFilters
        filters={filters}
        setFilters={setFilters}
      />

      {loading && <p>Loading events...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && events.length === 0 && (
        <p>No events found.</p>
      )}

      <div className="events-grid">
        {events.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </main>
  );
}

export default Events;