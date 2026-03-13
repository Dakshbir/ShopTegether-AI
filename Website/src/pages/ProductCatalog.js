import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ChatBot from '../components/ChatBot';
import products from '../data/products';
import { Input } from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';

class ProductCatalog extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = {
      selectedCategory: null,
      searchQuery: ''
    };
  }

  filterProducts = () => {
    let filtered = products;
    if (this.state.selectedCategory) {
      filtered = filtered.filter(p => p.category === this.state.selectedCategory);
    }
    if (this.state.searchQuery) {
      const q = this.state.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.nameHi && p.nameHi.includes(this.state.searchQuery)) ||
        p.category.includes(q) ||
        (p.subcategory && p.subcategory.includes(q))
      );
    }
    return filtered;
  }

  render() {
    const { t } = this.context;
    const filtered = this.filterProducts();
    const categories = [
      { key: null, label: t.allCategories },
      { key: 'fashion', label: t.fashion },
      { key: 'beauty', label: t.beauty },
      { key: 'furniture', label: t.furniture },
    ];

    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Navbar />

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
          {/* Search Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'white',
            borderRadius: '8px',
            padding: '8px 16px',
            marginBottom: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <SearchIcon style={{ color: '#888', marginRight: '8px' }} />
            <Input
              placeholder={t.search}
              disableUnderline
              fullWidth
              value={this.state.searchQuery}
              onChange={e => this.setState({ searchQuery: e.target.value })}
              style={{ fontSize: '16px' }}
            />
          </div>

          {/* Category Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {categories.map(cat => (
              <div
                key={cat.key || 'all'}
                onClick={() => this.setState({ selectedCategory: cat.key })}
                style={{
                  padding: '8px 20px',
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  background: this.state.selectedCategory === cat.key ? '#FF9900' : 'white',
                  color: this.state.selectedCategory === cat.key ? '#232f3e' : '#666',
                  boxShadow: this.state.selectedCategory === cat.key
                    ? '0 2px 8px rgba(255,153,0,0.3)'
                    : '0 1px 4px rgba(0,0,0,0.06)'
                }}
              >
                {cat.label}
              </div>
            ))}
          </div>

          {/* Results count */}
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
            {filtered.length} {this.context.language === 'en' ? 'products found' : 'प्रोडक्ट मिले'}
          </p>

          {/* Product Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#888' }}>
              <p style={{ fontSize: '18px' }}>
                {this.context.language === 'en' ? 'No products found' : 'कोई प्रोडक्ट नहीं मिला'}
              </p>
            </div>
          )}
        </div>

        <ChatBot />
      </div>
    );
  }
}

export default ProductCatalog;
