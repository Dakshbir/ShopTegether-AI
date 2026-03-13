import React, { Component } from 'react'
import io from 'socket.io-client'
import faker from "faker"

import {IconButton, Badge, Input, Button} from '@material-ui/core'
import VideocamIcon from '@material-ui/icons/Videocam'
import VideocamOffIcon from '@material-ui/icons/VideocamOff'
import MicIcon from '@material-ui/icons/Mic'
import MicOffIcon from '@material-ui/icons/MicOff'
import ScreenShareIcon from '@material-ui/icons/ScreenShare'
import StopScreenShareIcon from '@material-ui/icons/StopScreenShare'
import CallEndIcon from '@material-ui/icons/CallEnd'
import ChatIcon from '@material-ui/icons/Chat'
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart'
import AddIcon from '@material-ui/icons/Add'

import { message } from 'antd'
import 'antd/dist/antd.css'

import { Row } from 'reactstrap'
import Modal from 'react-bootstrap/Modal'
import 'bootstrap/dist/css/bootstrap.css'
import "./Video.css"

import ShopSidebar from './components/ShopSidebar'
import ChatBot from './components/ChatBot'
import products from './data/products'

const server_url = process.env.NODE_ENV === 'production' ? '' : "http://localhost:4001"

// Derive Jitsi room name from URL path
const getJitsiRoom = () => {
	const path = window.location.pathname.replace(/\//g,'').replace(/[^a-zA-Z0-9]/g,'') || 'ShopTogetherRoom';
	return `ShopTogetherAI${path}`;
}

var connections = {}
const peerConnectionConfig = {
	'iceServers': [
		{ 'urls': 'stun:stun.l.google.com:19302' },
	]
}
var socket = null
var socketId = null
var elms = 0

class Video extends Component {
	constructor(props) {
		super(props)

		this.localVideoref    = React.createRef()
		this.jitsiContainerRef = React.createRef()
		this.jitsiApi         = null

		this.videoAvailable = false
		this.audioAvailable = false

		this.state = {
			video: false,
			audio: false,
			screen: false,
			showModal: false,
			screenAvailable: false,
			messages: [],
			message: "",
			newmessages: 0,
			askForUsername: true,
			username: faker.internet.userName(),
			// Shopping features
			showSidebar: true,
			sharedWishlist: [],
			participants: 1,
			showAddProduct: false,
		}
		connections = {}

		this.getPermissions()
	}

	getPermissions = async () => {
		try{
			await navigator.mediaDevices.getUserMedia({ video: true })
				.then(() => this.videoAvailable = true)
				.catch(() => this.videoAvailable = false)

			await navigator.mediaDevices.getUserMedia({ audio: true })
				.then(() => this.audioAvailable = true)
				.catch(() => this.audioAvailable = false)

			if (navigator.mediaDevices.getDisplayMedia) {
				this.setState({ screenAvailable: true })
			} else {
				this.setState({ screenAvailable: false })
			}

			if (this.videoAvailable || this.audioAvailable) {
				navigator.mediaDevices.getUserMedia({ video: this.videoAvailable, audio: this.audioAvailable })
					.then((stream) => {
						window.localStream = stream
						this.localVideoref.current.srcObject = stream
					})
					.then((stream) => {})
					.catch((e) => console.log(e))
			}
		} catch(e) { console.log(e) }
	}

	getMedia = () => {
		this.setState({
			video: this.videoAvailable,
			audio: this.audioAvailable
		}, () => {
			this.getUserMedia()
			this.connectToSocketServer()
		})
	}

	getUserMedia = () => {
		if ((this.state.video && this.videoAvailable) || (this.state.audio && this.audioAvailable)) {
			navigator.mediaDevices.getUserMedia({ video: this.state.video, audio: this.state.audio })
				.then(this.getUserMediaSuccess)
				.then((stream) => {})
				.catch((e) => console.log(e))
		} else {
			try {
				let tracks = this.localVideoref.current.srcObject.getTracks()
				tracks.forEach(track => track.stop())
			} catch (e) {}
		}
	}

	getUserMediaSuccess = (stream) => {
		try {
			window.localStream.getTracks().forEach(track => track.stop())
		} catch(e) { console.log(e) }

		window.localStream = stream
		this.localVideoref.current.srcObject = stream

		for (let id in connections) {
			if (id === socketId) continue

			connections[id].addStream(window.localStream)

			connections[id].createOffer().then((description) => {
				connections[id].setLocalDescription(description)
					.then(() => {
						socket.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
					})
					.catch(e => console.log(e))
			})
		}

		stream.getTracks().forEach(track => track.onended = () => {
			this.setState({
				video: false,
				audio: false,
			}, () => {
				try {
					let tracks = this.localVideoref.current.srcObject.getTracks()
					tracks.forEach(track => track.stop())
				} catch(e) { console.log(e) }

				let blackSilence = (...args) => new MediaStream([this.black(...args), this.silence()])
				window.localStream = blackSilence()
				this.localVideoref.current.srcObject = window.localStream

				for (let id in connections) {
					connections[id].addStream(window.localStream)

					connections[id].createOffer().then((description) => {
						connections[id].setLocalDescription(description)
							.then(() => {
								socket.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
							})
							.catch(e => console.log(e))
					})
				}
			})
		})
	}

	getDislayMedia = () => {
		if (this.state.screen) {
			if (navigator.mediaDevices.getDisplayMedia) {
				navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
					.then(this.getDislayMediaSuccess)
					.then((stream) => {})
					.catch((e) => console.log(e))
			}
		}
	}

	getDislayMediaSuccess = (stream) => {
		try {
			window.localStream.getTracks().forEach(track => track.stop())
		} catch(e) { console.log(e) }

		window.localStream = stream
		this.localVideoref.current.srcObject = stream

		for (let id in connections) {
			if (id === socketId) continue

			connections[id].addStream(window.localStream)

			connections[id].createOffer().then((description) => {
				connections[id].setLocalDescription(description)
					.then(() => {
						socket.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
					})
					.catch(e => console.log(e))
			})
		}

		stream.getTracks().forEach(track => track.onended = () => {
			this.setState({
				screen: false,
			}, () => {
				try {
					let tracks = this.localVideoref.current.srcObject.getTracks()
					tracks.forEach(track => track.stop())
				} catch(e) { console.log(e) }

				let blackSilence = (...args) => new MediaStream([this.black(...args), this.silence()])
				window.localStream = blackSilence()
				this.localVideoref.current.srcObject = window.localStream

				this.getUserMedia()
			})
		})
	}

	gotMessageFromServer = (fromId, message) => {
		var signal = JSON.parse(message)

		if (fromId !== socketId) {
			if (signal.sdp) {
				connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
					if (signal.sdp.type === 'offer') {
						connections[fromId].createAnswer().then((description) => {
							connections[fromId].setLocalDescription(description).then(() => {
								socket.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
							}).catch(e => console.log(e))
						}).catch(e => console.log(e))
					}
				}).catch(e => console.log(e))
			}

			if (signal.ice) {
				connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
			}
		}
	}

	changeCssVideos = (main) => {
		let widthMain = main.offsetWidth
		let minWidth = "30%"
		if ((widthMain * 30 / 100) < 300) {
			minWidth = "300px"
		}
		let minHeight = "40%"

		let height = String(100 / elms) + "%"
		let width = ""
		if(elms === 0 || elms === 1) {
			width = "100%"
			height = "100%"
		} else if (elms === 2) {
			width = "45%"
			height = "100%"
		} else if (elms === 3 || elms === 4) {
			width = "35%"
			height = "50%"
		} else {
			width = String(100 / elms) + "%"
		}

		let videos = main.querySelectorAll("video")
		for (let a = 0; a < videos.length; ++a) {
			videos[a].style.minWidth = minWidth
			videos[a].style.minHeight = minHeight
			videos[a].style.setProperty("width", width)
			videos[a].style.setProperty("height", height)
		}

		return {minWidth, minHeight, width, height}
	}

	connectToSocketServer = () => {
		socket = io.connect(server_url, { secure: true })

		socket.on('signal', this.gotMessageFromServer)

		socket.on('connect', () => {
			socket.emit('join-call', window.location.href)
			socketId = socket.id

			socket.on('chat-message', this.addMessage)

			// Wishlist sync
			socket.on('wishlist-sync', (wishlist) => {
				this.setState({ sharedWishlist: wishlist });
			})

			// Product shared by another user
			socket.on('product-shared', (productData, userName) => {
				message.info(`${userName} shared a product: ${productData.name}`);
			})

			socket.on('user-left', (id) => {
				let video = document.querySelector(`[data-socket="${id}"]`)
				if (video !== null) {
					elms--
					video.parentNode.removeChild(video)

					let main = document.getElementById('main')
					this.changeCssVideos(main)
				}
				this.setState({ participants: Math.max(1, this.state.participants - 1) });
			})

			socket.on('user-joined', (id, clients) => {
				this.setState({ participants: clients.length });

				clients.forEach((socketListId) => {
					connections[socketListId] = new RTCPeerConnection(peerConnectionConfig)
					connections[socketListId].onicecandidate = function (event) {
						if (event.candidate != null) {
							socket.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
						}
					}

					connections[socketListId].onaddstream = (event) => {
						var searchVidep = document.querySelector(`[data-socket="${socketListId}"]`)
						if (searchVidep !== null) {
							searchVidep.srcObject = event.stream
						} else {
							elms = clients.length
							let main = document.getElementById('main')
							let cssMesure = this.changeCssVideos(main)

							let video = document.createElement('video')

							let css = {minWidth: cssMesure.minWidth, minHeight: cssMesure.minHeight, maxHeight: "100%", margin: "10px",
								borderStyle: "solid", borderColor: "#bdbdbd", objectFit: "fill"}
							for(let i in css) video.style[i] = css[i]

							video.style.setProperty("width", cssMesure.width)
							video.style.setProperty("height", cssMesure.height)
							video.setAttribute('data-socket', socketListId)
							video.srcObject = event.stream
							video.autoplay = true
							video.playsinline = true

							main.appendChild(video)
						}
					}

					if (window.localStream !== undefined && window.localStream !== null) {
						connections[socketListId].addStream(window.localStream)
					} else {
						let blackSilence = (...args) => new MediaStream([this.black(...args), this.silence()])
						window.localStream = blackSilence()
						connections[socketListId].addStream(window.localStream)
					}
				})

				if (id === socketId) {
					for (let id2 in connections) {
						if (id2 === socketId) continue

						try {
							connections[id2].addStream(window.localStream)
						} catch(e) {}

						connections[id2].createOffer().then((description) => {
							connections[id2].setLocalDescription(description)
								.then(() => {
									socket.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
								})
								.catch(e => console.log(e))
						})
					}
				}
			})
		})

		// Check if there's a product to share from localStorage
		setTimeout(() => {
			const stored = localStorage.getItem('shareProduct');
			if (stored) {
				try {
					const product = JSON.parse(stored);
					this.addProductToWishlist(product);
					localStorage.removeItem('shareProduct');
				} catch(e) {}
			}
		}, 2000);
	}

	silence = () => {
		let ctx = new AudioContext()
		let oscillator = ctx.createOscillator()
		let dst = oscillator.connect(ctx.createMediaStreamDestination())
		oscillator.start()
		ctx.resume()
		return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
	}
	black = ({ width = 640, height = 480 } = {}) => {
		let canvas = Object.assign(document.createElement("canvas"), { width, height })
		canvas.getContext('2d').fillRect(0, 0, width, height)
		let stream = canvas.captureStream()
		return Object.assign(stream.getVideoTracks()[0], { enabled: false })
	}

	handleVideo = () => this.setState({ video: !this.state.video }, () => this.getUserMedia())
	handleAudio = () => this.setState({ audio: !this.state.audio }, () => this.getUserMedia())
	handleScreen = () => this.setState({ screen: !this.state.screen }, () => this.getDislayMedia())

	handleEndCall = () => {
		try {
			let tracks = this.localVideoref.current.srcObject.getTracks()
			tracks.forEach(track => track.stop())
		} catch (e) {}
		window.location.href = "/"
	}

	openChat = () => this.setState({ showModal: true, newmessages: 0 })
	closeChat = () => this.setState({ showModal: false })
	handleMessage = (e) => this.setState({ message: e.target.value })

	addMessage = (data, sender, socketIdSender) => {
		this.setState(prevState => ({
			messages: [...prevState.messages, { "sender": sender, "data": data }],
		}))
		if (socketIdSender !== socketId) {
			this.setState({ newmessages: this.state.newmessages + 1 })
		}
	}

	handleUsername = (e) => this.setState({ username: e.target.value })

	sendMessage = () => {
		socket.emit('chat-message', this.state.message, this.state.username)
		this.setState({ message: "", sender: this.state.username })
	}

	copyUrl = () => {
		// Share the Jitsi Meet URL — works from anywhere, not localhost
		const jitsiUrl = `https://meet.jit.si/${getJitsiRoom()}`;
		const shareText = `🛍️ Join my ShopTogether AI session!\n📹 Video Call: ${jitsiUrl}`;
		const textToCopy = jitsiUrl;
		if (!navigator.clipboard) {
			let ta = document.createElement("textarea");
			ta.value = textToCopy;
			document.body.appendChild(ta);
			ta.select();
			try { document.execCommand('copy'); message.success("Video call link copied! Share it with friends 🎉"); }
			catch(e) { message.error("Failed to copy"); }
			document.body.removeChild(ta);
			return;
		}
		navigator.clipboard.writeText(textToCopy).then(() => {
			message.success("Video call link copied! Share with friends 🎉");
		}, () => { message.error("Failed to copy"); });
	}

	shareOnWhatsApp = () => {
		const jitsiUrl = `https://meet.jit.si/${getJitsiRoom()}`;
		const text = encodeURIComponent(`🛍️ Let's shop together! Join my ShopTogether AI session:\n${jitsiUrl}`);
		window.open(`https://wa.me/?text=${text}`, '_blank');
	}

	connect = () => this.setState({ askForUsername: false }, () => {
		this.getMedia()
		this.loadAndInitJitsi()
	})

	loadAndInitJitsi = () => {
		if (window.JitsiMeetExternalAPI) { this.initJitsi(); return; }
		const s = document.createElement('script');
		s.src = 'https://meet.jit.si/external_api.js';
		s.async = true;
		s.onload = () => this.initJitsi();
		s.onerror = () => console.warn('Jitsi load failed – using WebRTC only');
		document.head.appendChild(s);
	}

	initJitsi = () => {
		const container = this.jitsiContainerRef.current;
		if (!container || !window.JitsiMeetExternalAPI) return;
		if (this.jitsiApi) { try { this.jitsiApi.dispose(); } catch(e){} }
		this.jitsiApi = new window.JitsiMeetExternalAPI('meet.jit.si', {
			roomName: getJitsiRoom(),
			parentNode: container,
			width: '100%',
			height: '100%',
			configOverwrite: {
				startWithAudioMuted: false,
				startWithVideoMuted: false,
				disableDeepLinking: true,
				prejoinPageEnabled: false,
			},
			interfaceConfigOverwrite: {
				TOOLBAR_BUTTONS: ['microphone','camera','desktop','fullscreen','hangup','tileview'],
				SHOW_JITSI_WATERMARK: false,
				SHOW_BRAND_WATERMARK: false,
				DEFAULT_REMOTE_DISPLAY_NAME: 'Shopper',
			},
			userInfo: { displayName: this.state.username || 'Shopper' },
		});
	}

	isChrome = function () {
		let userAgent = (navigator && (navigator.userAgent || '')).toLowerCase()
		let vendor = (navigator && (navigator.vendor || '')).toLowerCase()
		let matchChrome = /google inc/.test(vendor) ? userAgent.match(/(?:chrome|crios)\/(\d+)/) : null
		return matchChrome !== null
	}

	// Shopping features
	toggleSidebar = () => this.setState({ showSidebar: !this.state.showSidebar })

	addProductToWishlist = (product) => {
		if (!socket) return;
		const productData = {
			productId: product.id,
			name: product.name,
			nameHi: product.nameHi,
			price: product.price,
			image: product.image,
		};
		socket.emit('add-to-wishlist', productData, this.state.username);
	}

	handleVote = (productId, vote) => {
		if (!socket) return;
		socket.emit('vote-product', productId, vote, this.state.username);
	}

	handleRemoveFromWishlist = (productId) => {
		if (!socket) return;
		socket.emit('remove-from-wishlist', productId);
	}

	render() {
		if(this.isChrome() === false){
			return (
				<div style={{background: "white", width: "30%", height: "auto", padding: "20px", minWidth: "400px",
						textAlign: "center", margin: "auto", marginTop: "50px", justifyContent: "center"}}>
					<h1>Sorry, this works only with Google Chrome</h1>
				</div>
			)
		}
		return (
			<div>
				{this.state.askForUsername === true ?
					<div style={{
						background: 'linear-gradient(135deg, #232f3e, #37475a)',
						minHeight: '100vh',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						justifyContent: 'center',
						padding: '20px'
					}}>
						<div style={{
							background: 'white',
							borderRadius: '16px',
							padding: '32px',
							width: '400px',
							maxWidth: '90%',
							textAlign: 'center',
							boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
						}}>
							<h2 style={{ margin: '0 0 4px', color: '#232f3e' }}>ShopTogether AI</h2>
							<p style={{ color: '#888', margin: '0 0 24px', fontSize: '14px' }}>Join the shopping session</p>
							<span style={{ color:'#aaa', fontSize:'11px' }}>🔗 {getJitsiRoom().slice(0,24)}...</span>
							<Button size="small" onClick={this.copyUrl} style={{ background:'#FF9900', color:'#232f3e', fontSize:'11px', textTransform:'none', fontWeight:'bold', borderRadius:'6px' }}>Copy Link</Button>
							<Button size="small" onClick={this.shareOnWhatsApp} style={{ background:'#25D366', color:'white', fontSize:'11px', textTransform:'none', fontWeight:'bold', borderRadius:'6px' }}>WhatsApp</Button>
						</div>
					</div>
				:
					<div style={{ display: 'flex', width: '100%', height: '100vh', background: '#1a1a2e', overflow: 'hidden' }}>
						<div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

							{/* Video Grid */}
							<Row id="main" className="flex-container" style={{
								margin: 0, padding: '8px', flex: 1,
								flexWrap: 'wrap', alignContent: 'center'
							}}>
								<video id="my-video" ref={this.localVideoref} autoPlay muted style={{
									borderRadius: '8px',
									borderStyle: "solid", borderColor: "#444", margin: "4px", objectFit: "fill",
									width: "100%", height: "100%"
								}}></video>
							</Row>

							{/* Bottom Controls */}
							<div style={{
								padding: '12px',
								background: 'rgba(0,0,0,0.5)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								gap: '8px',
								zIndex: 10
							}}>
								<IconButton style={{ color: this.state.video ? "white" : "#ff6b6b", background: 'rgba(255,255,255,0.1)' }} onClick={this.handleVideo}>
									{(this.state.video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
								</IconButton>

								<IconButton style={{ color: "white", background: "#f44336" }} onClick={this.handleEndCall}>
									<CallEndIcon />
								</IconButton>

								<IconButton style={{ color: this.state.audio ? "white" : "#ff6b6b", background: 'rgba(255,255,255,0.1)' }} onClick={this.handleAudio}>
									{this.state.audio === true ? <MicIcon /> : <MicOffIcon />}
								</IconButton>

								{this.state.screenAvailable === true ?
									<IconButton style={{ color: "white", background: 'rgba(255,255,255,0.1)' }} onClick={this.handleScreen}>
										{this.state.screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
									</IconButton>
									: null}

								<Badge badgeContent={this.state.newmessages} max={999} color="secondary" onClick={this.openChat}>
									<IconButton style={{ color: "white", background: 'rgba(255,255,255,0.1)' }} onClick={this.openChat}>
										<ChatIcon />
									</IconButton>
								</Badge>

								<IconButton
									style={{
										color: "white",
										background: this.state.showSidebar ? '#FF9900' : 'rgba(255,255,255,0.1)'
									}}
									onClick={this.toggleSidebar}
								>
									<ShoppingCartIcon />
								</IconButton>
							</div>

							{/* Chat Modal */}
							<Modal show={this.state.showModal} onHide={this.closeChat} style={{ zIndex: "999999" }}>
								<Modal.Header closeButton>
									<Modal.Title>Chat Room</Modal.Title>
								</Modal.Header>
								<Modal.Body style={{ overflow: "auto", overflowY: "auto", height: "400px", textAlign: "left" }} >
									{this.state.messages.length > 0 ? this.state.messages.map((item, index) => (
										<div key={index} style={{textAlign: "left"}}>
											<p style={{ wordBreak: "break-all" }}><b>{item.sender}</b>: {item.data}</p>
										</div>
									)) : <p>No message yet</p>}
								</Modal.Body>
								<Modal.Footer className="div-send-msg">
									<Input placeholder="Message" value={this.state.message} onChange={e => this.handleMessage(e)} />
									<Button variant="contained" color="primary" onClick={this.sendMessage} style={{ background:"#FF9900", color:"#232f3e"}}>Send</Button>
								</Modal.Footer>
							</Modal>

							{/* Add Product Modal */}
							<Modal show={this.state.showAddProduct} onHide={() => this.setState({ showAddProduct: false })} style={{ zIndex: "999999" }}>
								<Modal.Header closeButton>
									<Modal.Title>Add Product to Shared Wishlist</Modal.Title>
								</Modal.Header>
								<Modal.Body style={{ overflow: "auto", overflowY: "auto", height: "400px" }} >
									<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
										{products.slice(0, 12).map(product => (
											<div
												key={product.id}
												onClick={() => {
													this.addProductToWishlist(product);
													this.setState({ showAddProduct: false });
													message.success(`Added ${product.name}!`);
												}}
												style={{
													padding: '8px',
													border: '1px solid #eee',
													borderRadius: '8px',
													cursor: 'pointer',
													textAlign: 'center',
													transition: 'all 0.2s'
												}}
												onMouseEnter={e => e.currentTarget.style.borderColor = '#FF9900'}
												onMouseLeave={e => e.currentTarget.style.borderColor = '#eee'}
											>
												<img src={product.image} alt={product.name}
													style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }}
													onError={e => { e.target.style.display = 'none'; }}
												/>
												<p style={{ fontSize: '11px', margin: '4px 0 0', fontWeight: '500' }}>
													{product.name.substring(0, 30)}...
												</p>
												<p style={{ fontSize: '13px', margin: '2px 0 0', fontWeight: '700', color: '#FF9900' }}>
													₹{product.price.toLocaleString()}
												</p>
											</div>
										))}
									</div>
								</Modal.Body>
							</Modal>

						</div>

						{/* Shopping Sidebar */}
						{this.state.showSidebar && (
							<div style={{ width: '320px', height: '100vh', position: 'relative' }}>
								<ShopSidebar
									wishlist={this.state.sharedWishlist}
									username={this.state.username}
									participants={this.state.participants}
									onVote={this.handleVote}
									onRemove={this.handleRemoveFromWishlist}
								/>
								{/* Quick Add Button */}
								<div
									onClick={() => this.setState({ showAddProduct: true })}
									style={{
										position: 'absolute',
										top: '12px',
										right: '12px',
										width: '32px',
										height: '32px',
										borderRadius: '50%',
										background: '#FF9900',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										cursor: 'pointer',
										boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
										zIndex: 5
									}}
								>
									<AddIcon style={{ color: '#232f3e', fontSize: '20px' }} />
								</div>
							</div>
						)}
					</div>
				}

				{/* AI ChatBot */}
				{!this.state.askForUsername && <ChatBot />}
			</div>
		)
	}
}

export default Video