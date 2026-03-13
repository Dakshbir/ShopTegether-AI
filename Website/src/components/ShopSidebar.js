import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { Button, IconButton } from '@material-ui/core';
import ThumbUpIcon from '@material-ui/icons/ThumbUp';
import ThumbDownIcon from '@material-ui/icons/ThumbDown';
import DeleteIcon from '@material-ui/icons/Delete';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';

// ── Confetti burst: canvas overlay, pure JS, no deps ──────────────────────
function ConfettiBurst({ active, onDone }) {
  const canvasRef = React.useRef(null);
  const animRef = React.useRef(null);

  React.useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width  = canvas.offsetWidth  || 300;
    const H = canvas.height = canvas.offsetHeight || 160;

    const COLORS = ['#FF9900', '#388e3c', '#232f3e', '#CC0000', '#C71585', '#FF7F50', '#ffcc00'];
    const particles = Array.from({ length: 48 }, () => ({
      x:  W * 0.5 + (Math.random() - 0.5) * W * 0.4,
      y:  H * 0.35,
      vx: (Math.random() - 0.5) * 7,
      vy: -(Math.random() * 9 + 3),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      w: Math.random() * 9 + 4,
      h: Math.random() * 5 + 3,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.25,
      alpha: 1,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, W, H);
      let alive = false;
      particles.forEach(p => {
        p.x   += p.vx;
        p.y   += p.vy;
        p.vy  += 0.35;       // gravity
        p.rot += p.rotV;
        p.alpha -= 0.013;
        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle   = p.color;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      if (alive) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        if (onDone) onDone();
      }
    };
    animate();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [active, onDone]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 10,
        borderRadius: '10px',
      }}
    />
  );
}

// ── Main component ─────────────────────────────────────────────────────────
class ShopSidebar extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = {
      // set of productIds currently showing confetti
      burstIds: new Set(),
      // set of productIds that have already been celebrated (avoid re-trigger)
      celebratedIds: new Set(),
    };
  }

  componentDidUpdate(prevProps) {
    const { wishlist, participants } = this.props;
    const prevWishlist = prevProps.wishlist;

    wishlist.forEach(item => {
      const upVotes   = item.votesUp ? item.votesUp.length : 0;
      const isApproved = participants > 1 && upVotes > participants / 2;

      if (!isApproved) return;
      if (this.state.celebratedIds.has(item.productId)) return;

      const prev = prevWishlist.find(p => p.productId === item.productId);
      const prevUp = prev && prev.votesUp ? prev.votesUp.length : 0;
      const wasApproved = participants > 1 && prevUp > participants / 2;

      if (!wasApproved) {
        // Newly approved — fire confetti!
        this.setState(s => ({
          burstIds:      new Set([...s.burstIds, item.productId]),
          celebratedIds: new Set([...s.celebratedIds, item.productId]),
        }));
      }
    });
  }

  clearBurst = (productId) => {
    this.setState(s => {
      const next = new Set(s.burstIds);
      next.delete(productId);
      return { burstIds: next };
    });
  }

  render() {
    const { t, language } = this.context;
    const { wishlist, username, onVote, onRemove, participants } = this.props;
    const { burstIds } = this.state;

    return (
      <div style={{
        width: '100%', height: '100%', background: '#fafafa',
        display: 'flex', flexDirection: 'column', borderLeft: '1px solid #eee'
      }}>
        {/* Header */}
        <div style={{ padding: '16px', borderBottom: '1px solid #eee', background: 'white' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '16px', color: '#232f3e' }}>
            {t.sharedWishlist}
          </h3>
          <div style={{ fontSize: '12px', color: '#888' }}>
            {participants} {language === 'en' ? 'in this session' : 'इस सेशन में'}
          </div>
        </div>

        {/* Wishlist Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
          {wishlist.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#888' }}>
              <ShoppingCartIcon style={{ fontSize: '48px', color: '#ddd', marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', margin: '0 0 16px' }}>{t.noItemsYet}</p>
              <Button
                variant="outlined" size="small"
                onClick={() => window.open('/shop', '_blank')}
                style={{ borderColor: '#FF9900', color: '#FF9900', textTransform: 'none', borderRadius: '20px', fontSize: '13px' }}
              >
                {t.browseProducts}
              </Button>
            </div>
          ) : (
            wishlist.map((item, index) => {
              const upVotes    = item.votesUp   ? item.votesUp.length   : 0;
              const downVotes  = item.votesDown ? item.votesDown.length : 0;
              const isApproved = participants > 1 && upVotes > participants / 2;
              const name       = language === 'hi' && item.nameHi ? item.nameHi : item.name;
              const hasBurst   = burstIds.has(item.productId);

              return (
                <div
                  key={index}
                  style={{
                    position: 'relative',
                    background: 'white',
                    borderRadius: '10px',
                    padding: '12px',
                    marginBottom: '10px',
                    boxShadow: isApproved
                      ? '0 2px 12px rgba(56,142,60,0.18)'
                      : '0 1px 4px rgba(0,0,0,0.06)',
                    border: isApproved ? '2px solid #388e3c' : '1px solid #eee',
                    transition: 'box-shadow 0.3s, border 0.3s',
                    overflow: 'hidden',
                  }}
                >
                  {/* Confetti overlay */}
                  <ConfettiBurst
                    active={hasBurst}
                    onDone={() => this.clearBurst(item.productId)}
                  />

                  {/* Group Approved banner */}
                  {isApproved && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      marginBottom: '8px',
                      background: 'linear-gradient(90deg, #e8f5e9, #f1f8f1)',
                      borderRadius: '6px', padding: '5px 8px',
                    }}>
                      <CheckCircleIcon style={{ fontSize: '16px', color: '#388e3c' }} />
                      <span style={{ color: '#388e3c', fontSize: '12px', fontWeight: '800', letterSpacing: '0.3px' }}>
                        {t.groupApproved}
                      </span>
                      <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#388e3c' }}>
                        🎉
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <img
                      src={item.image} alt={item.name}
                      style={{ width: '60px', height: '60px', borderRadius: '6px', objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        margin: '0 0 2px', fontSize: '13px', fontWeight: '500',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {name}
                      </p>
                      <p style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: '700', color: '#232f3e' }}>
                        ₹{item.price.toLocaleString()}
                      </p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#888' }}>
                        {language === 'en' ? 'Added by' : 'जोड़ा'} {item.addedBy}
                      </p>
                    </div>
                  </div>

                  {/* Voting row */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f0f0f0'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <IconButton
                        size="small"
                        onClick={() => onVote(item.productId, 'up')}
                        style={{
                          color: item.votesUp && item.votesUp.includes(username) ? '#388e3c' : '#bbb',
                          background: item.votesUp && item.votesUp.includes(username) ? 'rgba(56,142,60,0.08)' : 'transparent',
                        }}
                      >
                        <ThumbUpIcon style={{ fontSize: '18px' }} />
                      </IconButton>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#388e3c', minWidth: '14px' }}>
                        {upVotes}
                      </span>

                      <IconButton
                        size="small"
                        onClick={() => onVote(item.productId, 'down')}
                        style={{
                          color: item.votesDown && item.votesDown.includes(username) ? '#cc0c39' : '#bbb',
                          marginLeft: '4px',
                        }}
                      >
                        <ThumbDownIcon style={{ fontSize: '18px' }} />
                      </IconButton>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#cc0c39', minWidth: '14px' }}>
                        {downVotes}
                      </span>
                    </div>

                    <IconButton size="small" onClick={() => onRemove(item.productId)} style={{ color: '#ccc' }}>
                      <DeleteIcon style={{ fontSize: '18px' }} />
                    </IconButton>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Browse Products footer */}
        <div style={{ padding: '12px', borderTop: '1px solid #eee', background: 'white' }}>
          <Button
            variant="contained" fullWidth
            onClick={() => window.open('/shop', '_blank')}
            style={{
              background: '#FF9900', color: '#232f3e',
              fontWeight: 'bold', textTransform: 'none',
              borderRadius: '8px', padding: '10px'
            }}
            startIcon={<ShoppingCartIcon />}
          >
            {t.browseProducts}
          </Button>
        </div>
      </div>
    );
  }
}

export default ShopSidebar;
