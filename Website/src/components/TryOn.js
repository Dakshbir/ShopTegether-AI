import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { Button } from '@material-ui/core';
import CameraAltIcon from '@material-ui/icons/CameraAlt';
import products from '../data/products';

// ─── MediaPipe Face Mesh landmark groups ────────────────────────────────────
const LIPS_OUTER    = [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
const LEFT_EYE_TOP  = [246,161,160,159,158,157,173];
const LEFT_EYE_BOT  = [33,7,163,144,145,153,154,155,133];
const RIGHT_EYE_TOP = [466,388,387,386,385,384,398];
const RIGHT_EYE_BOT = [263,249,390,373,374,380,381,382,362];
const LEFT_BROW     = [70,63,105,66,107];
const RIGHT_BROW    = [336,296,334,293,300];
const FACE_OVAL     = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
// Key single landmarks
const L_EYE_OUTER=33, L_EYE_INNER=133, R_EYE_INNER=362, R_EYE_OUTER=263;
const NOSE_BRIDGE=168, L_TEMPLE=127, R_TEMPLE=356;
const CHIN=152, L_JAW=172, R_JAW=397;
const L_CHEEK_CENTER=234, R_CHEEK_CENTER=454;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src; s.crossOrigin = 'anonymous';
    s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

// Skin tone analysis from pixel sampling
function analyzeSkinTone(ctx, landmarks, W, H) {
  if (!landmarks) return null;
  const px = (lm) => ({ x: Math.round((1 - lm.x) * W), y: Math.round(lm.y * H) });
  // Sample pixels from forehead and cheeks
  const samplePoints = [
    px(landmarks[10]),   // forehead top
    px(landmarks[151]),  // forehead mid
    px(landmarks[234]),  // left cheek
    px(landmarks[454]),  // right cheek
    px(landmarks[50]),   // left cheekbone
    px(landmarks[280]),  // right cheekbone
  ];
  let rSum=0, gSum=0, bSum=0, count=0;
  samplePoints.forEach(pt => {
    if (pt.x >= 0 && pt.x < W && pt.y >= 0 && pt.y < H) {
      const d = ctx.getImageData(pt.x, pt.y, 1, 1).data;
      rSum += d[0]; gSum += d[1]; bSum += d[2]; count++;
    }
  });
  if (!count) return null;
  const r = rSum/count, g = gSum/count, b = bSum/count;
  // Classify Indian skin tones
  const brightness = (r + g + b) / 3;
  if (brightness > 200) return { tone: 'Fair', label: 'गोरा', hex: '#FFDBB4', tip: 'Light pinks & peach shades suit you best' };
  if (brightness > 165) return { tone: 'Wheatish', label: 'गेहुंआ', hex: '#D4A574', tip: 'Warm corals, nudes & oranges flatter you' };
  if (brightness > 130) return { tone: 'Dusky', label: 'सांवला', hex: '#B07D4A', tip: 'Rich jewel tones & bold colors work great' };
  return { tone: 'Deep', label: 'गहरा रंग', hex: '#7B4E2A', tip: 'Vibrant & bright colors make you shine' };
}

const MODES = [
  { key: 'lipstick',   emoji: '💄', label: 'Lipstick',    labelHi: 'लिपस्टिक' },
  { key: 'eyeshadow',  emoji: '👁️', label: 'Eye Shadow',  labelHi: 'आई शैडो' },
  { key: 'kajal',      emoji: '✏️', label: 'Kajal',       labelHi: 'काजल' },
  { key: 'foundation', emoji: '🌸', label: 'Foundation',  labelHi: 'फाउंडेशन' },
  { key: 'blush',      emoji: '🌷', label: 'Blush',       labelHi: 'ब्लश' },
  { key: 'eyewear',    emoji: '🕶️', label: 'Eyewear',     labelHi: 'चश्मा' },
  { key: 'earrings',   emoji: '💎', label: 'Earrings',    labelHi: 'इयररिंग्स' },
  { key: 'necklace',   emoji: '📿', label: 'Necklace',    labelHi: 'नेकलेस' },
  { key: 'hair',       emoji: '💇', label: 'Hair',        labelHi: 'बाल' },
  { key: 'fashion',    emoji: '👗', label: 'Fashion',     labelHi: 'फैशन' },
];

const PALETTE = {
  lipstick: [
    { name: 'Classic Red',   color: '#CC0000' },
    { name: 'Berry Pink',    color: '#C71585' },
    { name: 'Nude Brown',    color: '#A0522D' },
    { name: 'Coral Orange',  color: '#FF7F50' },
    { name: 'Wine Red',      color: '#722F37' },
    { name: 'Rose Pink',     color: '#FF5B7A' },
  ],
  eyeshadow: [
    { name: 'Smoky Brown',   color: 'rgba(60,35,15,0.65)' },
    { name: 'Rose Gold',     color: 'rgba(200,120,80,0.55)' },
    { name: 'Deep Purple',   color: 'rgba(90,20,90,0.55)' },
    { name: 'Golden',        color: 'rgba(180,140,20,0.5)' },
    { name: 'Navy Blue',     color: 'rgba(0,0,120,0.5)' },
    { name: 'Natural Tan',   color: 'rgba(120,80,40,0.5)' },
  ],
  kajal: [
    { name: 'Intense Black', color: '#111111' },
    { name: 'Deep Brown',    color: '#4B2808' },
  ],
  foundation: [
    { name: 'Fair',          color: 'rgba(255,220,185,0.3)' },
    { name: 'Wheatish',      color: 'rgba(210,165,110,0.32)' },
    { name: 'Medium',        color: 'rgba(185,140,90,0.33)' },
    { name: 'Dusky',         color: 'rgba(155,105,65,0.35)' },
  ],
  blush: [
    { name: 'Peachy Pink',   color: 'rgba(255,150,120,0.45)' },
    { name: 'Rose',          color: 'rgba(220,90,120,0.4)' },
    { name: 'Coral',         color: 'rgba(255,110,70,0.4)' },
    { name: 'Berry',         color: 'rgba(180,60,100,0.38)' },
  ],
  eyewear: [
    { name: 'Black Tint',    lensColor: 'rgba(20,20,20,0.75)',  frameColor: '#111' },
    { name: 'Brown Tint',    lensColor: 'rgba(90,55,25,0.65)',  frameColor: '#5d3a1a' },
    { name: 'Rose Gold',     lensColor: 'rgba(150,80,80,0.5)',  frameColor: '#c9956c' },
    { name: 'Blue Tint',     lensColor: 'rgba(20,50,150,0.4)', frameColor: '#1a3a7a' },
    { name: 'No Tint',       lensColor: 'rgba(180,200,255,0.15)', frameColor: '#888' },
  ],
  earrings: [
    { name: 'Gold',          color: '#FFD700' },
    { name: 'Silver',        color: '#C0C0C0' },
    { name: 'Rose Gold',     color: '#B76E79' },
    { name: 'Pearl',         color: '#F0EEE0' },
    { name: 'Pink Stone',    color: '#FF69B4' },
  ],
  necklace: [
    { name: 'Gold',          color: '#FFD700' },
    { name: 'Silver',        color: '#C0C0C0' },
    { name: 'Pearl',         color: '#F0EEE0' },
    { name: 'Rose Gold',     color: '#B76E79' },
  ],
  hair: [
    { name: 'Natural Black', color: '#0a0500' },
    { name: 'Dark Brown',    color: '#3B1A08' },
    { name: 'Burgundy',      color: '#800020' },
    { name: 'Caramel',       color: '#C68642' },
    { name: 'Midnight Blue', color: '#191970' },
    { name: 'Auburn',        color: '#922724' },
  ],
};

class TryOn extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.videoRef   = React.createRef();
    this.canvasRef  = React.createRef();
    this.state = {
      cameraActive:    false,
      selectedProduct: null,
      mode:            'lipstick',
      activeColor:     '#CC0000',
      activeConfig:    null,
      error:           null,
      mediapipeReady:  false,
      loadingMP:       true,
      skinTone:        null,
      showSkinTone:    false,
    };
    this.animFrame       = null;
    this.faceMesh        = null;
    this.mpCamera        = null;
    this.latestLandmarks = null;
    this.analysisCtx     = null;
  }

  componentDidMount() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('product');
    if (productId) {
      const product = products.find(p => p.id === parseInt(productId));
      if (product && product.tryOnAvailable) {
        this.setState({
          selectedProduct: product,
          mode: product.tryOnType || 'lipstick',
          activeColor: product.tryOnColor || '#CC0000',
          activeConfig: product.tryOnConfig || null,
        });
      }
    }
    this.loadMediaPipe();
  }

  componentWillUnmount() { this.stopCamera(); }

  loadMediaPipe = async () => {
    this.setState({ loadingMP: true });
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/face_mesh.js');
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3/camera_utils.js');
      this.setState({ mediapipeReady: true, loadingMP: false });
    } catch (e) {
      this.setState({ mediapipeReady: false, loadingMP: false });
    }
  }

  startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
      const video  = this.videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await new Promise(r => { video.onloadedmetadata = r; });
      video.play();
      this.setState({ cameraActive: true, error: null });
      if (this.state.mediapipeReady && window.FaceMesh) {
        this.initMediaPipe(video);
      } else {
        this.startFallbackRendering();
      }
    } catch (e) {
      this.setState({ error: this.context.language === 'en'
        ? 'Could not access camera. Please allow camera permissions.'
        : 'कैमरा एक्सेस नहीं हो पा रहा। कृपया कैमरा की अनुमति दें।' });
    }
  }

  initMediaPipe = (video) => {
    this.faceMesh = new window.FaceMesh({
      locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${f}`
    });
    this.faceMesh.setOptions({ maxNumFaces:1, refineLandmarks:true, minDetectionConfidence:0.5, minTrackingConfidence:0.5 });
    this.faceMesh.onResults(results => {
      this.latestLandmarks = (results.multiFaceLandmarks && results.multiFaceLandmarks[0]) || null;
      this.drawFrame(video);
    });
    if (window.Camera) {
      this.mpCamera = new window.Camera(video, {
        onFrame: async () => { if (this.faceMesh && this.state.cameraActive) await this.faceMesh.send({ image: video }); },
        width: 640, height: 480,
      });
      this.mpCamera.start();
    } else {
      const loop = () => { if (!this.state.cameraActive) return; this.faceMesh.send({ image: video }); this.animFrame = requestAnimationFrame(loop); };
      loop();
    }
  }

  // ─── Main draw ──────────────────────────────────────────────────────────────
  drawFrame = (video) => {
    const canvas = this.canvasRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d');
    const W = 640, H = 480;
    canvas.width = W; canvas.height = H;

    // Mirror (selfie mode)
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(video, 0, 0, W, H); ctx.restore();

    const lm  = this.latestLandmarks;
    const mode = this.state.mode;

    if (!lm) { this.drawHint(ctx, W, H); }
    else {
      if (mode === 'lipstick')   this.drawLipstick(ctx, lm, W, H);
      if (mode === 'eyeshadow')  this.drawEyeshadow(ctx, lm, W, H);
      if (mode === 'kajal')      this.drawKajal(ctx, lm, W, H);
      if (mode === 'foundation') this.drawFoundation(ctx, lm, W, H);
      if (mode === 'blush')      this.drawBlush(ctx, lm, W, H);
      if (mode === 'eyewear')    this.drawEyewear(ctx, lm, W, H);
      if (mode === 'earrings')   this.drawEarrings(ctx, lm, W, H);
      if (mode === 'necklace')   this.drawNecklace(ctx, lm, W, H);
      if (mode === 'hair')       this.drawHair(ctx, lm, W, H);
    }
    if (mode === 'fashion') this.drawFashion(ctx, W, H);

    // Skin tone analysis (sample once per N frames)
    if (lm && this.state.showSkinTone && !this.skinToneSampled) {
      const tone = analyzeSkinTone(ctx, lm, W, H);
      if (tone) { this.setState({ skinTone: tone }); this.skinToneSampled = true; }
    }
  }

  px = (lm, W, H) => ({ x: (1 - lm.x) * W, y: lm.y * H });

  // ─── Lipstick ────────────────────────────────────────────────────────────────
  drawLipstick = (ctx, lm, W, H) => {
    const p = i => this.px(lm[i], W, H);
    ctx.save();
    ctx.beginPath();
    LIPS_OUTER.forEach((idx, i) => { const pt = p(idx); i===0 ? ctx.moveTo(pt.x,pt.y) : ctx.lineTo(pt.x,pt.y); });
    ctx.closePath();
    ctx.fillStyle = this.state.activeColor;
    ctx.globalAlpha = 0.62;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fill();
    // Gloss highlight
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.18; ctx.fillStyle = 'white';
    const p0=p(0), p267=p(267);
    ctx.beginPath();
    ctx.ellipse((p0.x+p267.x)/2, (p0.y+p267.y)/2-3, Math.abs(p267.x-p0.x)*0.28, 4, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  // ─── Eyeshadow ───────────────────────────────────────────────────────────────
  drawEyeshadow = (ctx, lm, W, H) => {
    const color = this.state.activeColor;
    const p = i => this.px(lm[i], W, H);
    ctx.save();
    // Left eye shadow
    const leftPts = [...LEFT_EYE_TOP, ...LEFT_BROW.slice(0,3)].map(i => p(i));
    const leftExt = leftPts.map(pt => ({ x: pt.x, y: pt.y - 10 }));
    ctx.beginPath();
    [...LEFT_EYE_TOP.map(i=>p(i)), ...leftExt.slice(0,3)].forEach((pt,i)=>i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y));
    ctx.closePath();
    ctx.fillStyle = color; ctx.globalAlpha = 0.55; ctx.fill();

    // Right eye shadow
    const rightPts = [...RIGHT_EYE_TOP, ...RIGHT_BROW.slice(0,3)].map(i => p(i));
    ctx.beginPath();
    [...RIGHT_EYE_TOP.map(i=>p(i)), ...rightPts.slice(0,3).map(pt=>({x:pt.x,y:pt.y-10}))].forEach((pt,i)=>i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y));
    ctx.closePath();
    ctx.fillStyle = color; ctx.globalAlpha = 0.55; ctx.fill();

    // Shimmer sparkles
    if (this.state.activeConfig && this.state.activeConfig.style === 'shimmer') {
      ctx.globalAlpha = 0.7;
      [[L_EYE_OUTER, L_EYE_INNER],[R_EYE_INNER, R_EYE_OUTER]].forEach(([a,b])=>{
        const pa=p(a), pb=p(b);
        const cx=(pa.x+pb.x)/2, cy=(pa.y+pb.y)/2-8;
        for(let i=0;i<6;i++){
          const ax=cx+(Math.random()-0.5)*20, ay=cy+(Math.random()-0.5)*8;
          ctx.beginPath(); ctx.arc(ax,ay,1.5,0,Math.PI*2);
          ctx.fillStyle='rgba(255,255,200,0.9)'; ctx.fill();
        }
      });
    }
    ctx.restore();
  }

  // ─── Kajal / Eyeliner ────────────────────────────────────────────────────────
  drawKajal = (ctx, lm, W, H) => {
    const color = this.state.activeColor;
    const p = i => this.px(lm[i], W, H);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.95;

    // Left upper lash line
    ctx.beginPath();
    LEFT_EYE_TOP.forEach((idx,i)=>{ const pt=p(idx); i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y); });
    ctx.stroke();

    // Right upper lash line
    ctx.beginPath();
    RIGHT_EYE_TOP.forEach((idx,i)=>{ const pt=p(idx); i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y); });
    ctx.stroke();

    // Lower lash line (thinner)
    ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
    ctx.beginPath();
    LEFT_EYE_BOT.forEach((idx,i)=>{ const pt=p(idx); i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y); });
    ctx.stroke();

    ctx.beginPath();
    RIGHT_EYE_BOT.forEach((idx,i)=>{ const pt=p(idx); i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y); });
    ctx.stroke();

    // Wing extension for wing style
    if (this.state.activeConfig && this.state.activeConfig.style === 'wing') {
      const le=p(L_EYE_OUTER), re=p(R_EYE_OUTER);
      ctx.lineWidth=2.5; ctx.globalAlpha=0.9;
      ctx.beginPath(); ctx.moveTo(le.x,le.y); ctx.lineTo(le.x-10,le.y-8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(re.x,re.y); ctx.lineTo(re.x+10,re.y-8); ctx.stroke();
    }
    ctx.restore();
  }

  // ─── Foundation ──────────────────────────────────────────────────────────────
  drawFoundation = (ctx, lm, W, H) => {
    const color = this.state.activeColor;
    const p = i => this.px(lm[i], W, H);
    ctx.save();
    ctx.beginPath();
    FACE_OVAL.forEach((idx,i)=>{ const pt=p(idx); i===0?ctx.moveTo(pt.x,pt.y):ctx.lineTo(pt.x,pt.y); });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fill();
    ctx.restore();
  }

  // ─── Blush ───────────────────────────────────────────────────────────────────
  drawBlush = (ctx, lm, W, H) => {
    const color = this.state.activeColor;
    const p = i => this.px(lm[i], W, H);
    const lc = p(L_CHEEK_CENTER), rc = p(R_CHEEK_CENTER);
    ctx.save();
    // Left cheek oval
    const grad1 = ctx.createRadialGradient(lc.x,lc.y,0, lc.x,lc.y,38);
    grad1.addColorStop(0, color); grad1.addColorStop(1, 'transparent');
    ctx.fillStyle = grad1; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(lc.x, lc.y, 38, 26, -0.3, 0, Math.PI*2); ctx.fill();
    // Right cheek oval
    const grad2 = ctx.createRadialGradient(rc.x,rc.y,0, rc.x,rc.y,38);
    grad2.addColorStop(0, color); grad2.addColorStop(1, 'transparent');
    ctx.fillStyle = grad2;
    ctx.beginPath(); ctx.ellipse(rc.x, rc.y, 38, 26, 0.3, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  // ─── Eyewear (Sunglasses) ────────────────────────────────────────────────────
  drawEyewear = (ctx, lm, W, H) => {
    const cfg   = this.state.activeConfig || { lensColor:'rgba(20,20,20,0.7)', frameColor:'#111', style:'wayfarer' };
    const p     = i => this.px(lm[i], W, H);
    const lOut=p(L_EYE_OUTER), lIn=p(L_EYE_INNER), rIn=p(R_EYE_INNER), rOut=p(R_EYE_OUTER);
    const lCx=(lOut.x+lIn.x)/2, lCy=(lOut.y+lIn.y)/2-4;
    const rCx=(rOut.x+rIn.x)/2, rCy=(rOut.y+rIn.y)/2-4;
    const lRx=Math.abs(lOut.x-lIn.x)/2*1.35, lRy=lRx*0.52;
    const rRx=Math.abs(rOut.x-rIn.x)/2*1.35, rRy=rRx*0.52;
    const style = cfg.style || 'wayfarer';

    ctx.save();
    // ── Lens fills ──
    ctx.globalAlpha = 0.88;
    ctx.fillStyle   = cfg.lensColor;
    ctx.beginPath();
    if (style === 'cateye') {
      ctx.save(); ctx.translate(lCx,lCy); ctx.rotate(-0.18);
      ctx.ellipse(0,0, lRx*1.1, lRy, 0, 0, Math.PI*2); ctx.restore();
    } else if (style === 'oversized') {
      ctx.ellipse(lCx, lCy, lRx*1.4, lRy*1.4, 0, 0, Math.PI*2);
    } else {
      ctx.ellipse(lCx, lCy, lRx, lRy, 0, 0, Math.PI*2);
    }
    ctx.fill();

    ctx.beginPath();
    if (style === 'cateye') {
      ctx.save(); ctx.translate(rCx,rCy); ctx.rotate(0.18);
      ctx.ellipse(0,0, rRx*1.1, rRy, 0, 0, Math.PI*2); ctx.restore();
    } else if (style === 'oversized') {
      ctx.ellipse(rCx, rCy, rRx*1.4, rRy*1.4, 0, 0, Math.PI*2);
    } else {
      ctx.ellipse(rCx, rCy, rRx, rRy, 0, 0, Math.PI*2);
    }
    ctx.fill();

    // ── Frames ──
    ctx.strokeStyle = cfg.frameColor; ctx.lineWidth = 2.2; ctx.globalAlpha = 1;
    ctx.beginPath();
    if (style === 'cateye') {
      ctx.save(); ctx.translate(lCx,lCy); ctx.rotate(-0.18); ctx.ellipse(0,0,lRx*1.1,lRy,0,0,Math.PI*2); ctx.restore();
    } else if (style === 'oversized') {
      ctx.ellipse(lCx,lCy,lRx*1.4,lRy*1.4,0,0,Math.PI*2);
    } else { ctx.ellipse(lCx,lCy,lRx,lRy,0,0,Math.PI*2); }
    ctx.stroke();
    ctx.beginPath();
    if (style === 'cateye') {
      ctx.save(); ctx.translate(rCx,rCy); ctx.rotate(0.18); ctx.ellipse(0,0,rRx*1.1,rRy,0,0,Math.PI*2); ctx.restore();
    } else if (style === 'oversized') {
      ctx.ellipse(rCx,rCy,rRx*1.4,rRy*1.4,0,0,Math.PI*2);
    } else { ctx.ellipse(rCx,rCy,rRx,rRy,0,0,Math.PI*2); }
    ctx.stroke();

    // ── Nose bridge ──
    const nb = p(NOSE_BRIDGE);
    ctx.lineWidth = 2; ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(lIn.x, lCy);
    ctx.quadraticCurveTo(nb.x, nb.y, rIn.x, rCy);
    ctx.stroke();

    // ── Temple arms ──
    const lT=p(L_TEMPLE), rT=p(R_TEMPLE);
    ctx.beginPath(); ctx.moveTo(lOut.x,lCy); ctx.lineTo(lT.x-5, lCy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rOut.x,rCy); ctx.lineTo(rT.x+5, rCy); ctx.stroke();

    // ── Lens glare ──
    ctx.globalAlpha = 0.12; ctx.fillStyle = 'white';
    ctx.beginPath(); ctx.ellipse(lCx-lRx*0.3, lCy-lRy*0.25, lRx*0.25, lRy*0.3, -0.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rCx-rRx*0.3, rCy-rRy*0.25, rRx*0.25, rRy*0.3, -0.5, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  // ─── Earrings ────────────────────────────────────────────────────────────────
  drawEarrings = (ctx, lm, W, H) => {
    const color  = this.state.activeColor;
    const style  = (this.state.activeConfig && this.state.activeConfig.style) || 'drop';
    const p = i => this.px(lm[i], W, H);
    const lLobe = p(L_JAW);  // approximate left earlobe
    const rLobe = p(R_JAW);  // approximate right earlobe
    // Nudge outward
    const lx = lLobe.x - 8, ly = lLobe.y - 5;
    const rx = rLobe.x + 8, ry = rLobe.y - 5;

    ctx.save(); ctx.globalAlpha = 0.92;
    if (style === 'jhumka') {
      this._drawJhumka(ctx, lx, ly, color);
      this._drawJhumka(ctx, rx, ry, color);
    } else if (style === 'hoop') {
      ctx.strokeStyle = color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(lx, ly+14, 12, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry+14, 12, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(lx,ly,4,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx,ry,4,0,Math.PI*2); ctx.fill();
    } else if (style === 'stud') {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(lx,ly,6,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx,ry,6,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(lx-2,ly-2,2,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx-2,ry-2,2,0,Math.PI*2); ctx.stroke();
    } else {
      // drop earring (default)
      [{ x:lx,y:ly },{ x:rx,y:ry }].forEach(pt => {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(pt.x,pt.y,4,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(pt.x,pt.y+4); ctx.lineTo(pt.x,pt.y+18); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(pt.x,pt.y+22,6,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath(); ctx.arc(pt.x-2,pt.y+20,2,0,Math.PI*2); ctx.fill();
      });
    }
    ctx.restore();
  }

  _drawJhumka = (ctx, x, y, color) => {
    // Dome + fringe
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y+2, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y+12, 9, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x+i*2.8, y+20); ctx.lineTo(x+i*2.8, y+26); ctx.stroke();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x+i*2.8, y+27, 2, 0, Math.PI*2); ctx.fill();
    }
  }

  // ─── Necklace ────────────────────────────────────────────────────────────────
  drawNecklace = (ctx, lm, W, H) => {
    const color = this.state.activeColor;
    const style = (this.state.activeConfig && this.state.activeConfig.style) || 'strand';
    const p = i => this.px(lm[i], W, H);
    const chin  = p(CHIN);
    const lJaw  = p(L_JAW);
    const rJaw  = p(R_JAW);
    const neckY = chin.y + 28;
    const neckW = Math.abs(rJaw.x - lJaw.x) * 0.7;

    ctx.save(); ctx.globalAlpha = 0.88;
    if (style === 'choker') {
      // Choker band close to neck
      const grad = ctx.createLinearGradient(chin.x-neckW, neckY-10, chin.x+neckW, neckY-10);
      grad.addColorStop(0,'transparent'); grad.addColorStop(0.2,color); grad.addColorStop(0.8,color); grad.addColorStop(1,'transparent');
      ctx.strokeStyle = grad; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(chin.x, neckY-10, neckW*0.9, 8, 0, Math.PI*0.95, Math.PI*2.05);
      ctx.stroke();
      // Pendant
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(chin.x, neckY+2, 6, 0, Math.PI*2); ctx.fill();
    } else if (style === 'layered') {
      [0,10,20].forEach((offset,layer) => {
        ctx.strokeStyle = color; ctx.lineWidth = 1.5 + layer*0.3; ctx.globalAlpha = 0.7+layer*0.1;
        ctx.beginPath(); ctx.ellipse(chin.x, neckY+offset, neckW*(0.8+layer*0.1), 8+offset*0.5, 0, Math.PI*0.9, Math.PI*2.1); ctx.stroke();
      });
    } else {
      // Strand (default) with beads
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(chin.x, neckY, neckW, 10, 0, Math.PI*0.85, Math.PI*2.15); ctx.stroke();
      // Bead dots
      ctx.fillStyle = color;
      for (let i=0; i<9; i++) {
        const angle = Math.PI * (0.85 + i * (1.3/8));
        const bx = chin.x + Math.cos(angle)*neckW;
        const by = neckY  + Math.sin(angle)*10;
        ctx.beginPath(); ctx.arc(bx,by,3,0,Math.PI*2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // ─── Hair ────────────────────────────────────────────────────────────────────
  drawHair = (ctx, lm, W, H) => {
    const color  = this.state.activeColor;
    const style  = (this.state.activeConfig && this.state.activeConfig.style) || 'color';
    const p = i => this.px(lm[i], W, H);
    const top   = p(10);
    const lTemp = p(L_TEMPLE);
    const rTemp = p(R_TEMPLE);

    ctx.save();
    if (style === 'highlights') {
      // Highlight streaks
      ctx.globalAlpha = 0.55; ctx.strokeStyle = color; ctx.lineWidth = 6;
      const streaks = [-30,-15,0,15,30];
      streaks.forEach(off => {
        ctx.beginPath(); ctx.moveTo(top.x+off, top.y-30); ctx.lineTo(top.x+off, top.y+20); ctx.stroke();
      });
    } else {
      // Full hair color - draw hair shape above forehead
      const hairGrad = ctx.createLinearGradient(top.x, top.y-60, top.x, top.y+10);
      hairGrad.addColorStop(0, color);
      hairGrad.addColorStop(0.7, color);
      hairGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = hairGrad; ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(lTemp.x, lTemp.y);
      ctx.quadraticCurveTo(lTemp.x-20, top.y-30, top.x, top.y-60);
      ctx.quadraticCurveTo(rTemp.x+20, top.y-30, rTemp.x, rTemp.y);
      ctx.lineTo(top.x, top.y);
      ctx.closePath();
      ctx.fill();

      if (style === 'straight') {
        // Extensions hanging down sides
        ctx.fillStyle = color; ctx.globalAlpha = 0.6;
        const extH = 80;
        ctx.beginPath();
        ctx.moveTo(lTemp.x, lTemp.y);
        ctx.lineTo(lTemp.x-12, lTemp.y+extH);
        ctx.lineTo(lTemp.x+8, lTemp.y+extH);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rTemp.x, rTemp.y);
        ctx.lineTo(rTemp.x+12, rTemp.y+extH);
        ctx.lineTo(rTemp.x-8, rTemp.y+extH);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  // ─── Fashion overlay ─────────────────────────────────────────────────────────
  drawFashion = (ctx, W, H) => {
    const bx=W*0.25, by=H*0.28, bw=W*0.5, bh=H*0.62;
    ctx.save();
    ctx.strokeStyle='#FF9900'; ctx.lineWidth=2; ctx.setLineDash([6,4]);
    ctx.strokeRect(bx,by,bw,bh); ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,153,0,0.92)';
    ctx.fillRect(bx,by-32,bw,30);
    ctx.fillStyle='#232f3e'; ctx.font='bold 13px system-ui'; ctx.textAlign='center';
    ctx.fillText(this.context.language==='en'?'AI Garment Placement Active':'AI गारमेंट प्लेसमेंट', W/2, by-12);
    ctx.restore();
  }

  // ─── No face hint ────────────────────────────────────────────────────────────
  drawHint = (ctx, W, H) => {
    ctx.save();
    ctx.fillStyle='rgba(0,0,0,0.55)';
    ctx.fillRect(W/2-170,H-52,340,38);
    ctx.fillStyle='white'; ctx.font='14px system-ui'; ctx.textAlign='center';
    ctx.fillText(this.context.language==='en'?'Position your face in the center':'चेहरा बीच में लाएं', W/2, H-27);
    ctx.restore();
  }

  // ─── Fallback (no MediaPipe) ─────────────────────────────────────────────────
  startFallbackRendering = () => {
    const render = () => { if (!this.state.cameraActive) return; this.drawFallback(); this.animFrame=requestAnimationFrame(render); };
    render();
  }
  drawFallback = () => {
    const video=this.videoRef.current, canvas=this.canvasRef.current;
    if (!video||!canvas||video.readyState<2) return;
    const ctx=canvas.getContext('2d'), W=video.videoWidth||640, H=video.videoHeight||480;
    canvas.width=W; canvas.height=H;
    ctx.save(); ctx.translate(W,0); ctx.scale(-1,1); ctx.drawImage(video,0,0,W,H); ctx.restore();
    const mode=this.state.mode, cx=W/2;
    if (mode==='lipstick') {
      const cy=H*0.62, lw=W*0.12, lh=H*0.03;
      ctx.save(); ctx.globalCompositeOperation='multiply'; ctx.fillStyle=this.state.activeColor; ctx.globalAlpha=0.52;
      ctx.beginPath(); ctx.ellipse(cx,cy,lw,lh,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx,cy+lh*1.4,lw*0.85,lh*0.9,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    } else if (mode==='eyewear') {
      const eyeY=H*0.38;
      ctx.save(); ctx.fillStyle='rgba(20,20,20,0.65)'; ctx.globalAlpha=0.8;
      ctx.beginPath(); ctx.ellipse(cx-W*0.12, eyeY, W*0.1, H*0.055, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+W*0.12, eyeY, W*0.1, H*0.055, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle='#333'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx-W*0.12,eyeY,W*0.1,H*0.055,0,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+W*0.12,eyeY,W*0.1,H*0.055,0,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx-W*0.02,eyeY); ctx.quadraticCurveTo(cx,eyeY+8,cx+W*0.02,eyeY); ctx.stroke();
      ctx.restore();
    } else if (mode==='fashion') {
      this.drawFashion(ctx, W, H);
    } else {
      // Generic hint
      ctx.save(); ctx.fillStyle='rgba(255,153,0,0.15)';
      ctx.fillRect(W*0.2,H*0.15,W*0.6,H*0.7);
      ctx.strokeStyle='#FF9900'; ctx.lineWidth=2; ctx.setLineDash([6,4]);
      ctx.strokeRect(W*0.2,H*0.15,W*0.6,H*0.7); ctx.restore();
    }
  }

  stopCamera = () => {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    if (this.mpCamera) { try{this.mpCamera.stop();}catch(e){} this.mpCamera=null; }
    if (this.faceMesh)  { try{this.faceMesh.close();}catch(e){} this.faceMesh=null; }
    this.latestLandmarks = null; this.skinToneSampled = false;
    if (this.videoRef.current && this.videoRef.current.srcObject)
      this.videoRef.current.srcObject.getTracks().forEach(t=>t.stop());
    this.setState({ cameraActive:false, skinTone:null, showSkinTone:false });
  }

  handleModeChange = (key) => {
    this.skinToneSampled = false;
    const palette = PALETTE[key];
    const first   = palette && palette[0];
    let activeColor='#CC0000', activeConfig=null;
    if (first) {
      if (first.color)      activeColor = first.color;
      if (first.lensColor)  activeConfig = first;
      if (first.style)      activeConfig = first;
    }
    this.setState({ mode: key, activeColor, activeConfig });
  }

  handleSwatchClick = (swatch) => {
    this.skinToneSampled = false;
    if (swatch.color) this.setState({ activeColor: swatch.color, activeConfig: swatch });
    else if (swatch.lensColor) this.setState({ activeColor: swatch.lensColor, activeConfig: swatch });
  }

  render() {
    const { t, language } = this.context;
    const { cameraActive, mode, activeColor, activeConfig, error, mediapipeReady, loadingMP, skinTone, showSkinTone } = this.state;
    const swatches = PALETTE[mode] || [];

    const aiLabel = loadingMP ? (language==='en'?'Loading AI...':'AI लोड हो रहा है...')
      : mediapipeReady ? (language==='en'?'✓ MediaPipe AI Ready':'✓ AI तैयार है')
      : (language==='en'?'Basic Mode':'बेसिक मोड');
    const aiColor = loadingMP?'#e65100': mediapipeReady?'#2e7d32':'#555';
    const aiBg    = loadingMP?'#fff3e0': mediapipeReady?'#e8f5e9':'#f5f5f5';

    return (
      <div style={{ padding:'24px' }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'8px' }}>
          <h2 style={{ margin:0, color:'#232f3e' }}>
            {language==='en'?'AI Virtual Try-On':'AI वर्चुअल ट्राई-ऑन'}
          </h2>
          <span style={{ fontSize:'11px', padding:'3px 10px', borderRadius:'12px', background:aiBg, color:aiColor, fontWeight:'700' }}>
            {aiLabel}
          </span>
        </div>
        <p style={{ color:'#666', margin:'0 0 20px', fontSize:'14px' }}>
          {language==='en'
            ? 'Try lipstick, eyewear, earrings, necklaces, hair color, blush, eyeshadow & more — powered by 468-point AI face tracking'
            : 'लिपस्टिक, चश्मा, इयररिंग्स, नेकलेस, हेयर कलर और बहुत कुछ ट्राई करें — 468-पॉइंट AI फेस ट्रैकिंग'}
        </p>

        {/* Mode pills */}
        <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'20px' }}>
          {MODES.map(({ key, emoji, label, labelHi }) => (
            <div key={key} onClick={() => this.handleModeChange(key)} style={{
              padding:'7px 14px', borderRadius:'20px', cursor:'pointer', fontSize:'13px', fontWeight:'600',
              background: mode===key?'#FF9900':'#f0f0f0',
              color: mode===key?'#232f3e':'#555',
              border: mode===key?'none':'1px solid #ddd',
              display:'flex', alignItems:'center', gap:'4px',
              transition:'all 0.15s'
            }}>
              <span>{emoji}</span>
              <span>{language==='en'?label:labelHi}</span>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:'24px', flexWrap:'wrap' }}>
          {/* Camera */}
          <div style={{ flex:'1 1 420px' }}>
            <div style={{ position:'relative', background:'#000', borderRadius:'12px', overflow:'hidden', aspectRatio:'4/3' }}>
              <video ref={this.videoRef} autoPlay playsInline muted style={{ display:'none' }} />
              <canvas ref={this.canvasRef} style={{ width:'100%', height:'100%', objectFit:'cover', display:cameraActive?'block':'none' }} />
              {!cameraActive && (
                <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#232f3e,#37475a)' }}>
                  <CameraAltIcon style={{ fontSize:'64px', color:'#FF9900', marginBottom:'16px' }} />
                  <p style={{ color:'#ccc', fontSize:'14px', marginBottom:'16px', textAlign:'center', maxWidth:'260px' }}>
                    {language==='en'?'Activate camera to try on products in real-time':'उत्पाद ट्राई करने के लिए कैमरा चालू करें'}
                  </p>
                  <Button variant="contained" onClick={this.startCamera} style={{ background:'#FF9900', color:'#232f3e', fontWeight:'bold', textTransform:'none', borderRadius:'8px', padding:'10px 32px' }} startIcon={<CameraAltIcon />}>
                    {t.startCamera}
                  </Button>
                  {error && <p style={{ color:'#ff6b6b', marginTop:'12px', fontSize:'13px', textAlign:'center', maxWidth:'280px' }}>{error}</p>}
                </div>
              )}
            </div>

            {cameraActive && (
              <div style={{ display:'flex', gap:'12px', marginTop:'12px', flexWrap:'wrap' }}>
                <Button variant="outlined" onClick={this.stopCamera} style={{ borderColor:'#cc0c39', color:'#cc0c39', textTransform:'none', borderRadius:'8px' }}>
                  {language==='en'?'Stop Camera':'कैमरा बंद करें'}
                </Button>
                <Button variant="outlined" onClick={() => { this.skinToneSampled=false; this.setState({ showSkinTone:!showSkinTone }); }} style={{ borderColor:'#5c6bc0', color:'#5c6bc0', textTransform:'none', borderRadius:'8px' }}>
                  {language==='en'?'🧬 Analyse Skin Tone':'🧬 स्किन टोन जांचें'}
                </Button>
              </div>
            )}
          </div>

          {/* Controls */}
          <div style={{ flex:'0 0 260px' }}>
            {/* Swatches */}
            {swatches.length > 0 && (
              <>
                <h4 style={{ margin:'0 0 10px', color:'#232f3e', fontSize:'14px' }}>
                  {language==='en'?'Select Shade / Style':'शेड / स्टाइल चुनें'}
                </h4>
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'20px' }}>
                  {swatches.map((sw, i) => {
                    const bg   = sw.color || sw.lensColor || '#999';
                    const isSel = activeColor === (sw.color||sw.lensColor);
                    return (
                      <div key={i} onClick={() => this.handleSwatchClick(sw)} title={sw.name} style={{
                        width:'38px', height:'38px', borderRadius:'50%', cursor:'pointer',
                        background: bg, border: isSel?'3px solid #232f3e':'2px solid #ddd',
                        boxShadow: isSel?'0 0 0 2px #FF9900':'none',
                        transition:'all 0.2s', flexShrink:0,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:'9px', color:'white', fontWeight:'bold', textShadow:'0 0 3px #000'
                      }}>
                        {sw.name && sw.name.slice(0,2)}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Skin Tone Result */}
            {showSkinTone && skinTone && (
              <div style={{ background:'#f3e5f5', borderRadius:'12px', padding:'14px', marginBottom:'16px', border:'1px solid #ce93d8' }}>
                <p style={{ margin:'0 0 6px', fontWeight:'700', color:'#6a1b9a', fontSize:'13px' }}>
                  🧬 {language==='en'?'Your Skin Tone:':'आपकी स्किन टोन:'}
                  <span style={{ marginLeft:'8px', background:skinTone.hex, padding:'2px 8px', borderRadius:'8px', color:skinTone.tone==='Fair'?'#333':'white', fontSize:'12px' }}>
                    {language==='en'?skinTone.tone:skinTone.label}
                  </span>
                </p>
                <p style={{ margin:0, fontSize:'12px', color:'#555', lineHeight:'1.4' }}>
                  💡 {skinTone.tip}
                </p>
              </div>
            )}
            {showSkinTone && !skinTone && cameraActive && (
              <div style={{ background:'#e8f5e9', borderRadius:'8px', padding:'10px', marginBottom:'16px', fontSize:'12px', color:'#2e7d32' }}>
                {language==='en'?'Position face clearly in camera to analyse skin tone...':'चेहरा कैमरे में स्पष्ट रखें...'}
              </div>
            )}

            {/* AI Status */}
            <div style={{ background:aiBg, borderRadius:'10px', padding:'12px', marginBottom:'16px' }}>
              <p style={{ margin:'0 0 4px', fontSize:'12px', fontWeight:'700', color:aiColor }}>
                {mediapipeReady?(language==='en'?'✓ 468 Face Landmarks Active':'✓ 468 फेस लैंडमार्क्स एक्टिव'):(language==='en'?'AI Face Tracking':'AI फेस ट्रैकिंग')}
              </p>
              <p style={{ margin:0, fontSize:'11px', color:'#666' }}>
                {mediapipeReady?(language==='en'?'Real-time overlay on 10 product categories':'10 कैटेगरी में रियल-टाइम ओवरले'):(loadingMP?(language==='en'?'Loading models...':'मॉडल लोड हो रहे हैं...'):(language==='en'?'Using approximation mode':'अनुमान मोड'))}
              </p>
            </div>

            {/* Try-on tip */}
            <div style={{ background:'#fff8e1', borderRadius:'8px', padding:'10px', fontSize:'12px', color:'#e65100' }}>
              <strong>{language==='en'?'💡 Tip: ':'💡 टिप: '}</strong>
              {mode==='eyewear' && (language==='en'?'Face camera straight for best glasses fit':'बेहतर फिटिंग के लिए कैमरे की तरफ सीधे देखें')}
              {mode==='earrings' && (language==='en'?'Turn face slightly to see earrings on sides':'इयररिंग्स देखने के लिए थोड़ा साइड करें')}
              {mode==='necklace' && (language==='en'?'Tilt chin up slightly for necklace visibility':'नेकलेस के लिए ठुड्डी थोड़ी ऊपर करें')}
              {mode==='hair' && (language==='en'?'Face camera directly for best hair preview':'बेहतर हेयर प्रीव्यू के लिए सीधे देखें')}
              {mode==='lipstick' && (language==='en'?'Natural light gives the most accurate lip color':'नेचुरल लाइट में सबसे सटीक रंग दिखेगा')}
              {mode==='blush' && (language==='en'?'Smile slightly to define cheekbones':'ब्लश के लिए थोड़ा मुस्कुराएं')}
              {(mode==='eyeshadow'||mode==='kajal') && (language==='en'?'Open eyes wide for best effect':'बेहतर इफेक्ट के लिए आंखें चौड़ी खोलें')}
              {mode==='foundation' && (language==='en'?'Choose the shade closest to your skin tone':'अपनी स्किन टोन से मिलता-जुलता शेड चुनें')}
              {mode==='fashion' && (language==='en'?'Step back to see full garment placement':'पूरा गारमेंट देखने के लिए पीछे हटें')}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default TryOn;
