import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiPlus, FiEdit, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import Loader from '../../components/Loader';
import { toast } from 'react-toastify';

const Products = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal open/edit state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  // Form inputs states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [originalPrice, setOriginalPrice] = useState(0);
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState(0);
  const [imageUrl, setImageUrl] = useState('');

  const fetchProductsList = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/products');
      setProducts(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching admin products:', err);
      toast.error('Failed to load product list.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) {
      navigate('/');
      return;
    }
    fetchProductsList();
  }, [userInfo, navigate]);

  const openCreateModal = () => {
    setEditProduct(null);
    setName('');
    setDescription('');
    setPrice(0);
    setOriginalPrice(0);
    setCategory('Electronics');
    setStock(10);
    setImageUrl('https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);
    setOriginalPrice(product.originalPrice);
    setCategory(product.category);
    setStock(product.stock);
    setImageUrl(product.images[0]);
    setIsModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      const payload = {
        name,
        description,
        price: Number(price),
        originalPrice: Number(originalPrice || price),
        category,
        stock: Number(stock),
        images: [imageUrl]
      };

      if (editProduct) {
        // Update product
        await axios.put(`http://localhost:5000/api/products/${editProduct._id}`, payload, config);
        toast.success(`${name} updated successfully!`);
      } else {
        // Create product
        await axios.post('http://localhost:5000/api/products', payload, config);
        toast.success(`${name} created successfully!`);
      }

      setIsModalOpen(false);
      fetchProductsList();
    } catch (err) {
      console.error('Error saving product:', err);
      toast.error(err.response?.data?.message || 'Failed to save product details.');
    }
  };

  const handleDelete = async (product) => {
    if (window.confirm(`Are you sure you want to delete ${product.name}?`)) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`
          }
        };

        await axios.delete(`http://localhost:5000/api/products/${product._id}`, config);
        toast.success(`${product.name} deleted successfully.`);
        fetchProductsList();
      } catch (err) {
        console.error('Delete product error:', err);
        toast.error('Failed to delete product.');
      }
    }
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      {/* Title & Add product Button */}
      <div style={{ display: 'flex', justify: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Product Catalog CRUD</h2>
          <p style={{ color: 'var(--text-muted)' }}>Admin dashboard to manage stock levels and item details</p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          <FiPlus /> Add New Product
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="admin-table-card">
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock Levels</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                      No products found. Add some products using the button above!
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <img src={product.images[0]} alt={product.name} className="admin-thumbnail" />
                      </td>
                      <td style={{ fontWeight: 600 }}>{product.name}</td>
                      <td>{product.category}</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>${product.price.toFixed(2)}</td>
                      <td>
                        {product.stock === 0 ? (
                          <span className="status-badge cancelled">Out of Stock</span>
                        ) : product.stock <= 5 ? (
                          <span className="status-badge pending">Low Stock ({product.stock})</span>
                        ) : (
                          <span className="status-badge delivered">In Stock ({product.stock})</span>
                        )}
                      </td>
                      <td style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                        <button
                          onClick={() => openEditModal(product)}
                          className="btn btn-secondary"
                          style={{ padding: '8px' }}
                          title="Edit Product"
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="btn"
                          style={{ padding: '8px', color: 'var(--error)', backgroundColor: 'var(--error-light)' }}
                          title="Delete Product"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* dialog CRUD modal overlay */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editProduct ? 'Edit Product Details' : 'Create New Catalog Product'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon" style={{ border: 'none' }}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="prod-name">Product Name</label>
                <input
                  id="prod-name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prod-desc">Description</label>
                <textarea
                  id="prod-desc"
                  className="form-control"
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-price">Sale Price ($)</label>
                  <input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-org-price">Original Price ($)</label>
                  <input
                    id="prod-org-price"
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-category">Category</label>
                  <select
                    id="prod-category"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Home Decor">Home Decor</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-stock">Stock Quantity</label>
                  <input
                    id="prod-stock"
                    type="number"
                    className="form-control"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label" htmlFor="prod-image">Image URL</label>
                <input
                  id="prod-image"
                  type="text"
                  className="form-control"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FiCheck /> {editProduct ? 'Save Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
