import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import Navbar from '../components/Navbar';
import { Button } from '@material-ui/core';
import { trackOrder } from '../components/RecommendationEngine';

const STEPS = ['Cart Review', 'Delivery Address', 'Payment', 'Confirmation'];

const PAYMENT_METHODS = [
  { id: 'upi',     icon: '📱', label: 'UPI',           sublabel: 'PhonePe, GPay, Paytm, BHIM' },
  { id: 'card',    icon: '💳', label: 'Credit / Debit Card', sublabel: 'Visa, Mastercard, RuPay' },
  { id: 'netbank', icon: '🏦', label: 'Net Banking',   sublabel: 'SBI, HDFC, ICICI, Axis & more' },
  { id: 'emi',     icon: '📅', label: 'EMI',           sublabel: 'No-cost EMI available on ₹3,000+' },
  { id: 'wallet',  icon: '👛', label: 'Wallets',       sublabel: 'Paytm Wallet, Amazon Pay, Freecharge' },
  { id: 'cod',     icon: '💵', label: 'Cash on Delivery', sublabel: 'Pay when you receive' },
];

const UPI_APPS = [
  { id:'phonepe', label:'PhonePe', color:'#5f259f' },
  { id:'gpay',    label:'Google Pay', color:'#1a73e8' },
  { id:'paytm',   label:'Paytm', color:'#00baf2' },
  { id:'bhim',    label:'BHIM', color:'#1b3a6b' },
];

class CheckoutPage extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = {
      step: 0,
      cart: [],
      // Address form
      name: '', phone: '', pincode: '', address: '', city: '', state: '',
      addressSaved: false,
      // Payment
      payMethod: 'upi',
      upiApp: 'phonepe',
      upiId: '',
      cardNumber: '', cardExpiry: '', cardCvv: '', cardName: '',
      bank: 'sbi',
      // UX
      processing: false,
      orderId: '',
    };
  }

  componentDidMount() {
    // Load cart from localStorage
    try {
      const cart = JSON.parse(localStorage.getItem('shopTogether_cart') || '[]');
      this.setState({ cart });
    } catch(e) {
      this.setState({ cart: [] });
    }
  }

  get cartTotal() {
    return this.state.cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);
  }

  get cartCount() {
    return this.state.cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  nextStep = () => this.setState(s => ({ step: Math.min(s.step + 1, 3) }));
  prevStep = () => this.setState(s => ({ step: Math.max(s.step - 1, 0) }));

  placeOrder = () => {
    this.setState({ processing: true });
    // Simulate payment processing
    setTimeout(() => {
      const orderId = 'OD' + Date.now().toString().slice(-10);
      trackOrder(this.state.cart.map(i => i.id));
      localStorage.removeItem('shopTogether_cart');
      this.setState({ processing: false, orderId, step: 3 });
    }, 2200);
  }

  renderStepIndicator() {
    const { step } = this.state;
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:0, marginBottom:'28px' }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' }}>
              <div style={{
                width:'32px', height:'32px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:'700', fontSize:'13px',
                background: i < step ? '#388e3c' : i === step ? '#FF9900' : '#e0e0e0',
                color: i <= step ? 'white' : '#999',
              }}>
                {i < step ? '✓' : i+1}
              </div>
              <span style={{ fontSize:'11px', color: i===step?'#232f3e':'#aaa', fontWeight: i===step?'600':'400', whiteSpace:'nowrap' }}>{s}</span>
            </div>
            {i < STEPS.length-1 && (
              <div style={{ width:'60px', height:'2px', background: i < step ? '#388e3c' : '#e0e0e0', margin:'0 4px', marginBottom:'20px' }} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  renderCart() {
    const { cart } = this.state;
    if (cart.length === 0) {
      return (
        <div style={{ textAlign:'center', padding:'40px 20px' }}>
          <div style={{ fontSize:'48px', marginBottom:'16px' }}>🛒</div>
          <h3 style={{ color:'#232f3e' }}>Your cart is empty</h3>
          <Button variant="contained" onClick={() => window.location.href='/shop'} style={{ background:'#FF9900', color:'#232f3e', textTransform:'none', marginTop:'16px' }}>
            Continue Shopping
          </Button>
        </div>
      );
    }
    return (
      <div>
        <h3 style={{ color:'#232f3e', marginBottom:'16px' }}>Order Summary ({this.cartCount} items)</h3>
        {cart.map((item, i) => (
          <div key={i} style={{ display:'flex', gap:'12px', padding:'12px 0', borderBottom:'1px solid #f0f0f0' }}>
            <img src={item.image} alt={item.name} style={{ width:'64px', height:'64px', borderRadius:'6px', objectFit:'cover' }} onError={e=>e.target.style.display='none'} />
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontWeight:'600', fontSize:'14px', color:'#232f3e' }}>{item.name}</p>
              {item.selectedSize && <p style={{ margin:'0 0 2px', fontSize:'12px', color:'#888' }}>Size: {item.selectedSize}</p>}
              {item.brand && <p style={{ margin:'0 0 2px', fontSize:'12px', color:'#888' }}>Brand: {item.brand}</p>}
              <p style={{ margin:0, fontWeight:'700', color:'#232f3e' }}>₹{(item.price*(item.qty||1)).toLocaleString()}</p>
            </div>
            <div style={{ fontSize:'12px', color:'#888', textAlign:'right' }}>
              <p style={{ margin:'0 0 4px' }}>Qty: {item.qty||1}</p>
              <p style={{ margin:0, textDecoration:'line-through', color:'#bbb' }}>₹{(item.originalPrice*(item.qty||1)).toLocaleString()}</p>
            </div>
          </div>
        ))}
        {/* Price breakdown */}
        <div style={{ background:'#f9f9f9', borderRadius:'8px', padding:'14px', margin:'16px 0' }}>
          {[
            ['Subtotal', `₹${this.cartTotal.toLocaleString()}`],
            ['Discount', `- ₹${Math.round(this.cartTotal*0.05).toLocaleString()}`],
            ['Delivery', this.cartTotal > 499 ? 'FREE' : '₹49'],
          ].map(([k,v]) => (
            <div key={k} style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px', fontSize:'14px' }}>
              <span style={{ color:'#666' }}>{k}</span>
              <span style={{ color: k==='Discount'?'#388e3c':'#232f3e', fontWeight:'500' }}>{v}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', paddingTop:'10px', borderTop:'1px solid #ddd', fontWeight:'700', fontSize:'16px' }}>
            <span>Total Amount</span>
            <span style={{ color:'#232f3e' }}>₹{Math.round(this.cartTotal * 0.95 + (this.cartTotal > 499 ? 0 : 49)).toLocaleString()}</span>
          </div>
          <p style={{ margin:'8px 0 0', fontSize:'12px', color:'#388e3c', fontWeight:'600' }}>
            You save ₹{Math.round(this.cartTotal * 0.05).toLocaleString()} on this order 🎉
          </p>
        </div>
        <Button variant="contained" fullWidth onClick={this.nextStep} style={{ background:'#FF9900', color:'#232f3e', fontWeight:'bold', padding:'12px', borderRadius:'8px', textTransform:'none', fontSize:'16px' }}>
          Proceed to Delivery →
        </Button>
      </div>
    );
  }

  renderAddress() {
    const s = this.state;
    const field = (label, key, placeholder, type='text') => (
      <div style={{ marginBottom:'14px' }}>
        <label style={{ fontSize:'12px', color:'#666', display:'block', marginBottom:'4px', fontWeight:'600' }}>{label}</label>
        <input type={type} value={s[key]} onChange={e=>this.setState({[key]:e.target.value})} placeholder={placeholder}
          style={{ width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box', outline:'none' }}
          onFocus={e=>e.target.style.borderColor='#FF9900'} onBlur={e=>e.target.style.borderColor='#ddd'} />
      </div>
    );
    return (
      <div>
        <h3 style={{ color:'#232f3e', marginBottom:'20px' }}>Delivery Address</h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' }}>
          <div style={{ gridColumn:'1/-1' }}>
            {field('Full Name *','name','e.g. Priya Sharma')}
          </div>
          {field('Mobile Number *','phone','10-digit mobile number','tel')}
          {field('Pincode *','pincode','6-digit pincode')}
          <div style={{ gridColumn:'1/-1' }}>
            {field('Address (House/Flat/Block) *','address','Building name, street, area')}
          </div>
          {field('City *','city','e.g. Indore')}
          {field('State *','state','e.g. Madhya Pradesh')}
        </div>
        <div style={{ display:'flex', gap:'12px', marginTop:'8px' }}>
          <Button variant="outlined" onClick={this.prevStep} style={{ flex:1, borderColor:'#ddd', color:'#666', textTransform:'none', borderRadius:'8px', padding:'10px' }}>
            ← Back
          </Button>
          <Button variant="contained" onClick={this.nextStep}
            disabled={!s.name || !s.phone || !s.pincode || !s.address || !s.city || !s.state}
            style={{ flex:2, background:'#FF9900', color:'#232f3e', fontWeight:'bold', textTransform:'none', borderRadius:'8px', padding:'10px' }}>
            Save & Continue →
          </Button>
        </div>
      </div>
    );
  }

  renderPayment() {
    const { payMethod, upiApp, upiId, cardNumber, cardExpiry, cardCvv, cardName, bank, processing } = this.state;
    const BANKS = [
      {id:'sbi',label:'State Bank of India'},{id:'hdfc',label:'HDFC Bank'},{id:'icici',label:'ICICI Bank'},
      {id:'axis',label:'Axis Bank'},{id:'kotak',label:'Kotak Mahindra'},{id:'pnb',label:'Punjab National Bank'},
    ];
    return (
      <div>
        <h3 style={{ color:'#232f3e', marginBottom:'4px' }}>Choose Payment Method</h3>
        <p style={{ color:'#888', fontSize:'13px', marginBottom:'20px' }}>All payment methods are 100% secure & encrypted</p>

        <div style={{ display:'flex', gap:'16px', flexWrap:'wrap' }}>
          {/* Payment Method List */}
          <div style={{ flex:'0 0 240px' }}>
            {PAYMENT_METHODS.map(m => (
              <div key={m.id} onClick={()=>this.setState({payMethod:m.id})} style={{
                padding:'12px 14px', border: payMethod===m.id?'2px solid #FF9900':'1px solid #ddd',
                borderRadius:'8px', marginBottom:'8px', cursor:'pointer',
                background: payMethod===m.id?'rgba(255,153,0,0.06)':'white',
                display:'flex', alignItems:'center', gap:'12px',
              }}>
                <span style={{ fontSize:'20px' }}>{m.icon}</span>
                <div>
                  <p style={{ margin:0, fontWeight:'600', fontSize:'13px', color:'#232f3e' }}>{m.label}</p>
                  <p style={{ margin:0, fontSize:'11px', color:'#888' }}>{m.sublabel}</p>
                </div>
                {payMethod===m.id && <span style={{ marginLeft:'auto', color:'#FF9900', fontWeight:'700' }}>●</span>}
              </div>
            ))}
          </div>

          {/* Payment Method Detail */}
          <div style={{ flex:1, minWidth:'200px' }}>
            {payMethod==='upi' && (
              <div>
                <p style={{ fontWeight:'600', color:'#232f3e', marginBottom:'12px' }}>Select UPI App</p>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'16px' }}>
                  {UPI_APPS.map(app => (
                    <div key={app.id} onClick={()=>this.setState({upiApp:app.id})} style={{
                      padding:'10px', borderRadius:'8px', cursor:'pointer', textAlign:'center',
                      border: upiApp===app.id?`2px solid ${app.color}`:'1px solid #ddd',
                      background: upiApp===app.id?`${app.color}15`:'white',
                    }}>
                      <p style={{ margin:0, fontWeight:'700', color:app.color, fontSize:'13px' }}>{app.label}</p>
                    </div>
                  ))}
                </div>
                <label style={{ fontSize:'12px', color:'#666', display:'block', marginBottom:'4px', fontWeight:'600' }}>Or enter UPI ID</label>
                <input value={upiId} onChange={e=>this.setState({upiId:e.target.value})} placeholder="yourname@upi"
                  style={{ width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box' }} />
                <p style={{ fontSize:'11px', color:'#888', marginTop:'6px' }}>e.g. 9876543210@phonepe or user@oksbi</p>
              </div>
            )}

            {payMethod==='card' && (
              <div>
                <p style={{ fontWeight:'600', color:'#232f3e', marginBottom:'12px' }}>Card Details</p>
                {[
                  ['Card Number','cardNumber','1234 5678 9012 3456'],
                  ['Name on Card','cardName','As printed on card'],
                ].map(([label,key,ph]) => (
                  <div key={key} style={{ marginBottom:'12px' }}>
                    <label style={{ fontSize:'12px', color:'#666', display:'block', marginBottom:'4px', fontWeight:'600' }}>{label}</label>
                    <input value={this.state[key]} onChange={e=>this.setState({[key]:e.target.value})} placeholder={ph}
                      style={{ width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box' }} />
                  </div>
                ))}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                  <div>
                    <label style={{ fontSize:'12px', color:'#666', display:'block', marginBottom:'4px', fontWeight:'600' }}>Expiry (MM/YY)</label>
                    <input value={cardExpiry} onChange={e=>this.setState({cardExpiry:e.target.value})} placeholder="MM/YY"
                      style={{ width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box' }} />
                  </div>
                  <div>
                    <label style={{ fontSize:'12px', color:'#666', display:'block', marginBottom:'4px', fontWeight:'600' }}>CVV</label>
                    <input type="password" value={cardCvv} onChange={e=>this.setState({cardCvv:e.target.value})} placeholder="•••" maxLength={4}
                      style={{ width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box' }} />
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginTop:'10px', fontSize:'12px', color:'#888' }}>
                  <span>🔒</span><span>Your card data is encrypted with 256-bit SSL</span>
                </div>
              </div>
            )}

            {payMethod==='netbank' && (
              <div>
                <p style={{ fontWeight:'600', color:'#232f3e', marginBottom:'12px' }}>Select Your Bank</p>
                {BANKS.map(b => (
                  <div key={b.id} onClick={()=>this.setState({bank:b.id})} style={{
                    padding:'10px 12px', border: bank===b.id?'2px solid #FF9900':'1px solid #eee',
                    borderRadius:'6px', marginBottom:'6px', cursor:'pointer', fontSize:'13px',
                    background: bank===b.id?'rgba(255,153,0,0.06)':'white',
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                  }}>
                    <span>{b.label}</span>
                    {bank===b.id && <span style={{ color:'#FF9900' }}>✓</span>}
                  </div>
                ))}
              </div>
            )}

            {payMethod==='cod' && (
              <div style={{ background:'#e8f5e9', borderRadius:'10px', padding:'16px' }}>
                <p style={{ fontWeight:'700', color:'#2e7d32', margin:'0 0 8px' }}>💵 Cash on Delivery</p>
                <p style={{ color:'#555', fontSize:'13px', margin:0 }}>Pay in cash when your order arrives. Available for orders under ₹10,000.</p>
                <p style={{ color:'#888', fontSize:'12px', margin:'8px 0 0' }}>COD charge: ₹29 (waived for orders above ₹999)</p>
              </div>
            )}

            {payMethod==='emi' && (
              <div>
                <p style={{ fontWeight:'600', color:'#232f3e', marginBottom:'12px' }}>No-cost EMI Plans</p>
                {[
                  {months:3, monthly:Math.round(this.cartTotal/3), extra:0},
                  {months:6, monthly:Math.round(this.cartTotal/6), extra:0},
                  {months:9, monthly:Math.round(this.cartTotal/9*1.01), extra:1},
                  {months:12,monthly:Math.round(this.cartTotal/12*1.02),extra:2},
                ].map(p => (
                  <div key={p.months} style={{ padding:'10px 12px', border:'1px solid #eee', borderRadius:'6px', marginBottom:'6px', cursor:'pointer', fontSize:'13px', display:'flex', justifyContent:'space-between', alignItems:'center' }}
                    onClick={()=>this.setState({payMethod:'emi'})}>
                    <span><strong>{p.months} months</strong> × ₹{p.monthly.toLocaleString()}/mo</span>
                    <span style={{ fontSize:'11px', color: p.extra===0?'#388e3c':'#888' }}>{p.extra===0?'No cost EMI':`+${p.extra}% interest`}</span>
                  </div>
                ))}
              </div>
            )}

            {payMethod==='wallet' && (
              <div>
                <p style={{ fontWeight:'600', color:'#232f3e', marginBottom:'12px' }}>Select Wallet</p>
                {[
                  {id:'paytm',label:'Paytm Wallet',balance:'₹1,240'},
                  {id:'amazonpay',label:'Amazon Pay',balance:'₹350'},
                  {id:'freecharge',label:'Freecharge',balance:'₹0'},
                ].map(w => (
                  <div key={w.id} style={{ padding:'12px', border:'1px solid #eee', borderRadius:'8px', marginBottom:'8px', cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ fontWeight:'600', fontSize:'13px' }}>{w.label}</span>
                    <span style={{ fontSize:'12px', color:'#888' }}>Balance: {w.balance}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order total & Pay button */}
        <div style={{ background:'#f9f9f9', borderRadius:'10px', padding:'14px', margin:'20px 0 0', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'12px' }}>
          <div>
            <p style={{ margin:0, fontSize:'14px', color:'#666' }}>Total Amount</p>
            <p style={{ margin:0, fontSize:'22px', fontWeight:'800', color:'#232f3e' }}>
              ₹{Math.round(this.cartTotal * 0.95 + (this.cartTotal > 499 ? 0 : 49)).toLocaleString()}
            </p>
          </div>
          <div style={{ display:'flex', gap:'10px' }}>
            <Button variant="outlined" onClick={this.prevStep} style={{ borderColor:'#ddd', color:'#666', textTransform:'none', borderRadius:'8px' }}>
              ← Back
            </Button>
            <Button variant="contained" onClick={this.placeOrder} disabled={processing}
              style={{ background: processing?'#aaa':'#FF9900', color:'#232f3e', fontWeight:'bold', textTransform:'none', borderRadius:'8px', padding:'10px 32px', fontSize:'15px', minWidth:'160px' }}>
              {processing ? '⏳ Processing...' : '🔒 Pay Now'}
            </Button>
          </div>
        </div>
        <div style={{ display:'flex', gap:'6px', alignItems:'center', marginTop:'10px', fontSize:'12px', color:'#888' }}>
          <span>🔒</span><span>Secured by 256-bit SSL encryption. Your payment is safe.</span>
        </div>
      </div>
    );
  }

  renderConfirmation() {
    const { orderId, name } = this.state;
    return (
      <div style={{ textAlign:'center', padding:'32px 16px' }}>
        <div style={{ fontSize:'72px', marginBottom:'16px', animation:'bounce 0.5s' }}>🎉</div>
        <h2 style={{ color:'#2e7d32', marginBottom:'8px' }}>Order Placed Successfully!</h2>
        <p style={{ color:'#666', fontSize:'15px', marginBottom:'20px' }}>
          Thank you, <strong>{name || 'Shopper'}</strong>! Your order has been confirmed.
        </p>
        <div style={{ background:'#f0faf0', border:'1px solid #c8e6c9', borderRadius:'12px', padding:'20px', display:'inline-block', minWidth:'280px', marginBottom:'24px' }}>
          <p style={{ margin:'0 0 8px', fontSize:'13px', color:'#888' }}>Order ID</p>
          <p style={{ margin:'0 0 16px', fontSize:'20px', fontWeight:'800', color:'#232f3e', letterSpacing:'1px' }}>{orderId}</p>
          <p style={{ margin:'0 0 6px', fontSize:'13px', color:'#888' }}>Estimated Delivery</p>
          <p style={{ margin:0, fontSize:'16px', fontWeight:'700', color:'#2e7d32' }}>
            {new Date(Date.now() + 4*24*3600*1000).toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'})} – {new Date(Date.now() + 7*24*3600*1000).toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'})}
          </p>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap' }}>
          <Button variant="contained" onClick={() => window.location.href='/'} style={{ background:'#FF9900', color:'#232f3e', fontWeight:'bold', textTransform:'none', borderRadius:'8px', padding:'10px 24px' }}>
            Continue Shopping
          </Button>
          <Button variant="outlined" onClick={() => window.location.href='/shop'} style={{ borderColor:'#232f3e', color:'#232f3e', fontWeight:'600', textTransform:'none', borderRadius:'8px', padding:'10px 24px' }}>
            Browse Products
          </Button>
        </div>
        {/* Sharing nudge */}
        <div style={{ background:'#fff8e1', borderRadius:'10px', padding:'14px', marginTop:'24px', fontSize:'13px', color:'#795548' }}>
          <strong>💡 Shop with friends next time!</strong><br/>
          Create a ShopTogether room and shop together via video call.
          <Button size="small" onClick={() => { const room=Math.random().toString(36).slice(2,7); window.location.href='/'+room; }} style={{ display:'block', margin:'8px auto 0', background:'#FF9900', color:'#232f3e', textTransform:'none', fontWeight:'600', fontSize:'12px', borderRadius:'6px' }}>
            Start a Group Shopping Session
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { step } = this.state;
    return (
      <div style={{ minHeight:'100vh', background:'#f5f5f5' }}>
        <Navbar />
        <div style={{ maxWidth:'900px', margin:'0 auto', padding:'24px 16px' }}>
          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'24px' }}>
            <h1 style={{ margin:0, fontSize:'22px', color:'#232f3e' }}>Checkout</h1>
            <span style={{ fontSize:'12px', color:'#888', background:'#e8f5e9', padding:'3px 10px', borderRadius:'10px', color:'#2e7d32' }}>
              🔒 Secure Checkout
            </span>
          </div>

          {this.renderStepIndicator()}

          <div style={{ background:'white', borderRadius:'12px', padding:'24px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>
            {step === 0 && this.renderCart()}
            {step === 1 && this.renderAddress()}
            {step === 2 && this.renderPayment()}
            {step === 3 && this.renderConfirmation()}
          </div>

          {/* Trust badges */}
          {step < 3 && (
            <div style={{ display:'flex', gap:'16px', justifyContent:'center', marginTop:'20px', flexWrap:'wrap' }}>
              {['🔒 Secure Payment','🚚 Free Delivery ₹499+','↩️ Easy Returns','✅ 100% Authentic'].map(b=>(
                <span key={b} style={{ fontSize:'12px', color:'#888', display:'flex', alignItems:'center', gap:'4px' }}>{b}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default CheckoutPage;
