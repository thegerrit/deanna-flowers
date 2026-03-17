import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { ShoppingBag, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import './index.css';

// Fallback logic for local vs remote CSVs
// Google Drive Direct Download URLs
const INVENTORY_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTEKA1cWQHYFP_hMt6viNBesKDy4YfMQWa50S7p2C94KF0hRghfLd1pVt3bx4CEYYViQFiSp29rkzUQ/pub?output=csv';
const SETTINGS_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQA8by_lp16jZbxkuPPzyDncNGoCNaDWoxxjlYhO_AEm72eqAbsj_n3YLoBllWh--6RG7MAy33m5rCo/pub?output=csv';

function App() {
  const [flowers, setFlowers] = useState([]);
  const [settings, setSettings] = useState({
    bio: '',
    coverImage: ''
  });
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch Settings
        const settingsRes = await fetch(SETTINGS_CSV);
        if (!settingsRes.ok) throw new Error('Failed to load settings');
        const settingsText = await settingsRes.text();

        Papa.parse(settingsText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const newSettings = {};
            results.data.forEach(row => {
              if (row['Setting Name'] === 'Shop Bio') {
                newSettings.bio = row['Value'];
              }
              if (row['Setting Name'] === 'Cover Image Link') {
                newSettings.coverImage = row['Value'];
              }
            });
            setSettings(newSettings);
          }
        });

        // Fetch Inventory
        const inventoryRes = await fetch(INVENTORY_CSV);
        if (!inventoryRes.ok) throw new Error('Failed to load inventory');
        const inventoryText = await inventoryRes.text();

        Papa.parse(inventoryText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedFlowers = results.data.map((row, index) => ({
              id: index,
              name: row['Flower Name'],
              price: row['Price'],
              photo: row['Photo Link'],
              category: row['Category'],
              soldOut: row['Sold Out']?.toUpperCase() === 'TRUE'
            })).filter(f => f.name); // basic validation

            setFlowers(parsedFlowers);

            // Extract unique categories
            const cats = new Set(parsedFlowers.map(f => f.category).filter(Boolean));
            setCategories(['All', ...Array.from(cats)]);

            setLoading(false);
          }
        });

      } catch (err) {
        console.error(err);
        setError('Failed to load shop data. Please try again later.');
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="loader"></div>
        <p>Arranging flowers...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-wrapper">
        <AlertCircle size={48} style={{ marginBottom: '1rem', color: 'var(--color-accent)' }} />
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} style={{ marginTop: '1rem', padding: '0.8rem 1.5rem', background: 'var(--color-accent)', color: 'white', borderRadius: 'var(--border-radius-full)', fontWeight: '600' }}>
          <RefreshCw size={18} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
          Reload
        </button>
      </div>
    );
  }

  const filteredFlowers = selectedCategory === 'All'
    ? flowers
    : flowers.filter(f => f.category === selectedCategory);

  return (
    <div className="app-wrapper">
      <header className="shop-header">
        <img src={settings.coverImage || 'https://images.unsplash.com/photo-1433360405326-e50f909805b3?w=1600'} alt="Shop Cover" className="cover-image" />
        <div className="cover-overlay"></div>
        <div className="header-content glass-panel" style={{ border: 'none', background: 'rgba(255, 255, 255, 0.15)' }}>
          <h1 className="header-title">Deanna's Flowers</h1>
          <p className="header-bio">{settings.bio || 'Welcome to my flower shop!'}</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="filters-section glass-panel">
            {categories.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {filteredFlowers.map(flower => (
              <article key={flower.id} className="product-card glass-panel">
                <div className="product-image-container">
                  <div className="product-badges">
                    {flower.soldOut && <span className="badge badge-sold-out"><XCircle size={12} style={{ display: 'inline', marginRight: '0.2rem', verticalAlign: 'sub' }} />Sold Out</span>}
                    {flower.category && <span className="badge badge-category">{flower.category}</span>}
                  </div>
                  <img
                    src={flower.photo || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800'}
                    alt={flower.name}
                    className="product-image"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800'; }}
                  />
                </div>
                <div className="product-info">
                  <h3 className="product-title">{flower.name}</h3>
                  <div className="product-footer">
                    <span className="product-price">${parseFloat(flower.price).toFixed(2)}</span>
                    <button className="buy-btn" disabled={flower.soldOut}>
                      <ShoppingBag size={18} />
                      {flower.soldOut ? 'Unavailable' : 'Order Now'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredFlowers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-secondary)' }}>
              <h3>No flowers found in this category.</h3>
              <p>Try selecting a different filter.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="site-footer">
        <p>&copy; {new Date().getFullYear()} Deanna's Flowers. All rights reserved.</p>
        <p style={{ opacity: 0.6, marginTop: '0.5rem', fontSize: '0.8rem' }}>Crafted with care &bull; Powered by Google Sheets</p>
      </footer>
    </div>
  );
}

export default App;
