import { useEffect, useState } from 'react';
import { MapPin, Info, RefreshCw, BarChart3, IndianRupee, Calculator } from 'lucide-react';
import './MarketInsights.css';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const money = n => n == null || !Number.isFinite(Number(n)) ? 'Unavailable' : '₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const date = r => String(r.price_date || '').slice(0,10);
const options = (rows,k) => [...new Set(rows.map(r=>r[k]).filter(Boolean))].sort();
async function request(path,method='GET') {
  const res=await fetch(`${BASE}${path}`,{method});
  const data=await res.json();
  if(!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
  return data;
}
export default function MarketInsights(){
 const [rows,setRows]=useState([]), [busy,setBusy]=useState(true), [error,setError]=useState(''), [notice,setNotice]=useState('');
 const [crop,setCrop]=useState(''), [district,setDistrict]=useState(''), [mandi,setMandi]=useState(''), [page,setPage]=useState(1), [quantity,setQuantity]=useState('10'), [priceId,setPriceId]=useState('');
 async function load(refresh=false){
  setBusy(true);setError('');setNotice('');
  try { if(refresh){const result=await request('/market/refresh','POST');setNotice(result.status==='success' ? `Refresh completed: ${result.saved} price upserts.` : result.message || result.status);} } catch(e){setError(e.message);}
  try {const data=await request('/market');if(!Array.isArray(data))throw new Error('Invalid market response');setRows(data);setPage(1);}catch(e){setError(e.message);}finally{setBusy(false);}
 }
 useEffect(()=>{load();},[]);
 const filtered=rows.filter(r=>(!crop||r.crop===crop)&&(!district||r.district===district)&&(!mandi||r.mandi===mandi));
 const pages=Math.max(1,Math.ceil(filtered.length/20));
 const current=Math.min(page,pages);
 const selected=filtered.find(r=>r.price_id===priceId)||filtered[0];
 const qty=Number(quantity);
 const revenue=selected&&quantity!==''&&Number.isFinite(qty)&&qty>=0 ? qty*Number(selected.modal_price):null;
 const latest=rows.map(date).sort().at(-1);
 const history=selected ? rows.filter(r=>r.crop===selected.crop&&r.district===selected.district&&r.mandi===selected.mandi&&r.variety===selected.variety&&r.grade===selected.grade).sort((a,b)=>date(a).localeCompare(date(b))) : [];
 const days=[...new Set(history.map(date))];
 const series=days.map(d=>{const group=history.filter(r=>date(r)===d);return {d,p:group.reduce((s,r)=>s+Number(r.modal_price),0)/group.length};}).slice(-10);
 const max=Math.max(1,...series.map(r=>r.p));
 return <div className="market-page">
 <div className="market-heading"><div><span className="section-tag">AGRICULTURAL MARKET</span><h2>Understand the market before you sell.</h2><p>Government-reported wholesale mandi observations.</p></div><div className="market-location"><MapPin size={17}/> Madhya Pradesh</div></div>
 <div className="market-notice"><Info size={18}/><span>Source: AGMARKNET / data.gov.in. Stored observations, not live quotes or harvest price forecasts. Prices shown per quintal. Latest loaded observation: {latest||'Unavailable'}.</span></div>
 <div className="market-actions"><button className="market-button" disabled={busy} onClick={()=>load(true)}><RefreshCw size={16}/>{busy?'Loading…':'Refresh government data'}</button><span role="status">{notice}</span></div>
 {error&&<div className="market-notice" role="alert">{error} Previously loaded data, if available, is retained.</div>}
 <div className="market-stats">{[[MapPin,'Markets loaded',new Set(rows.map(r=>`${r.district}|${r.mandi}`)).size,'Distinct district and mandi pairs'],[BarChart3,'Crops with prices',options(rows,'crop').length,'In loaded records'],[IndianRupee,'Price observations',rows.length,'Stored records returned by API']].map(([Icon,label,value,sub])=><div className="market-stat-card" key={label}><div className="market-stat-icon"><Icon/></div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>)}</div>
 <section className="market-section"><div className="market-section-heading"><div><h3>Mandi prices</h3><p>{filtered.length} matching observations</p></div></div>
 <div className="market-filters revenue-inputs">{[['Crop',crop,setCrop,options(rows,'crop')],['District',district,setDistrict,options(rows,'district')],['Mandi',mandi,setMandi,options(rows.filter(r=>!district||r.district===district),'mandi')]].map(([label,value,set,opts])=><label key={label}>{label}<select value={value} onChange={e=>{set(e.target.value);if(label==='District')setMandi('');setPage(1);setPriceId('');}}><option value="">All</option>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}</div>
 <div className="market-table-wrap"><table className="market-table"><thead><tr>{['Crop / variety','District / mandi','Grade','Minimum','Maximum','Modal','Date'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtered.slice((current-1)*20,current*20).map(r=><tr key={r.price_id}><td><strong>{r.crop}</strong><small>{r.variety}</small></td><td>{r.district}<small>{r.mandi}</small></td><td>{r.grade}</td><td>{money(r.min_price)}</td><td>{money(r.max_price)}</td><td><strong>{money(r.modal_price)}</strong></td><td>{date(r)}</td></tr>)}</tbody></table></div>
 {!filtered.length&&<p className="market-empty">{busy?'Loading observations…':'No matching observations.'}</p>}
 <div className="market-actions"><button className="market-button" disabled={current<=1} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current} of {pages}</span><button className="market-button" disabled={current>=pages} onClick={()=>setPage(current+1)}>Next</button></div></section>
 <section className="market-section"><div className="market-section-heading"><div><h3>Revenue calculator</h3><p>Gross revenue scenario using one reported modal price.</p></div><Calculator size={20}/></div><div className="revenue-calculator"><div className="revenue-inputs"><label>Price observation<select value={selected?.price_id||''} onChange={e=>setPriceId(e.target.value)}>{filtered.map(r=><option key={r.price_id} value={r.price_id}>{r.crop} · {r.mandi} · {r.variety} · {date(r)} · {money(r.modal_price)}</option>)}</select></label><label>Quantity (quintals)<input type="number" min="0" step="any" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label></div><div className="revenue-result"><span>Estimated gross revenue</span><strong>{money(revenue)}</strong><small>Based on {money(selected?.modal_price)} per quintal. Excludes cultivation, transport and commissions. Not guaranteed income.</small></div></div></section>
 <section className="market-section"><div className="market-section-heading"><div><h3>Observed price history</h3><p>{selected?`${selected.crop} · ${selected.mandi} · ${selected.variety} · ${selected.grade}`:'Select a price observation'}</p></div></div>{series.length<2?<p className="market-empty">Insufficient observation dates for a historical chart. No synthetic history is displayed.</p>:<div className="price-chart">{series.map(r=><div className="chart-column" key={r.d}><span className="chart-value">{money(r.p)}</span><div className="chart-bar-area"><div className="chart-bar" style={{height:`${r.p/max*100}%`}}/></div><span className="chart-month">{r.d}</span></div>)}</div>}</section>
 </div>;
}
