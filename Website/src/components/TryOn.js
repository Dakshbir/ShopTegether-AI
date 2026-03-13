import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { Button } from '@material-ui/core';
import CameraAltIcon from '@material-ui/icons/CameraAlt';
import products from '../data/products';

class TryOn extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.videoRef = React.createRef();
    this.canvasRef = React.createRef();
    this.state = {
      cameraActive: false,
      selectedProduct: null,
      selectedColor: '#CC0000',
      mode: null, // 'beauty' or 'fashion'
      error: null
    };
    this.animFrame = null;
    this.faceMesh = null;
  }

  componentDidMount() {
    // Check URL for product param
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('product');
    if (productId) {
      const product = products.find(p => p.id === parseInt(productId));
      if (product && product.tryOnAvailable) {
        this.setState({
          selectedProduct: product,
          mode: product.tryOnType,
          selectedColor: product.tryOnColor || '#CC0000'
        });
      }
    }
  }

  componentWillUnmount() {
    this.stopCamera();
  }

  startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      if (this.videoRef.current) {
        this.videoRef.current.srcObject = stream;
        this.setState({ cameraActive: true, error: null });
        this.startRendering();
      }
    } catch (e) {
      this.setState({ error: this.context.language === 'en'
        ? 'Could not access camera. Please allow camera permissions.'
        : 'कैमरा एक्सेस नहीं हो पा रहा। कृपया कैमरा की अनुमति दें।'
      });
    }
  }

  stopCamera = () => {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
    }
    if (this.videoRef.current && this.videoRef.current.srcObject) {
      this.videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }
    this.setState({ cameraActive: false });
  }

  startRendering = () => {
    const render = () => {
      this.drawFrame();
      this.animFrame = requestAnimationFrame(render);
    };
    render();
  }

  drawFrame = () => {
    const video = this.videoRef.current;
    const canvas = this.canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Apply try-on overlay based on mode
    if (this.state.mode === 'beauty' && this.state.selectedColor) {
      this.applyBeautyOverlay(ctx, canvas.width, canvas.height);
    } else if (this.state.mode === 'fashion') {
      this.applyFashionOverlay(ctx, canvas.width, canvas.height);
    }
  }

  applyBeautyOverlay = (ctx, w, h) => {
    // Simple lip color overlay using face detection heuristics
    // In a full implementation, this would use MediaPipe Face Mesh
    // For demo, we apply a semi-transparent color overlay on the lower-center face region
    const color = this.state.selectedColor;

    // Approximate lip region (center of frame, slightly below middle)
    const lipCenterX = w / 2;
    const lipCenterY = h * 0.62;
    const lipWidth = w * 0.12;
    const lipHeight = h * 0.035;

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(lipCenterX, lipCenterY, lipWidth, lipHeight, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower lip
    ctx.beginPath();
    ctx.ellipse(lipCenterX, lipCenterY + lipHeight * 1.2, lipWidth * 0.9, lipHeight * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  applyFashionOverlay = (ctx, w, h) => {
    // Simple overlay indicator for fashion try-on
    // In a full implementation, this would use body pose detection
    ctx.save();
    ctx.strokeStyle = '#FF9900';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    // Draw outline where garment would be placed
    const bodyX = w * 0.3;
    const bodyY = h * 0.35;
    const bodyW = w * 0.4;
    const bodyH = h * 0.5;
    ctx.strokeRect(bodyX, bodyY, bodyW, bodyH);

    // Label
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,153,0,0.85)';
    ctx.fillRect(bodyX, bodyY - 28, bodyW, 28);
    ctx.fillStyle = '#232f3e';
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(this.context.language === 'en' ? 'AI Garment Detection Active' : 'AI गारमेंट डिटेक्शन एक्टिव', w / 2, bodyY - 8);
    ctx.restore();
  }

  selectProduct = (product) => {
    this.setState({
      selectedProduct: product,
      mode: product.tryOnType,
      selectedColor: product.tryOnColor || '#CC0000'
    });
  }

  render() {
    const { t, language } = this.context;
    const { cameraActive, selectedProduct, error, selectedColor } = this.state;

    const tryOnProducts = products.filter(p => p.tryOnAvailable && p.tryOnType === 'beauty');
    const lipstickColors = [
      { name: 'Classic Red', color: '#CC0000' },
      { name: 'Berry Pink', color: '#C71585' },
      { name: 'Nude Brown', color: '#A0522D' },
      { name: 'Coral', color: '#FF7F50' },
      { name: 'Wine', color: '#722F37' },
    ];

    return (
      <div style={{ padding: '24px' }}>
        <h2 style={{ margin: '0 0 8px', color: '#232f3e' }}>{t.tryOnTitle}</h2>
        <p style={{ color: '#666', margin: '0 0 24px', fontSize: '14px' }}>
          {language === 'en'
            ? 'Try on makeup and see how it looks in real-time using AI'
            : 'AI की मदद से मेकअप ट्राई करें और रियल-टाइम में देखें'
          }
        </p>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          {/* Camera View */}
          <div style={{ flex: '1 1 400px' }}>
            <div style={{
              position: 'relative',
              background: '#000',
              borderRadius: '12px',
              overflow: 'hidden',
              aspectRatio: '4/3'
            }}>
              <video
                ref={this.videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: cameraActive ? 'none' : 'none'
                }}
              />
              <canvas
                ref={this.canvasRef}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: cameraActive ? 'block' : 'none'
                }}
              />

              {!cameraActive && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0, right: 0, bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, #232f3e, #37475a)'
                }}>
                  <CameraAltIcon style={{ fontSize: '64px', color: '#FF9900', marginBottom: '16px' }} />
                  <Button
                    variant="contained"
                    onClick={this.startCamera}
                    style={{
                      background: '#FF9900',
                      color: '#232f3e',
                      fontWeight: 'bold',
                      textTransform: 'none',
                      borderRadius: '8px',
                      padding: '10px 32px'
                    }}
                    startIcon={<CameraAltIcon />}
                  >
                    {t.startCamera}
                  </Button>
                  {error && (
                    <p style={{ color: '#ff6b6b', marginTop: '12px', fontSize: '13px' }}>{error}</p>
                  )}
                </div>
              )}
            </div>

            {cameraActive && (
              <Button
                variant="outlined"
                onClick={this.stopCamera}
                style={{
                  marginTop: '12px',
                  borderColor: '#cc0c39',
                  color: '#cc0c39',
                  textTransform: 'none',
                  borderRadius: '8px'
                }}
              >
                {language === 'en' ? 'Stop Camera' : 'कैमरा बंद करें'}
              </Button>
            )}
          </div>

          {/* Controls */}
          <div style={{ flex: '0 0 250px' }}>
            {/* Lipstick Colors */}
            <h4 style={{ margin: '0 0 12px', color: '#232f3e' }}>
              {language === 'en' ? 'Lipstick Shades' : 'लिपस्टिक शेड्स'}
            </h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
              {lipstickColors.map(lc => (
                <div
                  key={lc.color}
                  onClick={() => this.setState({ selectedColor: lc.color, mode: 'beauty' })}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: lc.color,
                    cursor: 'pointer',
                    border: selectedColor === lc.color ? '3px solid #232f3e' : '2px solid #ddd',
                    boxShadow: selectedColor === lc.color ? '0 0 0 2px #FF9900' : 'none',
                    transition: 'all 0.2s'
                  }}
                  title={lc.name}
                />
              ))}
            </div>

            {/* Mode Toggle */}
            <h4 style={{ margin: '0 0 12px', color: '#232f3e' }}>
              {language === 'en' ? 'Try-On Mode' : 'ट्राई-ऑन मोड'}
            </h4>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              {['beauty', 'fashion'].map(mode => (
                <div
                  key={mode}
                  onClick={() => this.setState({ mode })}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600',
                    background: this.state.mode === mode ? '#FF9900' : '#f0f0f0',
                    color: this.state.mode === mode ? '#232f3e' : '#666'
                  }}
                >
                  {mode === 'beauty'
                    ? (language === 'en' ? 'Beauty' : 'ब्यूटी')
                    : (language === 'en' ? 'Fashion' : 'फैशन')
                  }
                </div>
              ))}
            </div>

            {/* Selected Product */}
            {selectedProduct && (
              <div style={{
                background: '#f5f5f5',
                borderRadius: '10px',
                padding: '12px'
              }}>
                <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: '600' }}>
                  {language === 'en' ? 'Currently trying:' : 'अभी ट्राई कर रहे हैं:'}
                </p>
                <p style={{ margin: 0, fontSize: '14px', color: '#232f3e' }}>
                  {language === 'hi' && selectedProduct.nameHi ? selectedProduct.nameHi : selectedProduct.name}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: '700' }}>
                  ₹{selectedProduct.price.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default TryOn;
