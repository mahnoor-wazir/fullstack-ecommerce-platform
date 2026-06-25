import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import FilterSection from '../components/FilterSection';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Parse query parameters
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('keyword') || '';
  const category = queryParams.get('category') || 'All';
  const minPrice = queryParams.get('minPrice') || '';
  const maxPrice = queryParams.get('maxPrice') || '';
  const sortBy = queryParams.get('sortBy') || 'newest';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build API request URL
        let url = `http://localhost:5000/api/products?sortBy=${sortBy}`;
        if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
        if (category && category !== 'All') url += `&category=${encodeURIComponent(category)}`;
        if (minPrice) url += `&minPrice=${minPrice}`;
        if (maxPrice) url += `&maxPrice=${maxPrice}`;

        const { data } = await axios.get(url);
        setProducts(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products. Please check if backend server is running.');
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword, category, minPrice, maxPrice, sortBy]);

  // Handle updates to queries
  const handleFilterChange = (newFilters) => {
    const mergedFilters = {
      keyword,
      category,
      minPrice,
      maxPrice,
      sortBy,
      ...newFilters
    };

    // Construct new search query string
    const params = new URLSearchParams();
    if (mergedFilters.keyword) params.set('keyword', mergedFilters.keyword);
    if (mergedFilters.category && mergedFilters.category !== 'All') {
      params.set('category', mergedFilters.category);
    }
    if (mergedFilters.minPrice) params.set('minPrice', mergedFilters.minPrice);
    if (mergedFilters.maxPrice) params.set('maxPrice', mergedFilters.maxPrice);
    if (mergedFilters.sortBy) params.set('sortBy', mergedFilters.sortBy);

    navigate(`/products?${params.toString()}`);
  };

  const handleSortChange = (e) => {
    handleFilterChange({ sortBy: e.target.value });
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <h2 className="section-title">
        {category !== 'All' ? `${category} Collection` : 'All Products'}
      </h2>
      <p className="section-subtitle">
        {keyword ? `Search results for "${keyword}"` : 'Browse our high-quality handpicked items'}
      </p>

      {error ? (
        <div className="card" style={{ padding: '24px', backgroundColor: 'var(--error-light)', color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <p style={{ fontWeight: 600 }}>{error}</p>
        </div>
      ) : (
        <div className="catalog-layout">
          {/* Sidebar Filters */}
          <FilterSection
            currentCategory={category}
            initialMinPrice={minPrice}
            initialMaxPrice={maxPrice}
            onFilterChange={handleFilterChange}
          />

          {/* Catalog Listing */}
          <div>
            {/* Topbar controls */}
            <div className="products-topbar">
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                Showing {products.length} {products.length === 1 ? 'product' : 'products'}
              </span>

              <div className="sort-selector-wrapper">
                <label htmlFor="sort-select">Sort by:</label>
                <select id="sort-select" value={sortBy} onChange={handleSortChange}>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <Loader type="skeleton-grid" count={6} />
            ) : products.length === 0 ? (
              <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                <h3 style={{ marginBottom: '8px' }}>No products found</h3>
                <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search filters or clearing categories.</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
