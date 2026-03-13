import React, { useState } from 'react';
import { Button } from '@material-ui/core';

// ─── Indian size charts ────────────────────────────────────────────────────
const WOMEN_TOPS = [
  { size:'XS', chest:[28,30], waist:[22,24], hip:[31,33] },
  { size:'S',  chest:[30,32], waist:[24,26], hip:[33,35] },
  { size:'M',  chest:[32,34], waist:[26,28], hip:[35,37] },
  { size:'L',  chest:[34,36], waist:[28,30], hip:[37,39] },
  { size:'XL', chest:[36,38], waist:[30,33], hip:[39,42] },
  { size:'XXL',chest:[38,42], waist:[33,37], hip:[42,46] },
];
const MEN_TOPS = [
  { size:'S',   chest:[36,38], waist:[30,32], shoulder:[16,16.5] },
  { size:'M',   chest:[38,40], waist:[32,34], shoulder:[16.5,17] },
  { size:'L',   chest:[40,42], waist:[34,36], shoulder:[17,17.5] },
  { size:'XL',  chest:[42,44], waist:[36,38], shoulder:[17.5,18] },
  { size:'XXL', chest:[44,47], waist:[38,42], shoulder:[18,18.5] },
];
const SHOES_WOMEN = [
  {size:'UK 3', cm:22.0}, {size:'UK 4', cm:23.0}, {size:'UK 5', cm:24.0},
  {size:'UK 6', cm:25.0}, {size:'UK 7', cm:26.0}, {size:'UK 8', cm:27.0},
];
const SHOES_MEN = [
  {size:'UK 6', cm:24.5}, {size:'UK 7', cm:25.5}, {size:'UK 8', cm:26.0},
  {size:'UK 9', cm:26.5}, {size:'UK 10', cm:27.5}, {size:'UK 11', cm:28.5},
];

// ─── Helper predictor ─────────────────────────────────────────────────────
function predictClothingSize(gender, chest, waist) {
  const chart = gender === 'women' ? WOMEN_TOPS : MEN_TOPS;
  // Find best match by chest
  for (const row of chart) {
    if (chest >= row.chest[0] && chest <= row.chest[1]) return { size: row.size, confidence: 'High', note: '' };
  }
  // Approximate: return closest
  const sorted = [...chart].sort((a,b) => {
    const distA = Math.min(Math.abs(chest-a.chest[0]), Math.abs(chest-a.chest[1]));
    const distB = Math.min(Math.abs(chest-b.chest[0]), Math.abs(chest-b.chest[1]));
    return distA - distB;
  });
  return { size: sorted[0].size, confidence: 'Medium', note: 'Based on chest measurement approximation' };
}

function predictShoeSize(gender, footLength) {
  const chart = gender === 'women' ? SHOES_WOMEN : SHOES_MEN;
  const closest = chart.reduce((best, cur) => Math.abs(cur.cm - footLength) < Math.abs(best.cm - footLength) ? cur : best);
  return { size: closest.size, confidence: Math.abs(closest.cm - footLength) < 0.5 ? 'High' : 'Medium' };
}

// ─── Component ───────────────────────────────────────────────────────────────
const SizePredictor = ({ product, language }) => {
  const [open, setOpen] = useState(false);
  const [gender, setGender] = useState('women');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [footLen, setFootLen] = useState('');
  const [result, setResult] = useState(null);

  const isShoe = product && (product.subcategory === 'shoes');
  const hasSizes = product && product.sizes && product.sizes.length > 0;

  if (!hasSizes) return null;

  const predict = () => {
    let res = null;
    if (isShoe && footLen) {
      const p = predictShoeSize(gender, parseFloat(footLen));
      res = { ...p, label: 'Recommended Shoe Size' };
    } else if (chest && waist) {
      const p = predictClothingSize(gender, parseFloat(chest), parseFloat(waist));
      res = { ...p, label: 'Recommended Clothing Size' };
    } else if (chest) {
      const p = predictClothingSize(gender, parseFloat(chest), 0);
      res = { ...p, label: 'Recommended Size (based on chest)' };
    } else {
      // Rough BMI-based approximation
      if (height && weight) {
        const h = parseFloat(height)/100;
        const bmi = parseFloat(weight) / (h*h);
        let sz;
        if (bmi < 17) sz='XS'; else if (bmi < 20) sz='S'; else if (bmi < 23) sz='M'; else if (bmi < 27) sz='L'; else if (bmi < 30) sz='XL'; else sz='XXL';
        res = { size: sz, confidence: 'Low', label: 'Estimated Size (height+weight)', note: 'For accuracy, add chest/waist measurements' };
      }
    }
    setResult(res);
  };

  const confColor = { High: '#2e7d32', Medium: '#e65100', Low: '#888' };

  return (
    <div style={{ margin: '16px 0' }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          cursor: 'pointer', padding: '10px 14px',
          background: open ? '#fff3e0' : '#f5f5f5',
          borderRadius: '8px',
          border: open ? '1px solid #FF9900' : '1px solid #ddd',
          transition: 'all 0.15s',
        }}
      >
        <span style={{ fontSize: '18px' }}>📏</span>
        <span style={{ fontWeight: '600', color: '#232f3e', fontSize: '14px' }}>
          {language === 'hi' ? 'AI साइज़ प्रेडिक्टर' : 'AI Size Predictor'}
        </span>
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#888' }}>
          {open ? '▲ Close' : '▼ Find My Size'}
        </span>
      </div>

      {open && (
        <div style={{ background: 'white', border: '1px solid #eee', borderTop: 'none', borderRadius: '0 0 8px 8px', padding: '16px' }}>
          {/* Gender toggle */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {[{val:'women',label:'Women'},{val:'men',label:'Men'}].map(g => (
              <div key={g.val} onClick={() => { setGender(g.val); setResult(null); }} style={{
                padding: '6px 18px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                background: gender===g.val ? '#FF9900' : '#f0f0f0',
                color: gender===g.val ? '#232f3e' : '#666',
              }}>
                {g.label}
              </div>
            ))}
          </div>

          {isShoe ? (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>Foot Length (cm)</label>
              <input type="number" value={footLen} onChange={e=>setFootLen(e.target.value)} placeholder="e.g. 24.5"
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' }} />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>Height (cm)</label>
                <input type="number" value={height} onChange={e=>setHeight(e.target.value)} placeholder="e.g. 162"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>Weight (kg)</label>
                <input type="number" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="e.g. 58"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>Chest (inches)</label>
                <input type="number" value={chest} onChange={e=>setChest(e.target.value)} placeholder="e.g. 34"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>Waist (inches)</label>
                <input type="number" value={waist} onChange={e=>setWaist(e.target.value)} placeholder="e.g. 28"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' }} />
              </div>
            </div>
          )}

          <Button variant="contained" onClick={predict} style={{ background:'#FF9900', color:'#232f3e', fontWeight:'bold', textTransform:'none', borderRadius:'8px', padding:'8px 24px', marginBottom:'12px' }}>
            🔍 Predict My Size
          </Button>

          {result && (
            <div style={{ background: '#f0f4ff', borderRadius: '10px', padding: '14px', border: '1px solid #c5cae9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{ background: '#3f51b5', color: 'white', borderRadius: '8px', padding: '8px 18px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: '800', lineHeight: 1 }}>{result.size}</p>
                  <p style={{ margin: 0, fontSize: '10px', opacity: 0.8 }}>Recommended</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#232f3e' }}>{result.label}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: confColor[result.confidence] }}>
                    Confidence: <strong>{result.confidence}</strong>
                  </p>
                  {result.note && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#888' }}>{result.note}</p>}
                </div>
              </div>
              {/* Show available sizes with highlight */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                {product.sizes.map(sz => (
                  <span key={sz} style={{
                    padding: '5px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: '600',
                    background: sz === result.size ? '#3f51b5' : '#e8eaf6',
                    color: sz === result.size ? 'white' : '#555',
                    border: sz === result.size ? 'none' : '1px solid #c5cae9',
                  }}>
                    {sz} {sz === result.size ? '← You' : ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p style={{ fontSize: '11px', color: '#aaa', marginTop: '10px', margin: 0 }}>
            💡 Tip: Measure over a well-fitting garment for best accuracy.
          </p>
        </div>
      )}
    </div>
  );
};

export default SizePredictor;
