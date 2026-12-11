function SearchFilters({ filters, setFilters }) {
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      name: "",
      venue: "",
      category: "",
      date: "",
      minPrice: "",
      maxPrice: "",
    });
  };

  return (
    <div className="search-filters">
      <input
        type="text"
        name="name"
        placeholder="Search event name"
        value={filters.name}
        onChange={handleChange}
      />

      <input
        type="text"
        name="venue"
        placeholder="Search venue"
        value={filters.venue}
        onChange={handleChange}
      />

      <input
        type="text"
        name="category"
        placeholder="Category"
        value={filters.category}
        onChange={handleChange}
      />

      <input
        type="date"
        name="date"
        value={filters.date}
        onChange={handleChange}
      />

      <input
        type="number"
        name="minPrice"
        placeholder="Minimum price"
        value={filters.minPrice}
        onChange={handleChange}
      />

      <input
        type="number"
        name="maxPrice"
        placeholder="Maximum price"
        value={filters.maxPrice}
        onChange={handleChange}
      />

      <button type="button" onClick={clearFilters}>
        Clear Filters
      </button>
    </div>
  );
}

export default SearchFilters;