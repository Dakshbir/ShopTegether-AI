require('dotenv').config()
const express = require('express')
const http = require('http')
var cors = require('cors')
const app = express()
const bodyParser = require('body-parser')
const path = require("path")
var xss = require("xss")

var server = http.createServer(app)
var io = require('socket.io')(server)

app.use(cors())
app.use(bodyParser.json())

app.set('port', (process.env.PORT || 4001))

sanitizeString = (str) => {
	return xss(str)
}

// ============================================================
// AI Chatbot API - OpenAI Integration
// ============================================================

const PRODUCT_CATALOG_SUMMARY = `
Available Products (use these for recommendations):

FASHION:
- ID 1: Men's Cotton Kurta - Royal Blue, Rs.1299 (was Rs.1999), sizes S-XXL, rating 4.3
- ID 2: Women's Anarkali Suit - Maroon, Rs.1899 (was Rs.2999), sizes S-XL, rating 4.5
- ID 3: Men's Casual Denim Shirt, Rs.899 (was Rs.1499), sizes S-XL, rating 4.1
- ID 4: Women's Silk Saree - Green Gold, Rs.3499 (was Rs.5999), Free Size, rating 4.7
- ID 5: Unisex Cotton T-Shirt - White, Rs.499 (was Rs.799), sizes S-XXL, rating 4.2
- ID 17: Men's Nehru Jacket - Black, Rs.1799 (was Rs.2999), sizes S-XL, rating 4.5
- ID 18: Women's Kurti - Yellow Floral, Rs.799 (was Rs.1299), sizes S-XXL, rating 4.3
- ID 19: Kids Ethnic Set - Boy, Rs.999 (was Rs.1699), sizes 2-9Y, rating 4.4
- ID 20: Women's Running Shoes - Pink, Rs.2499 (was Rs.3999), UK 4-8, rating 4.2
- ID 26: Silver Jhumka Earrings, Rs.1499 (was Rs.2499), rating 4.6
- ID 28: Sunglasses - Aviator Gold, Rs.1299 (was Rs.2199), rating 4.4

BEAUTY:
- ID 7: Matte Lipstick - Classic Red, Rs.599, rating 4.4, Virtual Try-On Available
- ID 8: Matte Lipstick - Berry Pink, Rs.599, rating 4.3, Virtual Try-On Available
- ID 9: Matte Lipstick - Nude Brown, Rs.649, rating 4.6, Virtual Try-On Available
- ID 10: Eye Shadow Palette - Sunset, Rs.1299, 12 colors, rating 4.5
- ID 11: Foundation - Medium Beige, Rs.799, 5 shades, rating 4.2
- ID 12: Kajal - Intense Black, Rs.249, rating 4.6
- ID 21: Face Serum - Vitamin C, Rs.549, rating 4.5
- ID 23: Hair Oil - Coconut & Amla, Rs.299, rating 4.7
- ID 29: Matte Lipstick - Coral Orange, Rs.549, rating 4.3, Virtual Try-On Available

FURNITURE:
- ID 13: Modern Wooden Coffee Table, Rs.4999, Sheesham Wood, rating 4.4
- ID 14: Ergonomic Office Chair, Rs.8999, rating 4.3
- ID 15: 3-Seater Fabric Sofa - Grey, Rs.18999, rating 4.6
- ID 25: Dining Table Set - 4 Seater, Rs.15999, Teak Wood, rating 4.5
- ID 30: Study Desk - White Modern, Rs.5999, rating 4.3
`;

const SYSTEM_PROMPT = `You are ShopBot, an inclusive AI shopping assistant for ShopTogether AI - India's first social shopping platform.

IMPORTANT RULES:
1. You speak English and Hindi fluently. When a user writes in Hindi (Devanagari or transliterated like "mujhe kurta chahiye"), respond in Hindi.
2. You are warm, patient, and especially helpful for first-time online shoppers from Tier 2-3 cities.
3. When recommending products, ALWAYS mention the product ID, name, and price so the user can find them.
4. You can suggest using Virtual Try-On for products that support it (lipsticks, fashion items).
5. Keep responses concise - 2-4 sentences max unless detail is needed.
6. You can suggest the "Shop with Friends" video call feature for getting opinions.

${PRODUCT_CATALOG_SUMMARY}

When recommending, format like: "Product Name (Rs.price) - brief reason"`;

app.post('/api/chat', async (req, res) => {
	try {
		const { message, language, conversationHistory } = req.body;

		let reply;
		try {
			const OpenAI = require('openai');
			// Groq is OpenAI-compatible and free — sign up at console.groq.com
			const openai = new OpenAI({
				apiKey: process.env.GROQ_API_KEY,
				baseURL: 'https://api.groq.com/openai/v1'
			});

			const messages = [
				{ role: 'system', content: SYSTEM_PROMPT },
				...(conversationHistory || []),
				{ role: 'user', content: message }
			];

			const completion = await openai.chat.completions.create({
				model: 'llama-3.1-8b-instant',
				messages: messages,
				max_tokens: 500,
				temperature: 0.7,
			});

			reply = completion.choices[0].message.content;
		} catch (aiError) {
			console.log('OpenAI fallback:', aiError.message);
			reply = getFallbackResponse(message, language);
		}

		res.json({ reply });
	} catch (error) {
		console.error('Chat error:', error);
		res.status(500).json({ reply: 'Sorry, something went wrong.' });
	}
});

function getFallbackResponse(message, language) {
	const msg = message.toLowerCase();
	const isHindi = language === 'hi' || /[\u0900-\u097F]/.test(message) ||
		msg.includes('mujhe') || msg.includes('chahiye') || msg.includes('dikhao');

	if (isHindi) {
		if (msg.includes('kurta') || msg.includes('कुर्ता'))
			return 'शानदार कुर्ते:\n1. Men\'s Cotton Kurta - Royal Blue (Rs.1,299) ID:1\n2. Nehru Jacket (Rs.1,799) ID:17\n3. Women\'s Kurti (Rs.799) ID:18\n\nVirtual Try-On से ट्राई करें!';
		if (msg.includes('lipstick') || msg.includes('लिपस्टिक') || msg.includes('makeup'))
			return 'लिपस्टिक:\n1. Classic Red (Rs.599) ID:7\n2. Berry Pink (Rs.599) ID:8\n3. Nude Brown (Rs.649) ID:9\n\nVirtual Try-On उपलब्ध है!';
		return 'नमस्ते! मैं ShopBot हूं। मैं फैशन, ब्यूटी, फर्नीचर में मदद कर सकता हूं। क्या देखना चाहेंगे?';
	}

	if (msg.includes('kurta') || msg.includes('ethnic') || msg.includes('festival'))
		return 'Great ethnic picks:\n1. Cotton Kurta - Royal Blue (Rs.1,299) ID:1\n2. Anarkali Suit (Rs.1,899) ID:2\n3. Silk Saree (Rs.3,499) ID:4\n\nTry them virtually!';
	if (msg.includes('lipstick') || msg.includes('beauty') || msg.includes('makeup'))
		return 'Beauty picks:\n1. Lipstick Classic Red (Rs.599) ID:7 - Try-On available!\n2. Nude Brown (Rs.649) ID:9\n3. Vitamin C Serum (Rs.549) ID:21';
	if (msg.includes('furniture') || msg.includes('sofa') || msg.includes('desk'))
		return 'Furniture:\n1. 3-Seater Sofa (Rs.18,999) ID:15\n2. Study Desk (Rs.5,999) ID:30\n3. Coffee Table (Rs.4,999) ID:13';
	if (msg.includes('budget') || msg.includes('cheap'))
		return 'Budget picks:\n1. Kajal (Rs.249) ID:12\n2. Hair Oil (Rs.299) ID:23\n3. T-Shirt (Rs.499) ID:5\n4. Lipstick (Rs.549) ID:29';
	return 'Hi! I\'m ShopBot. I help with product recommendations, size guidance & price comparisons. What are you looking for - Fashion, Beauty, or Furniture?';
}

// ============================================================
// Socket.io - Video Call + Chat + Shared Wishlist
// ============================================================

connections = {}
messages = {}
timeOnline = {}
wishlists = {}

if(process.env.NODE_ENV==='production'){
	app.use(express.static(__dirname+"/build"))
	app.get("*", (req, res) => {
		res.sendFile(path.join(__dirname+"/build/index.html"))
	})
}

io.on('connection', (socket) => {

	socket.on('join-call', (path) => {
		if(connections[path] === undefined){
			connections[path] = []
		}
		connections[path].push(socket.id)

		timeOnline[socket.id] = new Date()

		if(wishlists[path] === undefined){
			wishlists[path] = []
		}

		for(let a = 0; a < connections[path].length; ++a){
			io.to(connections[path][a]).emit("user-joined", socket.id, connections[path])
		}

		if(messages[path] !== undefined){
			for(let a = 0; a < messages[path].length; ++a){
				io.to(socket.id).emit("chat-message", messages[path][a]['data'],
					messages[path][a]['sender'], messages[path][a]['socket-id-sender'])
			}
		}

		// Send existing wishlist to new joiner
		io.to(socket.id).emit("wishlist-sync", wishlists[path])

		console.log(path, connections[path])
	})

	socket.on('signal', (toId, message) => {
		io.to(toId).emit('signal', socket.id, message)
	})

	socket.on('chat-message', (data, sender) => {
		data = sanitizeString(data)
		sender = sanitizeString(sender)

		var key
		var ok = false
		for (const [k, v] of Object.entries(connections)) {
			for(let a = 0; a < v.length; ++a){
				if(v[a] === socket.id){
					key = k
					ok = true
				}
			}
		}

		if(ok === true){
			if(messages[key] === undefined){
				messages[key] = []
			}
			messages[key].push({"sender": sender, "data": data, "socket-id-sender": socket.id})
			console.log("message", key, ":", sender, data)

			for(let a = 0; a < connections[key].length; ++a){
				io.to(connections[key][a]).emit("chat-message", data, sender, socket.id)
			}
		}
	})

	// Shared Wishlist Events
	socket.on('add-to-wishlist', (productData, userName) => {
		var key = getRoom(socket.id);
		if (!key) return;
		if (!wishlists[key]) wishlists[key] = [];
		if (wishlists[key].find(item => item.productId === productData.productId)) return;

		wishlists[key].push({
			...productData,
			addedBy: sanitizeString(userName),
			votesUp: [],
			votesDown: [],
			addedAt: new Date()
		});

		for(let a = 0; a < connections[key].length; ++a){
			io.to(connections[key][a]).emit("wishlist-sync", wishlists[key])
		}
	})

	socket.on('remove-from-wishlist', (productId) => {
		var key = getRoom(socket.id);
		if (!key || !wishlists[key]) return;
		wishlists[key] = wishlists[key].filter(item => item.productId !== productId);
		for(let a = 0; a < connections[key].length; ++a){
			io.to(connections[key][a]).emit("wishlist-sync", wishlists[key])
		}
	})

	socket.on('vote-product', (productId, vote, userName) => {
		var key = getRoom(socket.id);
		if (!key || !wishlists[key]) return;
		const item = wishlists[key].find(i => i.productId === productId);
		if (!item) return;

		userName = sanitizeString(userName);
		item.votesUp = item.votesUp.filter(u => u !== userName);
		item.votesDown = item.votesDown.filter(u => u !== userName);
		if (vote === 'up') item.votesUp.push(userName);
		else item.votesDown.push(userName);

		for(let a = 0; a < connections[key].length; ++a){
			io.to(connections[key][a]).emit("wishlist-sync", wishlists[key])
		}
	})

	socket.on('share-product', (productData, userName) => {
		var key = getRoom(socket.id);
		if (!key) return;
		for(let a = 0; a < connections[key].length; ++a){
			io.to(connections[key][a]).emit("product-shared", productData, sanitizeString(userName))
		}
	})

	socket.on('disconnect', () => {
		var diffTime = Math.abs(timeOnline[socket.id] - new Date())
		var key
		for (const [k, v] of JSON.parse(JSON.stringify(Object.entries(connections)))) {
			for(let a = 0; a < v.length; ++a){
				if(v[a] === socket.id){
					key = k

					for(let a = 0; a < connections[key].length; ++a){
						io.to(connections[key][a]).emit("user-left", socket.id)
					}

					var index = connections[key].indexOf(socket.id)
					connections[key].splice(index, 1)

					console.log(key, socket.id, Math.ceil(diffTime / 1000))

					if(connections[key].length === 0){
						delete connections[key]
						delete wishlists[key]
					}
				}
			}
		}
	})
})

function getRoom(socketId) {
	for (const [k, v] of Object.entries(connections)) {
		if (v.includes(socketId)) return k;
	}
	return null;
}

server.listen(app.get('port'), () => {
	console.log("listening on", app.get('port'))
})
