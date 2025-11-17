import { useState } from "react";

function SearchFilters({ onSearch, onCategoryFilter, categories }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    onSearch(e.target.value);
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    onCategoryFilter(e.target.value);
  };

  return (
    <div style={{ 
      display: 'flex', 
      gap: '1rem', 
      marginBottom: '2rem',
      flexDirection: 'column',
      alignItems: 'flex-start'
    }}>
      {/* Поиск */}
      <div style={{ width: '100%' }}>
        <input
          type="text"
          placeholder="Поиск новостей..."
          value={searchTerm}
          onChange={handleSearchChange}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem'
          }}
        />
      </div>
      
      {/* Фильтр по категориям */}
      <div>
        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          style={{
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            minWidth: '200px'
          }}
        >
          <option value="">Все категории</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default SearchFilters;