import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import axios from 'axios';

const SearchBar = ({ initialKeyword = '' }) => {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const fallbackImage = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=200&auto=format&fit=crop';
  const navigate = useNavigate();
  const searchContainerRef = useRef(null);

  // Sync with initialKeyword prop changes
  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  // Fetch suggestions when user types
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (keyword.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const { data } = await axios.get(`http://localhost:5000/api/products?keyword=${keyword}`);
        // Limit to 5 suggestions
        setSuggestions(data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  // Handle outside clicks to close the dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (keyword.trim()) {
      navigate(`/products?keyword=${keyword.trim()}`);
    } else {
      navigate('/products');
    }
  };

  const handleSuggestionClick = (productId) => {
    setShowSuggestions(false);
    setKeyword('');
    navigate(`/products/${productId}`);
  };

  return (
    <div ref={searchContainerRef} className="search-input-wrapper">
      <form onSubmit={handleSearchSubmit}>
        <FiSearch className="search-icon-pos" />
        <input
          type="text"
          placeholder="Search products..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
        />
      </form>

            {showSuggestions && suggestions.length > 0 && (
        <div className="autocomplete-panel">
          {suggestions.map((product) => (
            <div
              key={product._id}
              onClick={() => handleSuggestionClick(product._id)}
              className="autocomplete-item"
            >
              <img
                src={product.images?.[0] || fallbackImage}
                alt={product.name}
                onError={(event) => {
                  event.currentTarget.src = fallbackImage;
                }}
              />
              <div className="autocomplete-item-name">{product.name}</div>
              <div className="autocomplete-item-price">
                ${product.price.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
