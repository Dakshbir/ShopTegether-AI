import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { IconButton, Input, Button } from '@material-ui/core';
import ChatIcon from '@material-ui/icons/Chat';
import CloseIcon from '@material-ui/icons/Close';
import SendIcon from '@material-ui/icons/Send';
import MicIcon from '@material-ui/icons/Mic';
import MicOffIcon from '@material-ui/icons/MicOff';
import SmartToyIcon from '@material-ui/icons/EmojiObjects';

const server_url = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4001';

class ChatBot extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = {
      isOpen: false,
      messages: [],
      input: '',
      loading: false,
      isListening: false,
    };
    this.messagesEndRef = React.createRef();
    this.recognition = null;
  }

  componentDidMount() {
    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        this.setState({ input: transcript, isListening: false });
      };
      this.recognition.onend = () => {
        this.setState({ isListening: false });
      };
      this.recognition.onerror = () => {
        this.setState({ isListening: false });
      };
    }
  }

  scrollToBottom = () => {
    if (this.messagesEndRef.current) {
      this.messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.messages.length !== this.state.messages.length) {
      this.scrollToBottom();
    }
  }

  toggleChat = () => {
    const isOpen = !this.state.isOpen;
    this.setState({ isOpen });
    if (isOpen && this.state.messages.length === 0) {
      const { t } = this.context;
      this.setState({
        messages: [{ role: 'assistant', content: t.askMeAnything }]
      });
    }
  }

  toggleVoice = () => {
    if (!this.recognition) return;
    if (this.state.isListening) {
      this.recognition.stop();
      this.setState({ isListening: false });
    } else {
      const lang = this.context.language === 'hi' ? 'hi-IN' : 'en-IN';
      this.recognition.lang = lang;
      this.recognition.start();
      this.setState({ isListening: true });
    }
  }

  sendMessage = async () => {
    const { input, messages } = this.state;
    if (!input.trim() || this.state.loading) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    this.setState({ messages: newMessages, input: '', loading: true });

    try {
      const response = await fetch(`${server_url}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input.trim(),
          language: this.context.language,
          conversationHistory: newMessages.slice(-10).map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();
      this.setState({
        messages: [...newMessages, { role: 'assistant', content: data.reply }],
        loading: false
      });
    } catch (err) {
      // Fallback response if server is down
      const fallback = this.context.language === 'hi'
        ? 'माफ़ करें, अभी मुझसे कनेक्ट नहीं हो पा रहा। कृपया दोबारा कोशिश करें।'
        : 'Sorry, I could not connect right now. Please try again.';
      this.setState({
        messages: [...newMessages, { role: 'assistant', content: fallback }],
        loading: false
      });
    }
  }

  handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      this.sendMessage();
    }
  }

  renderMessage = (msg, index) => {
    const isUser = msg.role === 'user';
    return (
      <div key={index} style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '8px'
      }}>
        <div style={{
          maxWidth: '80%',
          padding: '10px 14px',
          borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
          background: isUser ? '#FF9900' : '#f0f0f0',
          color: isUser ? '#232f3e' : '#333',
          fontSize: '14px',
          lineHeight: '1.5',
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap'
        }}>
          {msg.content}
        </div>
      </div>
    );
  }

  render() {
    const { t } = this.context;
    const { isOpen, messages, input, loading, isListening } = this.state;

    return (
      <>
        {/* Floating Button */}
        {!isOpen && (
          <div
            onClick={this.toggleChat}
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF9900, #ffad33)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(255,153,0,0.4)',
              zIndex: 9999,
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <ChatIcon style={{ color: '#232f3e', fontSize: '28px' }} />
          </div>
        )}

        {/* Chat Panel */}
        {isOpen && (
          <div style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '380px',
            height: '520px',
            borderRadius: '16px',
            background: 'white',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 9999
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #232f3e, #37475a)',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <SmartToyIcon style={{ color: '#FF9900', fontSize: '24px' }} />
                <div>
                  <div style={{ color: 'white', fontWeight: '600', fontSize: '15px' }}>
                    {t.chatWithAI}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>
                    {this.context.language === 'en' ? 'English & Hindi' : 'अंग्रेज़ी और हिंदी'}
                  </div>
                </div>
              </div>
              <IconButton size="small" onClick={this.toggleChat}>
                <CloseIcon style={{ color: 'white', fontSize: '20px' }} />
              </IconButton>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              background: '#fafafa'
            }}>
              {messages.map((msg, i) => this.renderMessage(msg, i))}
              {loading && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: '16px 16px 16px 4px',
                    background: '#f0f0f0',
                    fontSize: '14px',
                    color: '#888'
                  }}>
                    {this.context.language === 'en' ? 'Thinking...' : 'सोच रहा हूं...'}
                  </div>
                </div>
              )}
              <div ref={this.messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{
              padding: '12px 16px',
              borderTop: '1px solid #eee',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'white'
            }}>
              <IconButton
                size="small"
                onClick={this.toggleVoice}
                style={{
                  color: isListening ? '#cc0c39' : '#888'
                }}
              >
                {isListening ? <MicOffIcon /> : <MicIcon />}
              </IconButton>
              <Input
                placeholder={t.typeMessage}
                disableUnderline
                fullWidth
                value={input}
                onChange={e => this.setState({ input: e.target.value })}
                onKeyPress={this.handleKeyPress}
                style={{
                  background: '#f5f5f5',
                  padding: '8px 12px',
                  borderRadius: '20px',
                  fontSize: '14px'
                }}
              />
              <IconButton
                size="small"
                onClick={this.sendMessage}
                disabled={!input.trim() || loading}
                style={{ color: input.trim() ? '#FF9900' : '#ccc' }}
              >
                <SendIcon />
              </IconButton>
            </div>
          </div>
        )}
      </>
    );
  }
}

export default ChatBot;
