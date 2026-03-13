import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import PriceAlert from '../components/PriceAlert';
import RecommendationEngine, { trackProductView } from '../components/RecommendationEngine';
import SizePredictor from '../components/SizePredictor';
import { getProductById } from '../data/products';
import { Button } from '@material-ui/core';
import StarIcon from '@material-ui/icons/Star';
import VideoCallIcon from '@material-ui/icons/VideoCall';
import CameraAltIcon from '@material-ui/icons/CameraAlt';
import FavoriteIcon from '@material-ui/icons/Favorite';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';

class ProductDetail extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = {
      selectedSize: null,
      wishlisted: false,
      addedToCart: false,
    };
  }

  addToCart = (product) => {
    try {
      const cart = JSON.parse(localStorage.getItem('shopTogether_cart') || '[]');
      const existing = cart.find(i => i.id === product.id && i.size === this.state.selectedSize);
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image,
          brand: product.brand,
          size: this.state.selectedSize,
          qty: 1,
        });
      }
      localStorage.setItem('shopTogether_cart', JSON.stringify(cart));
    } catch (e) {}
    this.setState({ addedToCart: true });
  }

  componentDidMount() {
    const product = getProductById(this.getProductId());
    if (product) trackProductView(product.id);
  }

  getProductId = () => {
    const path = window.location.pathname;
    const parts = path.split('/');
    return parts[parts.length - 1];
  }

  render() {
    const { t, language } = this.context;
    const product = getProductById(this.getProductId());

    if (!product) {
      return (
        <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
          <Navbar />
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <h2>Product not found</h2>
          </div>
        </div>
      );
    }

    const name = language === 'hi' && product.nameHi ? product.nameHi : product.name;
    const desc = language === 'hi' && product.descriptionHi ? product.descriptionHi : product.description;
    const discount = Math.round((1 - product.price / product.originalPrice) * 100);

    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Navbar />

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '32px',
            background: 'white',
            borderRadius: '12px',
            padding: '32px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
          }}>
            {/* Image */}
            <div style={{ position: 'relative' }}>
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: '100%',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  maxHeight: '500px'
                }}
                onError={e => { e.target.style.display = 'none'; }}
              />
              {discount > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  background: '#cc0c39',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  {discount}% {t.off}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <h1 style={{ margin: '0 0 8px', fontSize: '24px', color: '#232f3e', lineHeight: '1.3' }}>
                {name}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  background: '#388e3c',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  {product.rating} <StarIcon style={{ fontSize: '14px', marginLeft: '2px' }} />
                </div>
                <span style={{ color: '#888', fontSize: '14px' }}>
                  ({product.reviews.toLocaleString()} {t.reviews})
                </span>
              </div>

              {/* Price */}
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '32px', fontWeight: '700', color: '#232f3e' }}>
                  ₹{product.price.toLocaleString()}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span style={{
                      fontSize: '16px',
                      color: '#999',
                      textDecoration: 'line-through',
                      marginLeft: '12px'
                    }}>
                      ₹{product.originalPrice.toLocaleString()}
                    </span>
                    <span style={{
                      color: '#388e3c',
                      fontSize: '16px',
                      fontWeight: '600',
                      marginLeft: '8px'
                    }}>
                      {discount}% {t.off}
                    </span>
                  </>
                )}
              </div>

              <PriceAlert product={product} />

              <p style={{ color: '#555', lineHeight: '1.6', fontSize: '15px', margin: '16px 0' }}>
                {desc}
              </p>

              {/* Sizes */}
              {product.sizes && (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontWeight: '600', margin: '0 0 8px', color: '#232f3e' }}>{t.selectSize}</p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    {product.sizes.map(size => (
                      <div
                        key={size}
                        onClick={() => this.setState({ selectedSize: size })}
                        style={{
                          padding: '8px 16px',
                          border: this.state.selectedSize === size ? '2px solid #FF9900' : '1px solid #ddd',
                          borderRadius: '6px', cursor: 'pointer',
                          fontWeight: this.state.selectedSize === size ? '600' : '400',
                          background: this.state.selectedSize === size ? 'rgba(255,153,0,0.08)' : 'white',
                          fontSize: '14px'
                        }}
                      >
                        {size}
                      </div>
                    ))}
                  </div>
                  {/* AI Size Predictor */}
                  <SizePredictor product={product} language={language} />
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <Button
                  variant="contained"
                  onClick={() => this.addToCart(product)}
                  style={{
                    background: '#FF9900',
                    color: '#232f3e',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    padding: '10px 24px',
                    borderRadius: '8px',
                    flex: 1
                  }}
                  startIcon={<ShoppingCartIcon />}
                >
                  {this.state.addedToCart ? (language === 'en' ? '✓ Added to Cart' : '✓ जोड़ा गया!') : t.addToCart}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => this.setState({ wishlisted: !this.state.wishlisted })}
                  style={{
                    borderColor: this.state.wishlisted ? '#cc0c39' : '#ddd',
                    color: this.state.wishlisted ? '#cc0c39' : '#666',
                    textTransform: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px'
                  }}
                >
                  {this.state.wishlisted ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </Button>
              </div>
              <Button
                variant="contained"
                fullWidth
                onClick={() => { this.addToCart(product); window.location.href = '/checkout'; }}
                style={{
                  background: '#232f3e',
                  color: 'white',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  padding: '10px 24px',
                  borderRadius: '8px',
                  marginBottom: '16px'
                }}
              >
                {language === 'hi' ? 'अभी खरीदें' : 'Buy Now'}
              </Button>

              {/* Social Actions */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {product.tryOnAvailable && (
                  <Button
                    variant="outlined"
                    onClick={() => window.location.href = `/tryon?product=${product.id}`}
                    style={{
                      borderColor: '#FF9900',
                      color: '#FF9900',
                      textTransform: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '600'
                    }}
                    startIcon={<CameraAltIcon />}
                  >
                    {t.tryOnNow}
                  </Button>
                )}
                <Button
                  variant="outlined"
                  onClick={() => {
                    var url = Math.random().toString(36).substring(2, 7);
                    // Store product to share in the call
                    localStorage.setItem('shareProduct', JSON.stringify(product));
                    window.location.href = '/' + url;
                  }}
                  style={{
                    borderColor: '#232f3e',
                    color: '#232f3e',
                    textTransform: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: '600'
                  }}
                  startIcon={<VideoCallIcon />}
                >
                  {t.shopWithFriends}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px' }}>
          <RecommendationEngine
            currentProduct={product}
            title={language === 'hi' ? '✨ आपके लिए सुझाव' : '✨ Recommended for You'}
            maxItems={4}
          />
          <RecommendationEngine
            currentProduct={null}
            title={language === 'hi' ? '🔥 ट्रेंडिंग प्रोडक्ट्स' : '🔥 Trending Now'}
            maxItems={4}
          />
        </div>

        <ChatBot />
      </div>
    );
  }
}

export default ProductDetail;
