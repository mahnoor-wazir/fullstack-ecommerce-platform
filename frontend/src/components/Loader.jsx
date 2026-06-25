import React from 'react';

const Loader = ({ type = 'spinner', count = 3 }) => {
  if (type === 'skeleton-grid') {
    return (
      <div className="products-grid">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="card product-card">
            <div className="skeleton skeleton-image" style={{ aspectRatio: '1' }}></div>
            <div className="product-card-body" style={{ gap: '8px' }}>
              <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
              <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
              <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
                <div className="skeleton skeleton-text" style={{ width: '30%', height: '24px' }}></div>
                <div className="skeleton skeleton-text" style={{ width: '30%', height: '36px', borderRadius: '8px' }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'skeleton-detail') {
    return (
      <div className="detail-layout">
        <div className="skeleton skeleton-image" style={{ aspectRatio: '16/11' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="skeleton skeleton-text" style={{ width: '30%', height: '20px' }}></div>
          <div className="skeleton skeleton-title" style={{ width: '80%' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '40%', height: '24px' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '90%', height: '100px' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '50%', height: '40px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px 0' }}>
      <div className="timeline-dot active" style={{
        width: '48px',
        height: '48px',
        border: '3px solid var(--primary)',
        borderTopColor: 'transparent',
        animation: 'skeletonLoading 1s linear infinite',
        borderRadius: '50%'
      }}></div>
    </div>
  );
};

export default Loader;
