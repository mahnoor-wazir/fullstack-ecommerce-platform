import React, { useState, useEffect } from 'react';

const FilterSection = ({
  currentCategory = 'All',
  initialMinPrice = '',
  initialMaxPrice = '',
  onFilterChange
}) => {
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  const categories = ['All', 'Electronics', 'Fashion', 'Accessories', 'Home Decor'];

  useEffect(() => {
    setMinPrice(initialMinPrice);
  }, [initialMinPrice]);

  useEffect(() => {
    setMaxPrice(initialMaxPrice);
  }, [initialMaxPrice]);

  const handleCategoryClick = (category) => {
    onFilterChange({ category });
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    onFilterChange({ minPrice, maxPrice });
  };

  const handleReset = () => {
    setMinPrice('');
    setMaxPrice('');
    onFilterChange({
      category: 'All',
      minPrice: '',
      maxPrice: ''
    });
  };

  return (
    <aside className="filter-sidebar">
      {/* Category Filter */}
      <div className="filter-group">
        <h3 className="filter-title">Categories</h3>
        <div>
          {categories.map((cat) => (
            <div
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`category-option ${currentCategory === cat ? 'active' : ''}`}
            >
              <span>{cat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="filter-group">
        <h3 className="filter-title">Price Range</h3>
        <form onSubmit={handlePriceApply}>
          <div className="price-inputs">
            <div className="price-input-wrapper">
              <label htmlFor="min-price">Min ($)</label>
              <input
                id="min-price"
                type="number"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <div className="price-input-wrapper">
              <label htmlFor="max-price">Max ($)</label>
              <input
                id="max-price"
                type="number"
                placeholder="1000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-block"
            style={{ marginTop: '16px', padding: '8px' }}
          >
            Apply Price
          </button>
        </form>
      </div>

      {/* Reset Filter Button */}
      <button
        onClick={handleReset}
        className="btn btn-secondary btn-block"
        style={{ marginTop: '8px', padding: '8px' }}
      >
        Clear Filters
      </button>
    </aside>
  );
};

export default FilterSection;
