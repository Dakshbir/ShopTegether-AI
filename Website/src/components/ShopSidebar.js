import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { Button, IconButton } from '@material-ui/core';
import ThumbUpIcon from '@material-ui/icons/ThumbUp';
import ThumbDownIcon from '@material-ui/icons/ThumbDown';
import DeleteIcon from '@material-ui/icons/Delete';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import StarIcon from '@material-ui/icons/Star';

class ShopSidebar extends Component {
  static contextType = LanguageContext;

  render() {
    const { t, language } = this.context;
    const { wishlist, username, onVote, onRemove, participants } = this.props;

    return (
      <div style={{
        width: '100%',
        height: '100%',
        background: '#fafafa',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid #eee'
      }}>
        {/* Header */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid #eee',
          background: 'white'
        }}>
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
                variant="outlined"
                size="small"
                onClick={() => window.open('/shop', '_blank')}
                style={{
                  borderColor: '#FF9900',
                  color: '#FF9900',
                  textTransform: 'none',
                  borderRadius: '20px',
                  fontSize: '13px'
                }}
              >
                {t.browseProducts}
              </Button>
            </div>
          ) : (
            wishlist.map((item, index) => {
              const totalVotes = (item.votesUp ? item.votesUp.length : 0) + (item.votesDown ? item.votesDown.length : 0);
              const upVotes = item.votesUp ? item.votesUp.length : 0;
              const isApproved = participants > 1 && upVotes > participants / 2;
              const name = language === 'hi' && item.nameHi ? item.nameHi : item.name;

              return (
                <div key={index} style={{
                  background: 'white',
                  borderRadius: '10px',
                  padding: '12px',
                  marginBottom: '10px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  border: isApproved ? '2px solid #388e3c' : '1px solid #eee'
                }}>
                  {isApproved && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginBottom: '8px',
                      color: '#388e3c',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      <CheckCircleIcon style={{ fontSize: '16px' }} />
                      {t.groupApproved}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '6px',
                        objectFit: 'cover'
                      }}
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        margin: '0 0 2px',
                        fontSize: '13px',
                        fontWeight: '500',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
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

                  {/* Voting */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '8px',
                    paddingTop: '8px',
                    borderTop: '1px solid #f0f0f0'
                  }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <IconButton
                        size="small"
                        onClick={() => onVote(item.productId, 'up')}
                        style={{
                          color: item.votesUp && item.votesUp.includes(username) ? '#388e3c' : '#bbb',
                          background: item.votesUp && item.votesUp.includes(username) ? 'rgba(56,142,60,0.08)' : 'transparent'
                        }}
                      >
                        <ThumbUpIcon style={{ fontSize: '18px' }} />
                      </IconButton>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#388e3c', lineHeight: '32px' }}>
                        {upVotes}
                      </span>

                      <IconButton
                        size="small"
                        onClick={() => onVote(item.productId, 'down')}
                        style={{
                          color: item.votesDown && item.votesDown.includes(username) ? '#cc0c39' : '#bbb',
                          marginLeft: '4px'
                        }}
                      >
                        <ThumbDownIcon style={{ fontSize: '18px' }} />
                      </IconButton>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#cc0c39', lineHeight: '32px' }}>
                        {item.votesDown ? item.votesDown.length : 0}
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

        {/* Browse Products Button */}
        <div style={{ padding: '12px', borderTop: '1px solid #eee', background: 'white' }}>
          <Button
            variant="contained"
            fullWidth
            onClick={() => window.open('/shop', '_blank')}
            style={{
              background: '#FF9900',
              color: '#232f3e',
              fontWeight: 'bold',
              textTransform: 'none',
              borderRadius: '8px',
              padding: '10px'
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
