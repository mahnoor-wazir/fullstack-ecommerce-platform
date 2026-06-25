import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiArrowRight, FiTruck, FiRefreshCw, FiShield, FiPercent, FiMonitor, FiShoppingBag, FiHome } from 'react-icons/fi';
import { GiClothes } from 'react-icons/gi';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get('http://localhost:5000/api/products');
        const featured = data.filter((product) => product.featured).slice(0, 4);
        setFeaturedProducts(featured.length > 0 ? featured : data.slice(0, 4));
      } catch (error) {
        console.error('Error fetching home products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const handleCategoryClick = (categoryName) => {
    navigate(`/products?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="hero-badge">
              <FiPercent /> <span>Exclusive sale up to 30% off</span>
            </div>
            <h1>Discover Premium <span>E-Commerce</span> Collections</h1>
            <p>Shop hand-picked tech, fashion, accessories, and home decor with smooth checkout and real product images.</p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/products?category=Electronics" className="btn btn-secondary">
                View Tech
              </Link>
            </div>
          </div>

          <div className="hero-image-container">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&auto=format&fit=crop"
              alt="Premium shopping display"
              className="hero-main-img"
            />
            <div className="hero-float-card pos-1">
              <div className="float-icon">
                <FiPercent />
              </div>
              <div className="float-info">
                <h4>Premium Quality</h4>
                <p>Curated and tested</p>
              </div>
            </div>
            <div className="hero-float-card pos-2">
              <div className="float-icon secondary">
                <FiTruck />
              </div>
              <div className="float-info">
                <h4>Free Shipping</h4>
                <p>On orders above $50</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="value-grid">
          <div className="value-card">
            <FiTruck />
            <div>
              <h4>Fast Shipping</h4>
              <p>Free express delivery above $50</p>
            </div>
          </div>
          <div className="value-card">
            <FiRefreshCw />
            <div>
              <h4>Easy Returns</h4>
              <p>30-day hassle-free refund policy</p>
            </div>
          </div>
          <div className="value-card">
            <FiShield />
            <div>
              <h4>Secure Payments</h4>
              <p>Encrypted checkout simulation</p>
            </div>
          </div>
        </section>

        <section className="home-section">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Select a department to explore top-rated products</p>
          <div className="category-strip">
            <button className="category-card" onClick={() => handleCategoryClick('Electronics')}>
              <FiMonitor className="category-card-icon" />
              <h3>Electronics</h3>
            </button>
            <button className="category-card" onClick={() => handleCategoryClick('Fashion')}>
              <GiClothes className="category-card-icon" />
              <h3>Fashion</h3>
            </button>
            <button className="category-card" onClick={() => handleCategoryClick('Accessories')}>
              <FiShoppingBag className="category-card-icon" />
              <h3>Accessories</h3>
            </button>
            <button className="category-card" onClick={() => handleCategoryClick('Home Decor')}>
              <FiHome className="category-card-icon" />
              <h3>Home Decor</h3>
            </button>
          </div>
        </section>

        <section className="home-section">
          <div className="section-heading-row">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Discover customer favorites and top sellers</p>
            </div>
            <Link to="/products" className="btn btn-secondary compact-btn">
              View All Products
            </Link>
          </div>

          {loading ? (
            <Loader type="skeleton-grid" count={4} />
          ) : (
            <div className="products-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>

        <section className="newsletter-panel">
          <h2>Join the E-STORE Club</h2>
          <p>Get early access updates, exclusive discount codes, and product drops.</p>
          <form onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Your email address" required className="form-control" />
            <button type="submit" className="btn btn-accent">
              Subscribe
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Home;
