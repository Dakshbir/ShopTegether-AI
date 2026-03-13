import React, { Component } from 'react';
import Navbar from '../components/Navbar';
import TryOn from '../components/TryOn';
import ChatBot from '../components/ChatBot';

class TryOnPage extends Component {
  render() {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Navbar />
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <TryOn />
        </div>
        <ChatBot />
      </div>
    );
  }
}

export default TryOnPage;
