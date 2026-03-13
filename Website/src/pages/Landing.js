import React, { Component } from 'react';
import { Button } from '@material-ui/core';
import { LanguageContext } from '../context/LanguageContext';
import Navbar from '../components/Navbar';
import VideoCallIcon from '@material-ui/icons/VideoCall';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import TranslateIcon from '@material-ui/icons/Translate';
import CameraAltIcon from '@material-ui/icons/CameraAlt';
import TrendingUpIcon from '@material-ui/icons/TrendingUp';
import GroupIcon from '@material-ui/icons/Group';

class Landing extends Component {
  static contextType = LanguageContext;

  goTo = (path) => {
    window.location.href = path;
  }

  render() {
    const { t } = this.context;

    const features = [
      { icon: <TranslateIcon style={{ fontSize: 40, color: '#FF9900' }} />, title: t.feature1Title, desc: t.feature1Desc },
      { icon: <VideoCallIcon style={{ fontSize: 40, color: '#FF9900' }} />, title: t.feature2Title, desc: t.feature2Desc },
      { icon: <CameraAltIcon style={{ fontSize: 40, color: '#FF9900' }} />, title: t.feature3Title, desc: t.feature3Desc },
      { icon: <TrendingUpIcon style={{ fontSize: 40, color: '#FF9900' }} />, title: t.feature4Title, desc: t.feature4Desc },
    ];

    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Navbar />

        {/* Hero Section */}
        <div style={{
          background: 'linear-gradient(135deg, #232f3e 0%, #37475a 50%, #485769 100%)',
          padding: '80px 24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'radial-gradient(circle at 30% 50%, rgba(255,153,0,0.1) 0%, transparent 50%)',
          }} />
          <div style={{ position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(255,153,0,0.15)',
              border: '1px solid rgba(255,153,0,0.3)',
              borderRadius: '24px',
              padding: '6px 16px',
              marginBottom: '24px'
            }}>
              <GroupIcon style={{ color: '#FF9900', fontSize: '18px' }} />
              <span style={{ color: '#FF9900', fontSize: '14px', fontWeight: '600' }}>
                Inclusive Innovation for Bharat
              </span>
            </div>

            <h1 style={{
              color: 'white',
              fontSize: '48px',
              fontWeight: '800',
              margin: '0 0 16px 0',
              lineHeight: '1.2',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}>
              {t.heroTitle}
            </h1>
            <p style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: '20px',
              maxWidth: '600px',
              margin: '0 auto 40px',
              lineHeight: '1.6'
            }}>
              {t.heroSubtitle}
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={() => this.goTo('/shop')}
                style={{
                  background: '#FF9900',
                  color: '#232f3e',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  padding: '12px 32px',
                  borderRadius: '8px',
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(255,153,0,0.4)'
                }}
                startIcon={<ShoppingCartIcon />}
              >
                {t.startShopping}
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  var url = Math.random().toString(36).substring(2, 7);
                  window.location.href = '/' + url;
                }}
                style={{
                  borderColor: 'rgba(255,255,255,0.5)',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  padding: '12px 32px',
                  borderRadius: '8px',
                  textTransform: 'none'
                }}
                startIcon={<VideoCallIcon />}
              >
                {t.shopWithFriends}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div style={{
          background: 'white',
          padding: '24px',
          display: 'flex',
          justifyContent: 'center',
          gap: '48px',
          flexWrap: 'wrap',
          borderBottom: '1px solid #eee'
        }}>
          {[
            { num: '500M+', label: 'Indian Shoppers' },
            { num: '40%', label: 'Fewer Returns' },
            { num: '60%', label: 'Higher Conversion' },
            { num: '2+', label: 'Languages Supported' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '800', color: '#FF9900' }}>{stat.num}</div>
              <div style={{ fontSize: '13px', color: '#666', fontWeight: '500' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '64px 24px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px'
          }}>
            {features.map((f, i) => (
              <div key={i} style={{
                background: 'white',
                borderRadius: '12px',
                padding: '32px 24px',
                textAlign: 'center',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'default'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'; }}
              >
                <div style={{
                  width: '72px', height: '72px',
                  borderRadius: '50%',
                  background: 'rgba(255,153,0,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  {f.icon}
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: '#232f3e' }}>{f.title}</h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: '1.5' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div style={{
          background: 'linear-gradient(135deg, #FF9900 0%, #ffad33 100%)',
          padding: '48px 24px',
          textAlign: 'center'
        }}>
          <h2 style={{ color: '#232f3e', fontSize: '28px', margin: '0 0 12px', fontWeight: '700' }}>
            {this.context.language === 'en' ? 'Ready to shop smarter?' : 'स्मार्ट शॉपिंग के लिए तैयार?'}
          </h2>
          <p style={{ color: 'rgba(35,47,62,0.8)', fontSize: '16px', margin: '0 0 24px' }}>
            {this.context.language === 'en'
              ? 'Start a video call with friends and let AI guide your decisions.'
              : 'दोस्तों के साथ वीडियो कॉल शुरू करें और AI को अपने फ़ैसलों में मदद करने दें।'
            }
          </p>
          <Button
            variant="contained"
            onClick={() => {
              var url = Math.random().toString(36).substring(2, 7);
              window.location.href = '/' + url;
            }}
            style={{
              background: '#232f3e',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              padding: '12px 32px',
              borderRadius: '8px',
              textTransform: 'none'
            }}
            startIcon={<VideoCallIcon />}
          >
            {t.shopWithFriends}
          </Button>
        </div>

        {/* Footer */}
        <div style={{
          background: '#232f3e',
          padding: '24px',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.5)',
          fontSize: '13px'
        }}>
          ShopTogether AI - Inclusive Innovation for Bharat | Team ERROR418 | AWS AI Hackathon 2026
        </div>
      </div>
    );
  }
}

export default Landing;
