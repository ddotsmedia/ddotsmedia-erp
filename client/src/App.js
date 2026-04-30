import React, { useState, useEffect, useRef } from 'react';

const API = window.location.port === '3000' ? 'http://localhost:5050' : '';

async function api(method, path, body) {
  const token = localStorage.getItem('erp_token');
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

const css = `
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Segoe UI',sans-serif;background:#0f172a;color:#e2e8f0;font-size:14px;}
.app{display:flex;height:100vh;overflow:hidden;}
.sidebar{width:228px;background:#0d1117;border-right:1px solid #1e293b;display:flex;flex-direction:column;flex-shrink:0;overflow-y:auto;}
.sidebar-logo{padding:18px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #1e293b;}
.dots{display:flex;gap:5px;}.dot{width:11px;height:11px;border-radius:50%;}
.logo-text{font-size:13px;font-weight:700;color:#fff;}.logo-sub{font-size:10px;color:#475569;}
.nav{flex:1;padding:8px 0;}
.nav-section{padding:14px 16px 4px;font-size:10px;color:#475569;text-transform:uppercase;letter-spacing:1px;}
.nav-item{display:flex;align-items:center;gap:10px;padding:8px 16px;cursor:pointer;color:#64748b;font-size:13px;border-left:3px solid transparent;transition:.15s;}
.nav-item:hover{background:#1e293b;color:#cbd5e1;}.nav-item.active{background:rgba(20,184,166,.1);color:#14B8A6;border-left-color:#14B8A6;}
.sidebar-footer{padding:12px 16px;border-top:1px solid #1e293b;}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.topbar{padding:10px 24px;background:#1e293b;border-bottom:1px solid #334155;display:flex;align-items:center;gap:12px;}
.topbar h1{font-size:15px;font-weight:600;color:#fff;flex:1;}
.content{flex:1;overflow-y:auto;padding:20px 24px;}
.card{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:20px;margin-bottom:16px;}
.card h3{font-size:14px;font-weight:600;color:#fff;margin-bottom:16px;}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:14px;margin-bottom:20px;}
.stat{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:14px 16px;}
.stat .label{font-size:11px;color:#64748b;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px;}
.stat .value{font-size:19px;font-weight:700;color:#fff;}
table{width:100%;border-collapse:collapse;}
th,td{padding:9px 12px;text-align:left;border-bottom:1px solid #1e293b;}
th{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#64748b;background:#0d1117;}
tr:hover td{background:rgba(255,255,255,.02);}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:6px;border:none;cursor:pointer;font-size:13px;font-weight:500;transition:.15s;white-space:nowrap;}
.btn:disabled{opacity:.5;cursor:not-allowed;}
.btn-primary{background:#14B8A6;color:#fff;}.btn-primary:hover:not(:disabled){background:#0d9488;}
.btn-ghost{background:transparent;color:#94a3b8;border:1px solid #334155;}.btn-ghost:hover{color:#fff;}
.btn-danger{background:#ef4444;color:#fff;}.btn-sm{padding:4px 10px;font-size:12px;}
.btn-ai{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;}.btn-ai:hover:not(:disabled){opacity:.9;}
.form-group{display:flex;flex-direction:column;gap:4px;}
.form-group label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;}
.form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;}
input,select,textarea{background:#0d1117;border:1px solid #334155;color:#e2e8f0;padding:8px 10px;border-radius:6px;font-size:13px;width:100%;font-family:inherit;}
input:focus,select:focus{outline:none;border-color:#14B8A6;}
textarea{resize:vertical;min-height:72px;}
.badge{display:inline-block;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:600;}
.badge-green{background:rgba(34,197,94,.15);color:#22c55e;}.badge-yellow{background:rgba(245,158,11,.15);color:#f59e0b;}
.badge-red{background:rgba(239,68,68,.15);color:#ef4444;}.badge-blue{background:rgba(59,130,246,.15);color:#60a5fa;}
.badge-purple{background:rgba(139,92,246,.15);color:#a78bfa;}.badge-gray{background:rgba(148,163,184,.15);color:#94a3b8;}
.badge-teal{background:rgba(20,184,166,.15);color:#14B8A6;}
.alert{padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;line-height:1.5;}
.alert-red{background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:#fca5a5;}
.alert-yellow{background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.3);color:#fde68a;}
.alert-green{background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3);color:#86efac;}
.alert-purple{background:rgba(139,92,246,.1);border:1px solid rgba(139,92,246,.3);color:#c4b5fd;}
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;}
.modal{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:24px;width:100%;max-width:680px;max-height:90vh;overflow-y:auto;}
.modal h2{font-size:16px;font-weight:700;margin-bottom:20px;color:#fff;}
.toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
.search-input{background:#0d1117;border:1px solid #334155;color:#e2e8f0;padding:8px 12px;border-radius:6px;font-size:13px;width:220px;}
.search-input:focus{outline:none;border-color:#14B8A6;}
.tabs{display:flex;gap:2px;background:#0d1117;border-radius:8px;padding:3px;margin-bottom:20px;flex-wrap:wrap;}
.tab{padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px;color:#64748b;transition:.15s;}
.tab.active{background:#1e293b;color:#fff;font-weight:500;}
.ai-box{background:rgba(99,102,241,.08);border:1px solid rgba(99,102,241,.2);border-radius:10px;padding:16px;margin-top:16px;}
.ai-label{font-size:11px;color:#a78bfa;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;}
.ai-text{font-size:13px;color:#c4b5fd;line-height:1.7;white-space:pre-wrap;}
.spinner{display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.2);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.table-wrap{overflow-x:auto;}
.tag-expiring{color:#ef4444;font-weight:600;}.tag-warning{color:#f59e0b;font-weight:600;}
.stat-mini{display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid #1e293b;}
.stat-mini:last-child{border-bottom:none;}
.empty{text-align:center;padding:40px;color:#475569;font-size:13px;}
.login-page{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;}
.login-box{width:360px;background:#1e293b;border:1px solid #334155;border-radius:16px;padding:40px;}
.chat-wrap{display:flex;flex-direction:column;height:380px;}
.chat-msgs{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:12px;background:#0d1117;border-radius:8px;margin-bottom:10px;}
.chat-msg{padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.6;max-width:88%;}
.chat-msg.user{background:#1e3a5f;color:#bfdbfe;align-self:flex-end;}
.chat-msg.ai{background:#1e293b;color:#c4b5fd;align-self:flex-start;border:1px solid rgba(139,92,246,.2);}
.msg-label{font-size:10px;color:#7c3aed;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px;}
code{background:#0d1117;padding:2px 6px;border-radius:4px;font-size:12px;color:#14B8A6;}
`;

function aed(n) { return `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`; }

function StatusBadge({status}) {
  const m={paid:'green',draft:'gray',sent:'blue',partial:'yellow',overdue:'red',cancelled:'gray',pending:'yellow',cleared:'green',bounced:'red',approved:'green',filed:'green',received:'teal'};
  return <span className={`badge badge-${m[status]||'gray'}`}>{status}</span>;
}

function Spinner(){return <span className="spinner"/>;}

function AIBox({text,loading}){
  if(!text&&!loading) return null;
  return <div className="ai-box"><div className="ai-label">✦ AI Insight {loading&&<Spinner/>}</div>{text&&<div className="ai-text">{text}</div>}</div>;
}

function useAI(endpoint){
  const [result,setResult]=useState('');
  const [loading,setLoading]=useState(false);
  async function run(body){
    setLoading(true);setResult('');
    try{const d=await api('POST',`/ai/${endpoint}`,body);setResult(d.result);}
    catch(e){setResult('AI unavailable — add ANTHROPIC_API_KEY to .env file');}
    setLoading(false);
  }
  return {result,loading,run};
}

function Login({onLogin}){
  const [mode,setMode]=useState('company'); // company | superadmin
  const [companies,setCompanies]=useState([]);
  const [companySlug,setCompanySlug]=useState('');
  const [email,setEmail]=useState('');
  const [pass,setPass]=useState('');
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(false);

  useEffect(()=>{
    fetch(`${API}/api/auth/companies`).then(r=>r.json()).then(data=>{
      setCompanies(Array.isArray(data)?data:[]);
      if(data.length===1) setCompanySlug(data[0].slug);
    }).catch(()=>{});
  },[]);

  async function submit(e){
    e.preventDefault();setErr('');setLoading(true);
    try{
      if(mode==='company'){
        if(!companySlug){setErr('Please select a company');setLoading(false);return;}
        const d=await api('POST','/auth/login',{email,password:pass,companySlug});
        localStorage.setItem('erp_token',d.token);
        localStorage.setItem('erp_company',JSON.stringify(d.company));
        onLogin({...d.user,company:d.company,type:'company'});
      } else {
        const res=await fetch(`${API}/api/companies/superadmin/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})});
        const d=await res.json();
        if(!res.ok) throw new Error(d.error||'Login failed');
        localStorage.setItem('erp_token',d.token);
        onLogin({...d.admin,type:'superadmin'});
      }
    } catch(e){setErr(e.message);}
    setLoading(false);
  }

  return(
    <div className="login-page">
      <div className="login-box">
        <div style={{textAlign:'center',marginBottom:28}}>
          <div className="dots" style={{justifyContent:'center',marginBottom:12}}>
            {['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c,width:14,height:14}}/>)}
          </div>
          <div style={{fontSize:18,fontWeight:700,color:'#fff'}}>DdotsMedia ERP</div>
          <div style={{fontSize:12,color:'#475569',marginTop:4}}>UAE Business Management System</div>
        </div>
        <div className="tabs" style={{marginBottom:20}}>
          <div className={`tab${mode==='company'?' active':''}`} onClick={()=>{setMode('company');setErr('');}}>Company Login</div>
          <div className={`tab${mode==='superadmin'?' active':''}`} onClick={()=>{setMode('superadmin');setErr('');}}>Super Admin</div>
        </div>
        {err&&<div className="alert alert-red">{err}</div>}
        <form onSubmit={submit}>
          {mode==='company'&&(
            <div className="form-group" style={{marginBottom:12}}>
              <label>Company</label>
              {companies.length>0?(
                <select value={companySlug} onChange={e=>setCompanySlug(e.target.value)} required>
                  <option value="">Select company...</option>
                  {companies.map(c=><option key={c.slug} value={c.slug}>{c.name}{c.city?` — ${c.city}`:''}</option>)}
                </select>
              ):(
                <input value={companySlug} onChange={e=>setCompanySlug(e.target.value)} placeholder="Enter company ID" required/>
              )}
            </div>
          )}
          <div className="form-group" style={{marginBottom:12}}><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required/></div>
          <div className="form-group" style={{marginBottom:20}}><label>Password</label><input value={pass} onChange={e=>setPass(e.target.value)} type="password" required/></div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
        </form>
        {mode==='superadmin'&&<div style={{marginTop:12,fontSize:12,color:'#475569',textAlign:'center'}}>Super Admin manages all companies</div>}
      </div>
    </div>
  );
}

// ── Super Admin Panel ─────────────────────────────────────────────────────────
function SuperAdminPanel({user,onLogout}){
  const [companies,setCompanies]=useState([]);
  const [licenses,setLicenses]=useState([]);
  const [licStats,setLicStats]=useState({});
  const [tab,setTab]=useState('companies');
  const [modal,setModal]=useState(false);
  const [issueModal,setIssueModal]=useState(null); // companyId
  const [renewModal,setRenewModal]=useState(null); // license obj
  const [form,setForm]=useState({plan:'standard'});
  const [issueForm,setIssueForm]=useState({plan:'pro',months:12});
  const [selectedStats,setSelectedStats]=useState(null);
  const [loading,setLoading]=useState(false);

  const saToken=localStorage.getItem('erp_token');

  const PLANS={
    trial:  {label:'Trial',     color:'badge-gray',   maxUsers:2,  price:'Free',    desc:'2 users, 50 customers, basic modules'},
    standard:{label:'Standard', color:'badge-blue',   maxUsers:5,  price:'AED 299/mo', desc:'5 users, 500 customers, no AI'},
    pro:    {label:'Pro',       color:'badge-purple', maxUsers:20, price:'AED 699/mo', desc:'20 users, unlimited, AI enabled'},
    enterprise:{label:'Enterprise',color:'badge-teal',maxUsers:999,price:'Custom',  desc:'Unlimited everything'},
  };

  async function saApi(method,path,body){
    const res=await fetch(`${API}/api${path}`,{method,headers:{'Content-Type':'application/json','Authorization':`Bearer ${saToken}`},body:body?JSON.stringify(body):undefined});
    const d=await res.json();
    if(!res.ok) throw new Error(d.error||'Error');
    return d;
  }

  const loadCompanies=()=>saApi('GET','/companies').then(setCompanies).catch(e=>alert(e.message));
  const loadLicenses=()=>saApi('GET','/licensing').then(setLicenses).catch(()=>{});
  const loadLicStats=()=>saApi('GET','/licensing/stats').then(setLicStats).catch(()=>{});

  useEffect(()=>{loadCompanies();loadLicenses();loadLicStats();},[]);

  async function createCompany(){
    if(!form.name||!form.adminEmail||!form.adminPassword){alert('Name, Admin Email, Password required');return;}
    setLoading(true);
    try{
      const co=await saApi('POST','/companies',form);
      // Auto-issue license
      const expiry=form.trialDays?new Date(Date.now()+parseInt(form.trialDays)*86400000).toISOString().split('T')[0]:null;
      await saApi('POST','/licensing/issue',{companyId:co.id,plan:form.plan||'standard',expiresAt:expiry,notes:`Auto-issued on company creation`});
      setModal(false);setForm({plan:'standard'});loadCompanies();loadLicenses();loadLicStats();
      alert(`Company created!\nLogin: ${form.adminEmail}\nPassword: ${form.adminPassword}\nCompany ID: ${co.slug}`);
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  async function issueLicense(){
    if(!issueModal)return;
    setLoading(true);
    try{
      const months=parseInt(issueForm.months||12);
      const expiry=new Date(Date.now()+months*30*86400000).toISOString().split('T')[0];
      const result=await saApi('POST','/licensing/issue',{companyId:issueModal,plan:issueForm.plan,expiresAt:expiry,notes:issueForm.notes});
      alert(`License issued!\nKey: ${result.licenseKey}\nPlan: ${result.plan}`);
      setIssueModal(null);setIssueForm({plan:'pro',months:12});
      loadLicenses();loadLicStats();loadCompanies();
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  async function renewLicense(){
    if(!renewModal)return;
    setLoading(true);
    try{
      const months=parseInt(issueForm.months||12);
      const expiry=new Date(Date.now()+months*30*86400000).toISOString().split('T')[0];
      await saApi('POST',`/licensing/${renewModal.id}/renew`,{plan:issueForm.plan||renewModal.plan,expiresAt:expiry});
      alert('License renewed!');setRenewModal(null);
      loadLicenses();loadLicStats();loadCompanies();
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  async function revokeLicense(id){
    if(!window.confirm('Revoke this license? The company will lose access.'))return;
    try{await saApi('PATCH',`/licensing/${id}/revoke`);loadLicenses();loadLicStats();}catch(e){alert(e.message);}
  }

  async function toggleCompany(id){
    try{await saApi('PATCH',`/companies/${id}/toggle`);loadCompanies();}catch(e){alert(e.message);}
  }

  async function viewStats(id){
    try{const s=await saApi('GET',`/companies/${id}/stats`);setSelectedStats(s);setTab('stats');}catch(e){alert(e.message);}
  }

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const today=new Date();
  function daysLeft(d){if(!d)return null;return Math.ceil((new Date(d)-today)/86400000);}
  function expiryColor(d){const n=daysLeft(d);return n===null?'#64748b':n<=7?'#ef4444':n<=30?'#f59e0b':'#22c55e';}

  const companyLicenseMap={};
  licenses.forEach(l=>{if(!companyLicenseMap[l.companyId]||l.issuedAt>companyLicenseMap[l.companyId].issuedAt)companyLicenseMap[l.companyId]=l;});

  return(
    <>
      <style>{css}</style>
      <div className="app">
        <div className="sidebar">
          <div className="sidebar-logo">
            <div className="dots">{['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c}}/>)}</div>
            <div><div className="logo-text">SUPER ADMIN</div><div className="logo-sub">DdotsMedia ERP</div></div>
          </div>
          <nav className="nav">
            <div className="nav-section">Management</div>
            <div className={`nav-item${tab==='dashboard'?' active':''}`} onClick={()=>setTab('dashboard')}>📊 Dashboard</div>
            <div className={`nav-item${tab==='companies'?' active':''}`} onClick={()=>setTab('companies')}>🏢 Companies</div>
            <div className={`nav-item${tab==='licenses'?' active':''}`} onClick={()=>setTab('licenses')}>🔑 Licenses</div>
            <div className={`nav-item${tab==='plans'?' active':''}`} onClick={()=>setTab('plans')}>📋 Plans</div>
          </nav>
          <div className="sidebar-footer">
            <div style={{fontWeight:600,color:'#fff',fontSize:13,marginBottom:2}}>{user.name}</div>
            <div style={{fontSize:11,color:'#64748b',marginBottom:8}}>Super Admin</div>
            <button className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center'}} onClick={onLogout}>Sign Out</button>
          </div>
        </div>

        <div className="main">
          <div className="topbar">
            <h1>{{dashboard:'Dashboard',companies:'Company Management',licenses:'License Management',plans:'Subscription Plans',stats:'Company Details'}[tab]||'Admin'}</h1>
            {tab==='companies'&&<button className="btn btn-primary btn-sm" onClick={()=>setModal(true)}>+ New Company</button>}
            {tab==='licenses'&&<button className="btn btn-primary btn-sm" onClick={()=>{setIssueModal('__select__');setIssueForm({plan:'pro',months:12});}}>+ Issue License</button>}
          </div>

          <div className="content">

            {/* ── DASHBOARD ──────────────────────────────────── */}
            {tab==='dashboard'&&<>
              <div className="stat-grid">
                {[
                  {l:'Total Companies',v:companies.length,c:'#14B8A6'},
                  {l:'Active Licenses',v:licStats.active||0,c:'#22c55e'},
                  {l:'Expiring (30d)',v:licStats.expiringSoon||0,c:'#f59e0b'},
                  {l:'Revoked',v:licStats.revoked||0,c:'#ef4444'},
                ].map((s,i)=><div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c,fontSize:20}}>{s.v}</div></div>)}
              </div>
              {(licStats.expiringSoon||0)>0&&<div className="alert alert-yellow">⚠ {licStats.expiringSoon} license(s) expiring within 30 days — renew soon.</div>}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                <div className="card">
                  <h3>Licenses by Plan</h3>
                  {(licStats.byPlan||[]).map(p=>(
                    <div className="stat-mini" key={p.plan}>
                      <span><span className={`badge badge-${PLANS[p.plan]?.color?.replace('badge-','')||'gray'}`}>{p.plan}</span></span>
                      <span style={{fontWeight:700}}>{p.n} companies</span>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3>Recent Licenses</h3>
                  {licenses.slice(0,5).map(l=>(
                    <div className="stat-mini" key={l.id}>
                      <span style={{fontSize:12}}>{l.companyName||'—'}</span>
                      <span style={{display:'flex',gap:6,alignItems:'center'}}>
                        <span className={`badge ${PLANS[l.plan]?.color||'badge-gray'}`}>{l.plan}</span>
                        <span style={{fontSize:11,color:expiryColor(l.expiresAt)}}>{l.expiresAt?`${daysLeft(l.expiresAt)}d`:'∞'}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>}

            {/* ── COMPANIES ──────────────────────────────────── */}
            {tab==='companies'&&<>
              <div className="card" style={{padding:0}}><div className="table-wrap"><table>
                <thead><tr><th>Company</th><th>Slug</th><th>City</th><th>Plan</th><th>License Key</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>{companies.map(c=>{
                  const lic=companyLicenseMap[c.id];
                  const dl=lic?daysLeft(lic.expiresAt):null;
                  return <tr key={c.id}>
                    <td style={{fontWeight:600}}>{c.name}</td>
                    <td style={{fontFamily:'monospace',fontSize:11,color:'#14B8A6'}}>{c.slug}</td>
                    <td>{c.city}</td>
                    <td><span className={`badge ${PLANS[c.plan]?.color||'badge-gray'}`}>{c.plan}</span></td>
                    <td style={{fontFamily:'monospace',fontSize:11,color:'#64748b'}}>{lic?lic.licenseKey:'No license'}</td>
                    <td style={{color:lic?expiryColor(lic.expiresAt):'#ef4444',fontSize:12,fontWeight:600}}>
                      {lic?(lic.expiresAt?`${dl}d left`:'No expiry'):'—'}
                    </td>
                    <td><span className={`badge badge-${(c.active===1||c.active===true)?'green':'red'}`}>{(c.active===1||c.active===true)?'Active':'Inactive'}</span></td>
                    <td style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                      <button className="btn btn-sm btn-ghost" onClick={()=>viewStats(c.id)}>Stats</button>
                      <button className="btn btn-sm btn-primary" onClick={()=>{setIssueModal(c.id);setIssueForm({plan:c.plan||'pro',months:12});}}>License</button>
                      <button className="btn btn-sm btn-ghost" onClick={()=>toggleCompany(c.id)}>{(c.active===1||c.active===true)?'Disable':'Enable'}</button>
                    </td>
                  </tr>;
                })}</tbody>
              </table></div></div>
            </>}

            {/* ── LICENSES ──────────────────────────────────── */}
            {tab==='licenses'&&<>
              <div className="card" style={{padding:0}}><div className="table-wrap"><table>
                <thead><tr><th>Company</th><th>License Key</th><th>Plan</th><th>Users</th><th>Customers</th><th>AI</th><th>Issued</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>{licenses.map(l=>{
                  const dl=daysLeft(l.expiresAt);
                  return <tr key={l.id}>
                    <td style={{fontWeight:500}}>{l.companyName||'—'}</td>
                    <td style={{fontFamily:'monospace',fontSize:11,color:'#14B8A6'}}>{l.licenseKey}</td>
                    <td><span className={`badge ${PLANS[l.plan]?.color||'badge-gray'}`}>{l.plan}</span></td>
                    <td style={{textAlign:'center'}}>{l.maxUsers===999?'∞':l.maxUsers}</td>
                    <td style={{textAlign:'center'}}>{l.maxCustomers>=99999?'∞':l.maxCustomers}</td>
                    <td style={{textAlign:'center'}}>{(l.aiEnabled===1||l.aiEnabled===true)?<span className="badge badge-purple">Yes</span>:<span className="badge badge-gray">No</span>}</td>
                    <td style={{fontSize:11,color:'#64748b'}}>{l.issuedAt?new Date(l.issuedAt).toLocaleDateString('en-AE'):'—'}</td>
                    <td style={{color:expiryColor(l.expiresAt),fontSize:12,fontWeight:600}}>
                      {l.expiresAt?`${new Date(l.expiresAt).toLocaleDateString('en-AE')} (${dl}d)`:'No expiry'}
                    </td>
                    <td><span className={`badge badge-${l.status==='active'?'green':l.status==='revoked'?'red':'gray'}`}>{l.status}</span></td>
                    <td style={{display:'flex',gap:4}}>
                      {l.status==='active'&&<>
                        <button className="btn btn-sm btn-ghost" onClick={()=>{setRenewModal(l);setIssueForm({plan:l.plan,months:12});}}>Renew</button>
                        <button className="btn btn-sm btn-danger" onClick={()=>revokeLicense(l.id)}>Revoke</button>
                      </>}
                    </td>
                  </tr>;
                })}</tbody>
              </table></div></div>
            </>}

            {/* ── PLANS ──────────────────────────────────── */}
            {tab==='plans'&&<>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:16}}>
                {Object.entries(PLANS).map(([key,p])=>(
                  <div key={key} className="card" style={{borderColor:key==='pro'?'#8b5cf6':'#334155'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
                      <span className={`badge ${p.color}`}>{p.label}</span>
                      <span style={{fontWeight:700,color:'#fff',fontSize:15}}>{p.price}</span>
                    </div>
                    <div style={{fontSize:13,color:'#94a3b8',marginBottom:16}}>{p.desc}</div>
                    {[['Max Users',p.maxUsers===999?'Unlimited':p.maxUsers],['Max Customers',p.maxUsers===999?'Unlimited':({2:50,5:500,20:5000}[p.maxUsers]||'—')],['AI Features',p.maxUsers>=20?'✓ Enabled':'✗ Not included']].map(([l,v])=>(
                      <div className="stat-mini" key={l}><span style={{fontSize:12,color:'#64748b'}}>{l}</span><span style={{fontSize:12,color:'#e2e8f0'}}>{v}</span></div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="card" style={{marginTop:8}}>
                <h3>Plan Comparison</h3>
                <div className="table-wrap"><table>
                  <thead><tr><th>Feature</th><th>Trial</th><th>Standard</th><th>Pro</th><th>Enterprise</th></tr></thead>
                  <tbody>
                    {[
                      ['Users','2','5','20','Unlimited'],
                      ['Customers','50','500','5,000','Unlimited'],
                      ['Invoices','100','1,000','Unlimited','Unlimited'],
                      ['AI Features','✗','✗','✓','✓'],
                      ['HR Module','✗','✗','✓','✓'],
                      ['Salary/WPS','✗','✗','✓','✓'],
                      ['VAT Returns','✗','✓','✓','✓'],
                      ['PDC Cheques','✗','✓','✓','✓'],
                    ].map(([feat,...vals])=>(
                      <tr key={feat}>
                        <td style={{fontWeight:500}}>{feat}</td>
                        {vals.map((v,i)=><td key={i} style={{color:v==='✓'?'#22c55e':v==='✗'?'#ef4444':'#e2e8f0',textAlign:'center'}}>{v}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              </div>
            </>}

            {/* ── COMPANY STATS ──────────────────────────────── */}
            {tab==='stats'&&selectedStats&&<>
              <div className="toolbar"><button className="btn btn-ghost btn-sm" onClick={()=>setTab('companies')}>← Back</button><strong style={{color:'#fff'}}>{selectedStats.company.name}</strong></div>
              <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
                <div className="stat"><div className="label">Customers</div><div className="value">{selectedStats.customers}</div></div>
                <div className="stat"><div className="label">Invoices</div><div className="value">{selectedStats.invoices}</div></div>
                <div className="stat"><div className="label">Revenue</div><div className="value" style={{color:'#14B8A6',fontSize:15}}>{aed(selectedStats.revenue)}</div></div>
                <div className="stat"><div className="label">Employees</div><div className="value">{selectedStats.employees}</div></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                <div className="card"><h3>Company Info</h3>
                  {[['Slug',selectedStats.company.slug],['Email',selectedStats.company.email],['Phone',selectedStats.company.phone],['City',selectedStats.company.city],['TRN',selectedStats.company.trn],['Plan',selectedStats.company.plan],['Created',selectedStats.company.createdAt?new Date(selectedStats.company.createdAt).toLocaleDateString('en-AE'):'—']].filter(([,v])=>v).map(([l,v])=>(
                    <div className="stat-mini" key={l}><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontSize:12,fontFamily:l==='Slug'?'monospace':'inherit',color:l==='Slug'?'#14B8A6':'inherit'}}>{v}</span></div>
                  ))}
                </div>
                <div className="card"><h3>License</h3>
                  {(()=>{const lic=companyLicenseMap[selectedStats.company.id];
                    if(!lic) return <div className="alert alert-yellow">No license issued yet.<button className="btn btn-primary btn-sm" style={{marginLeft:8}} onClick={()=>{setIssueModal(selectedStats.company.id);setIssueForm({plan:'pro',months:12});}}>Issue Now</button></div>;
                    const dl=daysLeft(lic.expiresAt);
                    return <>
                      <div className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>Key</span><span style={{fontFamily:'monospace',fontSize:11,color:'#14B8A6'}}>{lic.licenseKey}</span></div>
                      <div className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>Plan</span><span className={`badge ${PLANS[lic.plan]?.color||'badge-gray'}`}>{lic.plan}</span></div>
                      <div className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>Expires</span><span style={{color:expiryColor(lic.expiresAt),fontWeight:600}}>{lic.expiresAt?`${new Date(lic.expiresAt).toLocaleDateString('en-AE')} (${dl}d)`:'No expiry'}</span></div>
                      <div className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>AI</span><span>{(lic.aiEnabled===1)?'Enabled':'Disabled'}</span></div>
                      <div style={{marginTop:12,display:'flex',gap:8}}>
                        <button className="btn btn-primary btn-sm" onClick={()=>{setRenewModal(lic);setIssueForm({plan:lic.plan,months:12});}}>Renew</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>revokeLicense(lic.id)}>Revoke</button>
                      </div>
                    </>;
                  })()}
                </div>
              </div>
            </>}

          </div>
        </div>
      </div>

      {/* ── Create Company Modal ─────────────────────────── */}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:560}}>
          <h2>Add New Company</h2>
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Company Name *</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Al Rashid Trading LLC"/></div>
            {[['email','Company Email'],['phone','Phone'],['city','City']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group"><label>Plan</label>
              <select value={form.plan||'standard'} onChange={e=>setForm({...form,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label} — {p.price}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Trial Days (blank = no expiry)</label><input type="number" value={form.trialDays||''} onChange={e=>setForm({...form,trialDays:e.target.value})} placeholder="e.g. 30"/></div>
          </div>
          <div style={{borderTop:'1px solid #334155',margin:'16px 0',paddingTop:16}}>
            <div style={{fontSize:12,color:'#14B8A6',fontWeight:600,marginBottom:12}}>Admin Account</div>
            <div className="form-grid">
              <div className="form-group"><label>Admin Name</label><input value={form.adminName||''} onChange={e=>setForm({...form,adminName:e.target.value})} placeholder="Admin"/></div>
              <div className="form-group"><label>Admin Email *</label><input type="email" value={form.adminEmail||''} onChange={e=>setForm({...form,adminEmail:e.target.value})}/></div>
              <div className="form-group"><label>Admin Password *</label><input type="password" value={form.adminPassword||''} onChange={e=>setForm({...form,adminPassword:e.target.value})}/></div>
            </div>
          </div>
          <div className="alert alert-purple" style={{fontSize:12}}>✦ A license will be automatically issued for the selected plan.</div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={createCompany} disabled={loading}>{loading?'Creating...':'Create Company + Issue License'}</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}

      {/* ── Issue License Modal ─────────────────────────── */}
      {issueModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setIssueModal(null)}>
        <div className="modal" style={{maxWidth:480}}>
          <h2>Issue License</h2>
          <div className="form-grid">
            {issueModal==='__select__'&&<div className="form-group" style={{gridColumn:'1/-1'}}><label>Company</label>
              <select onChange={e=>setIssueModal(e.target.value)}>
                <option value="__select__">Select company...</option>
                {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>}
            <div className="form-group"><label>Plan</label>
              <select value={issueForm.plan} onChange={e=>setIssueForm({...issueForm,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Duration (months)</label>
              <select value={issueForm.months} onChange={e=>setIssueForm({...issueForm,months:e.target.value})}>
                {[1,3,6,12,24,36].map(m=><option key={m} value={m}>{m} month{m>1?'s':''}</option>)}
                <option value="0">No expiry</option>
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes (optional)</label><input value={issueForm.notes||''} onChange={e=>setIssueForm({...issueForm,notes:e.target.value})} placeholder="e.g. Annual subscription 2026"/></div>
          </div>
          {issueForm.plan&&<div className="alert alert-purple" style={{marginTop:12,fontSize:12}}>
            <strong>{PLANS[issueForm.plan]?.label}</strong>: {PLANS[issueForm.plan]?.desc}
          </div>}
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={issueLicense} disabled={loading||issueModal==='__select__'}>{loading?'Issuing...':'Issue License'}</button>
            <button className="btn btn-ghost" onClick={()=>setIssueModal(null)}>Cancel</button>
          </div>
        </div>
      </div>}

      {/* ── Renew License Modal ─────────────────────────── */}
      {renewModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setRenewModal(null)}>
        <div className="modal" style={{maxWidth:420}}>
          <h2>Renew License</h2>
          <div style={{fontSize:13,color:'#64748b',marginBottom:16}}>Key: <code style={{color:'#14B8A6'}}>{renewModal.licenseKey}</code></div>
          <div className="form-grid">
            <div className="form-group"><label>Upgrade Plan</label>
              <select value={issueForm.plan||renewModal.plan} onChange={e=>setIssueForm({...issueForm,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Extend by</label>
              <select value={issueForm.months} onChange={e=>setIssueForm({...issueForm,months:e.target.value})}>
                {[1,3,6,12,24,36].map(m=><option key={m} value={m}>{m} month{m>1?'s':''}</option>)}
                <option value="0">No expiry</option>
              </select>
            </div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={renewLicense} disabled={loading}>{loading?'Renewing...':'Renew License'}</button>
            <button className="btn btn-ghost" onClick={()=>setRenewModal(null)}>Cancel</button>
          </div>
        </div>
      </div>}
    </>
  );
}


// ── License Status Bar (shown inside company ERP) ────────────────────────────
function LicenseBar({companySlug}){
  const [lic,setLic]=useState(null);
  useEffect(()=>{
    api('GET','/auth/license-status').then(setLic).catch(()=>{});
  },[]);
  if(!lic) return null;
  const today=new Date();
  const dl=lic.expiryDate?Math.ceil((new Date(lic.expiryDate)-today)/86400000):null;
  if(dl===null||dl>30) return null; // Only show when expiring soon
  const color=dl<=7?'alert-red':dl<=14?'alert-yellow':'alert-yellow';
  return(
    <div className={`alert ${color}`} style={{margin:'0 24px 0',borderRadius:6,padding:'8px 14px',fontSize:12,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <span>⚠ License expires in <strong>{dl} days</strong> ({new Date(lic.expiryDate).toLocaleDateString('en-AE')}) — Plan: <strong>{lic.plan}</strong></span>
      <span style={{color:'#64748b'}}>Contact your administrator to renew</span>
    </div>
  );
}

function AIChat(){
  const [msgs,setMsgs]=useState([{role:'ai',text:'Hello! I am your DdotsMedia ERP Assistant. Ask me anything about invoicing, VAT, HR, PDC cheques, or UAE business regulations.'}]);
  const [input,setInput]=useState('');
  const [loading,setLoading]=useState(false);
  const bottomRef=useRef(null);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'});},[msgs]);
  const suggestions=['How to file UAE VAT 201?','End of service gratuity calculation','WPS payroll requirements UAE','Overdue invoice legal steps UAE'];
  async function send(text){
    const msg=text||input;if(!msg.trim())return;
    setMsgs(m=>[...m,{role:'user',text:msg}]);setInput('');setLoading(true);
    try{const d=await api('POST','/ai/chat',{message:msg});setMsgs(m=>[...m,{role:'ai',text:d.result}]);}
    catch(e){setMsgs(m=>[...m,{role:'ai',text:'AI unavailable — add ANTHROPIC_API_KEY to .env file'}]);}
    setLoading(false);
  }
  return(
    <div>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:12}}>
        {suggestions.map(s=><button key={s} className="btn btn-ghost btn-sm" onClick={()=>send(s)}>{s}</button>)}
      </div>
      <div className="chat-wrap">
        <div className="chat-msgs">
          {msgs.map((m,i)=><div key={i} className={`chat-msg ${m.role}`}>{m.role==='ai'&&<div className="msg-label">✦ ERP Assistant</div>}{m.text}</div>)}
          {loading&&<div className="chat-msg ai"><div className="msg-label">✦ ERP Assistant</div><Spinner/> Thinking...</div>}
          <div ref={bottomRef}/>
        </div>
        <div style={{display:'flex',gap:8}}>
          <input className="search-input" style={{flex:1,width:'auto'}} placeholder="Ask anything..." value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()}/>
          <button className="btn btn-ai" onClick={()=>send()} disabled={loading}>Send</button>
        </div>
      </div>
    </div>
  );
}

function Dashboard(){
  const [data,setData]=useState(null);
  const {result:ai,loading:aiL,run:runAI}=useAI('dashboard-insights');
  const [tab,setTab]=useState('overview');
  useEffect(()=>{api('GET','/dashboard/summary').then(setData).catch(console.error);},[]);
  if(!data)return <div className="empty">Loading...</div>;
  return(
    <div>
      <div className="tabs">
        {[['overview','Overview'],['ai-chat','✦ AI Assistant']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      {tab==='overview'&&<>
        <div className="stat-grid">
          {[{l:'Total Revenue',v:aed(data.totalRevenue),c:'#14B8A6'},{l:'Outstanding',v:aed(data.outstanding),c:'#ef4444'},{l:'Customers',v:data.customers,c:'#F59E0B'},{l:'Employees',v:data.employees,c:'#22C55E'},{l:'Monthly Expenses',v:aed(data.monthlyExpenses),c:'#F97316'},{l:'Pending PDC',v:data.pendingPDC,c:'#8b5cf6'},{l:'Products',v:data.products,c:'#60a5fa'},{l:'Suppliers',v:data.suppliers,c:'#94a3b8'}].map((s,i)=>(
            <div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c,fontSize:17}}>{s.v}</div></div>
          ))}
        </div>
        {data.expiringDocs>0&&<div className="alert alert-red">⚠ {data.expiringDocs} employee document(s) expiring within 30 days — check HR → Documents</div>}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div className="card">
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
              <h3 style={{margin:0}}>Recent Invoices</h3>
              <button className="btn btn-ai btn-sm" onClick={()=>runAI({})} disabled={aiL}>✦ AI Insights {aiL&&<Spinner/>}</button>
            </div>
            <table><thead><tr><th>Invoice</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>{(data.recentInvoices||[]).map(inv=>(
              <tr key={inv.id}><td style={{color:'#14B8A6'}}>{inv.number}</td><td>{inv.customer?.name}</td><td>{aed(inv.total)}</td><td><StatusBadge status={inv.status}/></td></tr>
            ))}</tbody></table>
            <AIBox text={ai} loading={aiL}/>
          </div>
          <div className="card">
            <h3>Quick Stats</h3>
            {[{l:'Collection Rate',v:`${data.totalRevenue>0?((data.totalRevenue-data.outstanding)/data.totalRevenue*100).toFixed(1):0}%`,c:'#22c55e'},{l:'Expiring Documents',v:data.expiringDocs,c:'#ef4444'},{l:'Pending Cheques',v:data.pendingPDC,c:'#f59e0b'}].map((s,i)=>(
              <div className="stat-mini" key={i}><span style={{color:'#64748b',fontSize:13}}>{s.l}</span><span style={{color:s.c,fontWeight:700}}>{s.v}</span></div>
            ))}
          </div>
        </div>
      </>}
      {tab==='ai-chat'&&<div className="card"><AIChat/></div>}
    </div>
  );
}

function Customers(){
  const [rows,setRows]=useState([]);
  const [search,setSearch]=useState('');
  const [modal,setModal]=useState(false);
  const [selected,setSelected]=useState(null);
  const [form,setForm]=useState({type:'company'});
  const [tab,setTab]=useState('list');
  const {result:ai,loading:aiL,run:runAI}=useAI('customer-insights');
  const {result:emailAi,loading:emailL,run:runEmail}=useAI('draft-email');
  const load=()=>api('GET',`/customers?search=${search}`).then(setRows);
  useEffect(()=>{load();},[search]);
  async function save(){try{await api('POST','/customers',form);setModal(false);setForm({type:'company'});load();}catch(e){alert(e.message);}}
  return(
    <div>
      <div className="tabs">
        {[['list','Customers'],['detail',selected?selected.name:'Detail'],['statement','Statement']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      {tab==='list'&&<>
        <div className="toolbar">
          <input className="search-input" placeholder="Search name, code, phone..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="btn btn-primary" onClick={()=>{setForm({type:'company'});setModal(true);}}>+ Add Customer</button>
        </div>
        <div className="card" style={{padding:0}}><div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>City</th><th>TRN</th><th>Type</th><th>Balance</th><th></th></tr></thead>
          <tbody>{rows.map(r=>(
            <tr key={r.id}>
              <td style={{color:'#14B8A6'}}>{r.code}</td>
              <td style={{fontWeight:500,cursor:'pointer'}} onClick={()=>{setSelected(r);setTab('detail');}}>{r.name}</td>
              <td>{r.phone}</td><td>{r.city}</td><td style={{fontSize:11}}>{r.trn}</td>
              <td><span className="badge badge-blue">{r.type}</span></td>
              <td style={{color:r.balance>0?'#22c55e':'#94a3b8'}}>{aed(r.balance)}</td>
              <td><button className="btn btn-ai btn-sm" onClick={()=>{setSelected(r);runAI({customerId:r.id});setTab('detail');}}>✦</button></td>
            </tr>
          ))}</tbody>
        </table></div></div>
      </>}
      {tab==='detail'&&selected&&<>
        <div className="toolbar">
          <button className="btn btn-ghost btn-sm" onClick={()=>setTab('list')}>← Back</button>
          <strong style={{color:'#fff'}}>{selected.name}</strong>
          <button className="btn btn-ai btn-sm" onClick={()=>runAI({customerId:selected.id})} disabled={aiL}>✦ Insights {aiL&&<Spinner/>}</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>runEmail({type:'payment_reminder',context:`Customer: ${selected.name}, City: ${selected.city||'UAE'}`})} disabled={emailL}>✉ Draft Email {emailL&&<Spinner/>}</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setTab('statement')}>Statement →</button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div className="card">
            <h3>Details</h3>
            {[['Code',selected.code],['Phone',selected.phone],['Email',selected.email],['City',selected.city],['TRN',selected.trn],['Credit Limit',aed(selected.creditLimit)],['Type',selected.type]].filter(([,v])=>v).map(([l,v])=>(
              <div className="stat-mini" key={l}><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontSize:13}}>{v}</span></div>
            ))}
          </div>
          <div className="card">
            <AIBox text={ai} loading={aiL}/>
            {emailAi&&<div className="ai-box" style={{marginTop:12}}><div className="ai-label">✉ Email Draft</div><div className="ai-text">{emailAi}</div></div>}
          </div>
        </div>
      </>}
      {tab==='statement'&&selected&&<CustomerStatement customer={selected} onBack={()=>setTab('detail')}/>}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal"><h2>Add Customer</h2>
          <div className="form-grid">
            {[['name','Name',true],['phone','Phone'],['email','Email'],['mobile','Mobile'],['address','Address'],['city','City'],['trn','TRN (UAE)'],['creditLimit','Credit Limit']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
            <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="individual">Individual</option><option value="company">Company</option></select></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function CustomerStatement({customer,onBack}){
  const [data,setData]=useState(null);
  useEffect(()=>{api('GET',`/customers/${customer.id}/statement`).then(setData);},[customer.id]);
  if(!data)return <div className="empty">Loading...</div>;
  const balance=data.invoices.reduce((s,i)=>s+i.total,0)-data.payments.reduce((s,p)=>s+p.amount,0);
  return(
    <div>
      <div className="toolbar"><button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button><strong style={{color:'#fff'}}>Statement — {customer.name}</strong></div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Invoiced</div><div className="value" style={{color:'#14B8A6',fontSize:16}}>{aed(data.invoices.reduce((s,i)=>s+i.total,0))}</div></div>
        <div className="stat"><div className="label">Paid</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(data.payments.reduce((s,p)=>s+p.amount,0))}</div></div>
        <div className="stat"><div className="label">Balance</div><div className="value" style={{color:balance>0?'#ef4444':'#22c55e',fontSize:16}}>{aed(balance)}</div></div>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
        <tbody>{data.invoices.map(i=><tr key={i.id}><td style={{color:'#14B8A6'}}>{i.number}</td><td>{new Date(i.date).toLocaleDateString('en-AE')}</td><td>{aed(i.total)}</td><td style={{color:'#22c55e'}}>{aed(i.paid)}</td><td style={{color:'#ef4444'}}>{aed(i.total-i.paid)}</td><td><StatusBadge status={i.status}/></td></tr>)}
        </tbody>
      </table></div></div>
    </div>
  );
}

function Invoices(){
  const [rows,setRows]=useState([]);
  const [stats,setStats]=useState({});
  const [modal,setModal]=useState(false);
  const [payModal,setPayModal]=useState(null);
  const [customers,setCustomers]=useState([]);
  const [products,setProducts]=useState([]);
  const [form,setForm]=useState({customerId:'',dueDate:'',items:[{description:'',qty:1,unitPrice:0,vatRate:5}]});
  const [payForm,setPayForm]=useState({amount:'',method:'bank',reference:''});
  const [filterStatus,setFilterStatus]=useState('');
  const {result:ai,loading:aiL,run:runAI}=useAI('invoice-summary');
  const load=()=>{api('GET',`/invoices${filterStatus?`?status=${filterStatus}`:''}`).then(setRows);api('GET','/invoices/stats').then(setStats);};
  useEffect(()=>{load();api('GET','/customers').then(setCustomers);api('GET','/products').then(setProducts);},[filterStatus]);
  function addItem(){setForm({...form,items:[...form.items,{description:'',qty:1,unitPrice:0,vatRate:5}]});}
  function removeItem(i){const items=[...form.items];items.splice(i,1);setForm({...form,items});}
  function updateItem(i,k,v){const items=[...form.items];items[i]={...items[i],[k]:k==='description'?v:parseFloat(v)||0};setForm({...form,items});}
  function pickProduct(i,pid){const p=products.find(x=>x.id===pid);if(!p)return;const items=[...form.items];items[i]={...items[i],description:p.name,unitPrice:p.sellPrice,vatRate:p.vatRate,productId:pid};setForm({...form,items});}
  const subtotal=form.items.reduce((s,it)=>s+it.qty*it.unitPrice,0);
  const vat=form.items.reduce((s,it)=>s+it.qty*it.unitPrice*(it.vatRate/100),0);
  async function save(){try{await api('POST','/invoices',form);setModal(false);load();}catch(e){alert(e.message);}}
  async function recordPayment(){try{await api('POST',`/invoices/${payModal.id}/payment`,{...payForm,amount:parseFloat(payForm.amount)});setPayModal(null);load();}catch(e){alert(e.message);}}
  return(
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Total Revenue</div><div className="value" style={{color:'#14B8A6',fontSize:16}}>{aed(stats.totalRevenue)}</div></div>
        <div className="stat"><div className="label">Outstanding</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(stats.outstanding)}</div></div>
        <div className="stat"><div className="label">Overdue</div><div className="value" style={{color:'#f59e0b',fontSize:16}}>{stats.overdueCount||0}</div></div>
        <div className="stat"><div className="label">Paid Invoices</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{stats.paidCount||0}</div></div>
      </div>
      <div className="toolbar">
        <select style={{width:150}} value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['draft','sent','partial','paid','overdue','cancelled'].map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Invoice</button>
        <button className="btn btn-ghost btn-sm" onClick={()=>api('POST','/invoices/check-overdue',{}).then(()=>load())}>Check Overdue</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Number</th><th>Customer</th><th>Date</th><th>Due</th><th>Total</th><th>Paid</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6'}}>{r.number}</td><td>{r.customer?.name}</td>
            <td>{new Date(r.date).toLocaleDateString('en-AE')}</td>
            <td style={{color:r.dueDate&&new Date(r.dueDate)<new Date()&&r.status!=='paid'?'#ef4444':'inherit'}}>{r.dueDate?new Date(r.dueDate).toLocaleDateString('en-AE'):'—'}</td>
            <td style={{fontWeight:600}}>{aed(r.total)}</td><td style={{color:'#22c55e'}}>{aed(r.paid)}</td>
            <td><StatusBadge status={r.status}/></td>
            <td style={{display:'flex',gap:4}}>
              {r.status!=='paid'&&r.status!=='cancelled'&&<button className="btn btn-sm btn-ghost" onClick={()=>{setPayModal(r);setPayForm({amount:(r.total-r.paid).toFixed(2),method:'bank',reference:''});}}>Pay</button>}
              <button className="btn btn-sm btn-ai" onClick={()=>runAI({invoiceId:r.id})} disabled={aiL}>✦</button>
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {ai&&<div className="card"><AIBox text={ai} loading={aiL}/></div>}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:820}}>
          <h2>New Invoice</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Customer</label><select value={form.customerId} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div className="form-group"><label>Due Date</label><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
          </div>
          <div className="table-wrap"><table style={{marginBottom:8}}>
            <thead><tr><th>Product</th><th>Description</th><th>Qty</th><th>Unit Price</th><th>VAT%</th><th>Total</th><th></th></tr></thead>
            <tbody>{form.items.map((it,i)=>(
              <tr key={i}>
                <td><select style={{width:130}} onChange={e=>pickProduct(i,e.target.value)}><option value="">Pick...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></td>
                <td><input value={it.description} onChange={e=>updateItem(i,'description',e.target.value)}/></td>
                <td><input type="number" value={it.qty} onChange={e=>updateItem(i,'qty',e.target.value)} style={{width:60}}/></td>
                <td><input type="number" value={it.unitPrice} onChange={e=>updateItem(i,'unitPrice',e.target.value)} style={{width:90}}/></td>
                <td><input type="number" value={it.vatRate} onChange={e=>updateItem(i,'vatRate',e.target.value)} style={{width:50}}/></td>
                <td style={{color:'#14B8A6',whiteSpace:'nowrap'}}>{aed(it.qty*it.unitPrice*(1+it.vatRate/100))}</td>
                <td><button className="btn btn-danger btn-sm" onClick={()=>removeItem(i)}>×</button></td>
              </tr>
            ))}</tbody>
          </table></div>
          <button className="btn btn-ghost btn-sm" onClick={addItem} style={{marginBottom:14}}>+ Add Line</button>
          <div style={{textAlign:'right',marginBottom:18,fontSize:13,color:'#94a3b8'}}>
            <div>Subtotal: {aed(subtotal)}</div><div>VAT: {aed(vat)}</div>
            <div style={{fontSize:16,fontWeight:700,color:'#fff',marginTop:4}}>Total: {aed(subtotal+vat)}</div>
          </div>
          <div style={{display:'flex',gap:8}}><button className="btn btn-primary" onClick={save}>Create Invoice</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
      {payModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setPayModal(null)}>
        <div className="modal" style={{maxWidth:420}}>
          <h2>Record Payment — {payModal.number}</h2>
          <div style={{marginBottom:16,color:'#64748b',fontSize:13}}>Outstanding: <strong style={{color:'#ef4444'}}>{aed(payModal.total-payModal.paid)}</strong></div>
          <div className="form-grid">
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={payForm.amount} onChange={e=>setPayForm({...payForm,amount:e.target.value})}/></div>
            <div className="form-group"><label>Method</label><select value={payForm.method} onChange={e=>setPayForm({...payForm,method:e.target.value})}>{['cash','bank','cheque','card'].map(m=><option key={m} value={m}>{m}</option>)}</select></div>
            <div className="form-group"><label>Reference</label><input value={payForm.reference} onChange={e=>setPayForm({...payForm,reference:e.target.value})}/></div>
            <div className="form-group"><label>Date</label><input type="date" value={payForm.date||''} onChange={e=>setPayForm({...payForm,date:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={recordPayment}>Record Payment</button><button className="btn btn-ghost" onClick={()=>setPayModal(null)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function Products(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({vatRate:5,unit:'pcs'});
  const {result:ai,loading:aiL,run:runAI}=useAI('pricing-advice');
  const load=()=>api('GET','/products').then(setRows);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/products',form);setModal(false);setForm({vatRate:5,unit:'pcs'});load();}catch(e){alert(e.message);}}
  const lowStock=rows.filter(r=>r.stock<=r.minStock);
  return(
    <div>
      {lowStock.length>0&&<div className="alert alert-yellow">⚠ Low stock: {lowStock.map(p=>p.name).join(', ')}</div>}
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Products</div><div className="value">{rows.length}</div></div>
        <div className="stat"><div className="label">Low Stock</div><div className="value" style={{color:'#ef4444'}}>{lowStock.length}</div></div>
        <div className="stat"><div className="label">Stock Cost Value</div><div className="value" style={{color:'#14B8A6',fontSize:15}}>{aed(rows.reduce((s,r)=>s+r.stock*r.costPrice,0))}</div></div>
        <div className="stat"><div className="label">Stock Sell Value</div><div className="value" style={{color:'#22c55e',fontSize:15}}>{aed(rows.reduce((s,r)=>s+r.stock*r.sellPrice,0))}</div></div>
      </div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({vatRate:5,unit:'pcs'});setModal(true);}}>+ Add Product</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Cost</th><th>Price</th><th>Margin</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map(r=>{
          const margin=r.sellPrice>0?((r.sellPrice-r.costPrice)/r.sellPrice*100).toFixed(1):0;
          return <tr key={r.id}>
            <td style={{color:'#14B8A6'}}>{r.code}</td><td style={{fontWeight:500}}>{r.name}</td><td>{r.category}</td>
            <td>{aed(r.costPrice)}</td><td>{aed(r.sellPrice)}</td>
            <td style={{color:margin>30?'#22c55e':margin>15?'#f59e0b':'#ef4444'}}>{margin}%</td>
            <td style={{color:r.stock<=r.minStock?'#ef4444':'#22c55e',fontWeight:600}}>{r.stock} {r.unit}</td>
            <td>{r.stock<=r.minStock?<span className="badge badge-red">Low</span>:<span className="badge badge-green">OK</span>}</td>
            <td><button className="btn btn-ai btn-sm" onClick={()=>runAI({productId:r.id})} disabled={aiL}>✦</button></td>
          </tr>;
        })}</tbody>
      </table></div></div>
      {ai&&<div className="card"><AIBox text={ai} loading={aiL}/></div>}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal"><h2>Add Product</h2>
          <div className="form-grid">
            {[['name','Name',true],['description','Description'],['category','Category']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
            <div className="form-group"><label>Unit</label><select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{['pcs','kg','ltr','box','ream','set','pair','mtr'].map(u=><option key={u} value={u}>{u}</option>)}</select></div>
            {[['costPrice','Cost Price (AED)'],['sellPrice','Sell Price (AED)'],['vatRate','VAT %'],['stock','Opening Stock'],['minStock','Min Stock Level']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input type="number" value={form[k]||''} onChange={e=>setForm({...form,[k]:parseFloat(e.target.value)||0})}/></div>
            ))}
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function Employees(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({});
  const [selected,setSelected]=useState(null);
  const [tab,setTab]=useState('list');
  const {result:ai,loading:aiL,run:runAI}=useAI('salary-review');
  const {result:emailAi,loading:emailL,run:runEmail}=useAI('draft-email');
  const load=()=>api('GET','/employees').then(setRows);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/employees',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  const today=new Date();
  function docColor(d){const n=d?Math.ceil((new Date(d)-today)/86400000):null;return n!==null&&n<=30?'tag-expiring':n!==null&&n<=60?'tag-warning':'';}
  return(
    <div>
      <div className="tabs">
        {[['list','Employees'],['detail',selected?selected.name.split(' ')[0]:'Detail'],['documents','Document Alerts']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      {tab==='list'&&<>
        <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Add Employee</button></div>
        <div className="card" style={{padding:0}}><div className="table-wrap"><table>
          <thead><tr><th>Emp #</th><th>Name</th><th>Designation</th><th>Net Salary</th><th>Visa Expiry</th><th>Emirates ID</th><th>Passport</th><th></th></tr></thead>
          <tbody>{rows.map(r=>(
            <tr key={r.id}>
              <td style={{color:'#14B8A6',cursor:'pointer'}} onClick={()=>{setSelected(r);setTab('detail');}}>{r.empNo}</td>
              <td style={{fontWeight:500,cursor:'pointer'}} onClick={()=>{setSelected(r);setTab('detail');}}>{r.name}</td>
              <td>{r.designation}</td>
              <td>{aed((r.basicSalary||0)+(r.housing||0)+(r.transport||0))}</td>
              <td className={docColor(r.visaExpiry)}>{r.visaExpiry?new Date(r.visaExpiry).toLocaleDateString('en-AE'):'—'}</td>
              <td className={docColor(r.emiratesExpiry)}>{r.emiratesExpiry?new Date(r.emiratesExpiry).toLocaleDateString('en-AE'):'—'}</td>
              <td className={docColor(r.passportExpiry)}>{r.passportExpiry?new Date(r.passportExpiry).toLocaleDateString('en-AE'):'—'}</td>
              <td><button className="btn btn-ai btn-sm" onClick={()=>{setSelected(r);runAI({employeeId:r.id});setTab('detail');}} disabled={aiL}>✦</button></td>
            </tr>
          ))}</tbody>
        </table></div></div>
      </>}
      {tab==='detail'&&selected&&<>
        <div className="toolbar">
          <button className="btn btn-ghost btn-sm" onClick={()=>setTab('list')}>← Back</button>
          <strong style={{color:'#fff'}}>{selected.name}</strong>
          <button className="btn btn-ai btn-sm" onClick={()=>runAI({employeeId:selected.id})} disabled={aiL}>✦ AI Review {aiL&&<Spinner/>}</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>runEmail({type:'salary_letter',context:`Name: ${selected.name}, Designation: ${selected.designation}, Basic: AED ${selected.basicSalary}`})} disabled={emailL}>✉ Salary Letter {emailL&&<Spinner/>}</button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div className="card"><h3>Details</h3>
            {[['Emp No',selected.empNo],['Nationality',selected.nationality],['Department',selected.department],['Joining Date',selected.joiningDate?new Date(selected.joiningDate).toLocaleDateString('en-AE'):'—'],['Basic',aed(selected.basicSalary)],['Housing',aed(selected.housing)],['Transport',aed(selected.transport)],['Total Package',aed((selected.basicSalary||0)+(selected.housing||0)+(selected.transport||0))]].map(([l,v])=>(
              <div className="stat-mini" key={l}><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontSize:13}}>{v}</span></div>
            ))}
          </div>
          <div className="card">
            <AIBox text={ai} loading={aiL}/>
            {emailAi&&<div className="ai-box" style={{marginTop:12}}><div className="ai-label">✉ Salary Letter</div><div className="ai-text">{emailAi}</div></div>}
          </div>
        </div>
      </>}
      {tab==='documents'&&<ExpiringDocs/>}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal"><h2>Add Employee</h2>
          <div className="form-grid">
            {[['name','Full Name',true],['designation','Designation'],['department','Department'],['nationality','Nationality'],['phone','Phone'],['email','Email']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
            {[['basicSalary','Basic Salary'],['housing','Housing'],['transport','Transport'],['otherAllowance','Other Allowance']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l} (AED)</label><input type="number" value={form[k]||''} onChange={e=>setForm({...form,[k]:parseFloat(e.target.value)||0})}/></div>
            ))}
            {[['passportNo','Passport No'],['emiratesId','Emirates ID'],['visaNo','Visa No'],['labourCard','Labour Card']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            {[['passportExpiry','Passport Expiry'],['emiratesExpiry','Emirates ID Expiry'],['visaExpiry','Visa Expiry'],['labourExpiry','Labour Card Expiry'],['joiningDate','Joining Date']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input type="date" value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function ExpiringDocs(){
  const [docs,setDocs]=useState([]);
  const [days,setDays]=useState(30);
  useEffect(()=>{api('GET',`/hr-docs/expiring?days=${days}`).then(setDocs).catch(()=>setDocs([]));},[days]);
  return(
    <div>
      <div className="toolbar">
        <select style={{width:180}} value={days} onChange={e=>setDays(e.target.value)}>
          <option value={30}>Expiring in 30 days</option><option value={60}>60 days</option><option value={90}>90 days</option>
        </select>
        <span style={{color:'#64748b',fontSize:12}}>{docs.length} item(s)</span>
      </div>
      {docs.length===0?<div className="alert alert-green">✓ No documents expiring within {days} days</div>:(
        <div className="card" style={{padding:0}}><div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Emp #</th><th>Document</th><th>Doc No</th><th>Expiry</th><th>Days Left</th></tr></thead>
          <tbody>{docs.map((d,i)=>{
            const dl=Math.ceil((new Date(d.expiry)-new Date())/86400000);
            return <tr key={i}><td style={{fontWeight:500}}>{d.employeeName}</td><td style={{color:'#14B8A6'}}>{d.empNo}</td><td><span className="badge badge-yellow">{d.docType}</span></td><td style={{fontSize:12}}>{d.docNo||'—'}</td><td className="tag-expiring">{new Date(d.expiry).toLocaleDateString('en-AE')}</td><td><span className={`badge ${dl<=7?'badge-red':dl<=30?'badge-yellow':'badge-blue'}`}>{dl}d</span></td></tr>;
          })}</tbody>
        </table></div></div>
      )}
    </div>
  );
}

function Salary(){
  const now=new Date();
  const [month,setMonth]=useState(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`);
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(false);
  const {result:ai,loading:aiL,run:runAI}=useAI('draft-email');
  const load=()=>api('GET',`/salary/${month}`).then(setRows).catch(()=>setRows([]));
  useEffect(()=>{load();},[month]);
  async function generate(){setLoading(true);try{await api('POST','/salary/generate',{month});load();}catch(e){alert(e.message);}setLoading(false);}
  async function approve(id){try{await api('PATCH',`/salary/${id}/approve`);load();}catch(e){alert(e.message);}}
  const total=rows.reduce((s,r)=>s+r.netSalary,0);
  return(
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20,flexWrap:'wrap'}}>
        <div className="form-group"><label>Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
        <button className="btn btn-primary" onClick={generate} disabled={loading}>{loading?'Generating...':'Generate Salaries'}</button>
        {rows.length>0&&<button className="btn btn-ai btn-sm" onClick={()=>runAI({type:'salary_letter',context:`WPS ${month}, ${rows.length} employees, total AED ${total.toFixed(2)}`})} disabled={aiL}>✦ WPS Letter {aiL&&<Spinner/>}</button>}
        <div style={{marginLeft:'auto',textAlign:'right'}}><div style={{fontSize:11,color:'#64748b'}}>WPS Total</div><div style={{color:'#22c55e',fontWeight:700,fontSize:18}}>{aed(total)}</div></div>
      </div>
      {ai&&<div className="card"><AIBox text={ai}/></div>}
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Emp #</th><th>Name</th><th>Basic</th><th>Housing</th><th>Transport</th><th>OT</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}><td style={{color:'#14B8A6'}}>{r.employee?.empNo}</td><td>{r.employee?.name}</td><td>{aed(r.basicSalary)}</td><td>{aed(r.housing)}</td><td>{aed(r.transport)}</td><td style={{color:'#22c55e'}}>{aed(r.otAmount)}</td><td style={{color:'#ef4444'}}>{aed(r.deductions)}</td><td style={{fontWeight:700,color:'#22c55e'}}>{aed(r.netSalary)}</td><td><StatusBadge status={r.status}/></td><td>{r.status==='pending'&&<button className="btn btn-sm btn-ghost" onClick={()=>approve(r.id)}>Approve</button>}</td></tr>
        ))}
        {rows.length===0&&<tr><td colSpan={10} className="empty">No data. Click Generate Salaries.</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  );
}

function Expenses(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({payMethod:'cash',vatAmount:0});
  const {result:ai,loading:aiL,run:runAI}=useAI('expense-analysis');
  const load=()=>api('GET','/expenses').then(setRows);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/expenses',form);setModal(false);setForm({payMethod:'cash',vatAmount:0});load();}catch(e){alert(e.message);}}
  const total=rows.reduce((s,r)=>s+r.amount,0);
  return(
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Expense</button>
        <button className="btn btn-ai" onClick={()=>runAI({})} disabled={aiL}>✦ AI Analysis {aiL&&<Spinner/>}</button>
        <span style={{marginLeft:'auto',color:'#ef4444',fontWeight:600}}>{aed(total)}</span>
      </div>
      {ai&&<div className="card"><AIBox text={ai}/></div>}
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>VAT</th><th>Method</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}><td>{new Date(r.date).toLocaleDateString('en-AE')}</td><td><span className="badge badge-blue">{r.category}</span></td><td>{r.description}</td><td style={{fontWeight:600}}>{aed(r.amount)}</td><td>{aed(r.vatAmount)}</td><td>{r.payMethod}</td></tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Add Expense</h2>
          <div className="form-grid">
            {[['description','Description'],['category','Category']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={form.amount||''} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>VAT Amount</label><input type="number" value={form.vatAmount||0} onChange={e=>setForm({...form,vatAmount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>Date</label><input type="date" value={form.date||''} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="form-group"><label>Method</label><select value={form.payMethod} onChange={e=>setForm({...form,payMethod:e.target.value})}>{['cash','bank','card','cheque'].map(m=><option key={m} value={m}>{m}</option>)}</select></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function VAT(){
  const [returns,setReturns]=useState([]);
  const [calc,setCalc]=useState(null);
  const [from,setFrom]=useState('');
  const [to,setTo]=useState('');
  const {result:ai,loading:aiL,run:runAI}=useAI('vat-advice');
  const load=()=>api('GET','/vat').then(setReturns);
  useEffect(()=>{load();},[]);
  async function calculate(){try{const r=await api('POST','/vat/calculate',{from,to});setCalc(r);}catch(e){alert(e.message);}}
  return(
    <div>
      <div className="card"><h3>Calculate VAT 201</h3>
        <div style={{display:'flex',gap:12,alignItems:'flex-end',flexWrap:'wrap'}}>
          <div className="form-group"><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
          <div className="form-group"><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
          <button className="btn btn-primary" onClick={calculate}>Calculate</button>
          {calc&&<button className="btn btn-ai" onClick={()=>runAI(calc)} disabled={aiL}>✦ Filing Advice {aiL&&<Spinner/>}</button>}
        </div>
        {calc&&<div style={{marginTop:20,background:'#0d1117',borderRadius:8,padding:16}}>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,textAlign:'center'}}>
            {[['Output VAT',calc.salesVAT,'#22c55e'],['Input VAT',calc.purchaseVAT,'#f59e0b'],['Net Payable',calc.netVAT,calc.netVAT>0?'#ef4444':'#22c55e']].map(([l,v,c])=>(
              <div key={l}><div style={{fontSize:11,color:'#64748b',marginBottom:4}}>{l}</div><div style={{fontSize:22,fontWeight:700,color:c}}>{aed(v||0)}</div></div>
            ))}
          </div>
        </div>}
        <AIBox text={ai} loading={aiL}/>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Period</th><th>From</th><th>To</th><th>Output VAT</th><th>Input VAT</th><th>Net VAT</th><th>Status</th></tr></thead>
        <tbody>{returns.map(r=><tr key={r.id}><td style={{fontWeight:600}}>{r.period}</td><td>{new Date(r.fromDate).toLocaleDateString('en-AE')}</td><td>{new Date(r.toDate).toLocaleDateString('en-AE')}</td><td>{aed(r.salesVAT)}</td><td>{aed(r.purchaseVAT)}</td><td style={{fontWeight:700}}>{aed(r.netVAT)}</td><td><StatusBadge status={r.status}/></td></tr>)}
        </tbody>
      </table></div></div>
    </div>
  );
}

function PDC(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({type:'receivable',status:'pending'});
  const load=()=>api('GET','/pdc').then(setRows);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/pdc',form);setModal(false);setForm({type:'receivable',status:'pending'});load();}catch(e){alert(e.message);}}
  async function upd(id,s){await api('PATCH',`/pdc/${id}/status`,{status:s});load();}
  const today=new Date();
  return(
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Receivable PDC</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(rows.filter(r=>r.type==='receivable'&&r.status==='pending').reduce((s,r)=>s+r.amount,0))}</div></div>
        <div className="stat"><div className="label">Payable PDC</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(rows.filter(r=>r.type==='payable'&&r.status==='pending').reduce((s,r)=>s+r.amount,0))}</div></div>
        <div className="stat"><div className="label">Pending Count</div><div className="value">{rows.filter(r=>r.status==='pending').length}</div></div>
      </div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Cheque</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Type</th><th>Party</th><th>Cheque No</th><th>Bank</th><th>Amount</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>{
          const overdue=r.status==='pending'&&new Date(r.chequeDate)<today;
          return <tr key={r.id}><td><span className={`badge badge-${r.type==='receivable'?'green':'blue'}`}>{r.type}</span></td><td>{r.party}</td><td style={{fontFamily:'monospace',fontSize:12}}>{r.chequeNo}</td><td>{r.bank}</td><td style={{fontWeight:600}}>{aed(r.amount)}</td><td className={overdue?'tag-expiring':''}>{new Date(r.chequeDate).toLocaleDateString('en-AE')}</td><td><StatusBadge status={overdue&&r.status==='pending'?'overdue':r.status}/></td><td style={{display:'flex',gap:4}}>{r.status==='pending'&&<><button className="btn btn-sm btn-ghost" onClick={()=>upd(r.id,'cleared')}>Clear</button><button className="btn btn-sm btn-danger" onClick={()=>upd(r.id,'bounced')}>Bounce</button></>}</td></tr>;
        })}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Add PDC Cheque</h2>
          <div className="form-grid">
            <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="receivable">Receivable</option><option value="payable">Payable</option></select></div>
            {[['party','Party Name'],['chequeNo','Cheque No'],['bank','Bank']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={form.amount||''} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)})}/></div>
            <div className="form-group"><label>Cheque Date</label><input type="date" value={form.chequeDate||''} onChange={e=>setForm({...form,chequeDate:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function PettyCash(){
  const [data,setData]=useState({rows:[],balance:0});
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({type:'payment'});
  const load=()=>api('GET','/petty-cash').then(setData);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/petty-cash',form);setModal(false);setForm({type:'payment'});load();}catch(e){alert(e.message);}}
  return(
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Balance</div><div className="value" style={{color:data.balance>=0?'#22c55e':'#ef4444',fontSize:18}}>{aed(data.balance)}</div></div>
        <div className="stat"><div className="label">Total In</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(data.rows.filter(r=>r.type==='receipt').reduce((s,r)=>s+r.amount,0))}</div></div>
        <div className="stat"><div className="label">Total Out</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(data.rows.filter(r=>r.type==='payment').reduce((s,r)=>s+r.amount,0))}</div></div>
      </div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({type:'payment'});setModal(true);}}>+ Add Entry</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
        <tbody>{data.rows.map(r=>(
          <tr key={r.id}><td>{new Date(r.date).toLocaleDateString('en-AE')}</td><td><span className={`badge badge-${r.type==='receipt'?'green':'red'}`}>{r.type}</span></td><td>{r.description}</td><td>{r.category}</td><td style={{fontWeight:600,color:r.type==='receipt'?'#22c55e':'#ef4444'}}>{r.type==='receipt'?'+':'-'} {aed(r.amount)}</td></tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Add Petty Cash</h2>
          <div className="form-grid">
            <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="receipt">Receipt (In)</option><option value="payment">Payment (Out)</option></select></div>
            {[['description','Description'],['category','Category']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={form.amount||''} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>Date</label><input type="date" value={form.date||''} onChange={e=>setForm({...form,date:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function Suppliers(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({});
  const load=()=>api('GET','/suppliers').then(setRows);
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/suppliers',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  return(
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Add Supplier</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>City</th><th>TRN</th><th>Balance</th></tr></thead>
        <tbody>{rows.map(r=><tr key={r.id}><td style={{color:'#14B8A6'}}>{r.code}</td><td style={{fontWeight:500}}>{r.name}</td><td>{r.phone}</td><td>{r.city}</td><td style={{fontSize:11}}>{r.trn}</td><td style={{color:'#ef4444'}}>{aed(r.balance)}</td></tr>)}
        </tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Add Supplier</h2>
          <div className="form-grid">
            {[['name','Name',true],['phone','Phone'],['email','Email'],['address','Address'],['city','City'],['trn','TRN']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
          </div>
          <div style={{display:'flex',gap:8,marginTop:20}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
        </div>
      </div>}
    </div>
  );
}

function Settings(){
  return(
    <div>
      <div className="card"><h3>AI Setup</h3>
        <div className="alert alert-purple" style={{marginBottom:16}}>✦ AI features require an Anthropic API key. Add it to the <code>.env</code> file in your ERP folder, then restart the server.</div>
        <div style={{background:'#0d1117',padding:14,borderRadius:8,fontFamily:'monospace',fontSize:13,color:'#22c55e',marginBottom:16}}>ANTHROPIC_API_KEY=sk-ant-api03-...</div>
        <div style={{fontSize:13,color:'#64748b'}}>Get your API key at <strong style={{color:'#14B8A6'}}>console.anthropic.com</strong> → API Keys</div>
      </div>
      <div className="card"><h3>System Info</h3>
        {[['Version','DdotsMedia ERP v2.0'],['Market','UAE'],['Currency','AED'],['VAT Rate','5% (FTA)'],['Database','SQLite (local)']].map(([l,v])=>(
          <div className="stat-mini" key={l}><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontSize:13}}>{v}</span></div>
        ))}
      </div>
    </div>
  );
}


// ── Accounts Module ───────────────────────────────────────────────────────────
function Accounts() {
  const [tab, setTab] = useState('overview');
  const tabs = [
    ['overview','Overview'], ['pl','P&L Report'], ['balance','Balance Sheet'],
    ['cashflow','Cash Flow'], ['aging','Aging Report'], ['journal','Journal'],
    ['bank','Bank Recon'], ['budget','Budget'], ['chart','Chart of Accounts'],
  ];
  const COMPS = { overview: AccOverview, pl: ProfitLoss, balance: BalanceSheet,
    cashflow: CashFlow, aging: AgingReport, journal: Journal,
    bank: BankRecon, budget: Budget, chart: ChartOfAccounts };
  const Comp = COMPS[tab] || AccOverview;
  return (
    <div>
      <div className="tabs" style={{flexWrap:'wrap'}}>
        {tabs.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      <Comp/>
    </div>
  );
}

function AccOverview() {
  const [pl, setPl] = useState(null);
  const [cf, setCf] = useState(null);
  const {result:ai,loading:aiL,run:runAI} = useAI('expense-analysis');
  useEffect(()=>{
    api('GET','/accounts/profit-loss').then(setPl).catch(()=>{});
    api('GET','/accounts/cash-flow').then(setCf).catch(()=>{});
  },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  return (
    <div>
      <div className="stat-grid">
        {[
          {l:'Revenue (YTD)',     v:aed(pl?.revenue),           c:'#14B8A6'},
          {l:'Gross Profit',      v:aed(pl?.grossProfit),       c:'#22c55e'},
          {l:'Net Profit',        v:aed(pl?.netProfit),         c:pl?.netProfit>=0?'#22c55e':'#ef4444'},
          {l:'Net Margin',        v:`${pl?.netMargin||0}%`,     c:'#8b5cf6'},
          {l:'Cash Inflow',       v:aed(cf?.inflow?.total),     c:'#22c55e'},
          {l:'Cash Outflow',      v:aed(cf?.outflow?.total),    c:'#ef4444'},
          {l:'Net Cash Flow',     v:aed(cf?.netCashFlow),       c:cf?.netCashFlow>=0?'#22c55e':'#ef4444'},
          {l:'VAT Collected',     v:aed(pl?.vatCollected),      c:'#F59E0B'},
        ].map((s,i)=>(
          <div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c,fontSize:16}}>{s.v||'—'}</div></div>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
            <h3 style={{margin:0}}>Expenses by Category</h3>
            <button className="btn btn-ai btn-sm" onClick={()=>runAI({})} disabled={aiL}>✦ Analyse {aiL&&<Spinner/>}</button>
          </div>
          {(pl?.expenseByCategory||[]).map(e=>(
            <div className="stat-mini" key={e.category}>
              <span style={{fontSize:13}}>{e.category||'Other'}</span>
              <span style={{color:'#ef4444',fontWeight:600}}>{aed(e.total)}</span>
            </div>
          ))}
          <AIBox text={ai} loading={aiL}/>
        </div>
        <div className="card"><h3>Income Summary</h3>
          {pl&&[
            ['Revenue',          pl.revenue,       '#14B8A6'],
            ['Cost of Goods',    -pl.costOfGoods,  '#ef4444'],
            ['Gross Profit',     pl.grossProfit,   '#22c55e'],
            ['Operating Expenses',-pl.expenses,    '#ef4444'],
            ['Salaries',         -pl.salaries,     '#ef4444'],
            ['Net Profit',       pl.netProfit,     pl.netProfit>=0?'#22c55e':'#ef4444'],
          ].map(([l,v,c])=>(
            <div className="stat-mini" key={l}>
              <span style={{fontSize:13,color:'#94a3b8'}}>{l}</span>
              <span style={{fontWeight:600,color:c}}>{aed(v)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfitLoss() {
  const now = new Date();
  const [from,setFrom] = useState(`${now.getFullYear()}-01-01`);
  const [to,setTo]     = useState(now.toISOString().split('T')[0]);
  const [data,setData] = useState(null);
  const {result:ai,loading:aiL,run:runAI} = useAI('dashboard-insights');
  const load = () => api('GET',`/accounts/profit-loss?from=${from}&to=${to}`).then(setData).catch(()=>{});
  useEffect(()=>{load();},[from,to]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
        <button className="btn btn-ai btn-sm" onClick={()=>runAI({revenue:data.revenue,expenses:data.expenses,netProfit:data.netProfit})} disabled={aiL}>✦ AI Insights {aiL&&<Spinner/>}</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <h3>Profit & Loss — {data.period.from} to {data.period.to}</h3>
          {[
            {l:'Revenue',              v:data.revenue,       c:'#14B8A6', bold:false},
            {l:'Cost of Goods Sold',   v:-data.costOfGoods,  c:'#ef4444', bold:false},
            {l:'Gross Profit',         v:data.grossProfit,   c:'#22c55e', bold:true},
            {l:`  Gross Margin`,       v:`${data.grossMargin}%`,c:'#64748b', bold:false},
            {l:'Operating Expenses',   v:-data.expenses,     c:'#ef4444', bold:false},
            {l:'Salaries & WPS',       v:-data.salaries,     c:'#ef4444', bold:false},
            {l:'Net Profit / Loss',    v:data.netProfit,     c:data.netProfit>=0?'#22c55e':'#ef4444', bold:true},
            {l:`  Net Margin`,         v:`${data.netMargin}%`,c:'#64748b', bold:false},
          ].map(({l,v,c,bold})=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
              <span style={{fontSize:13,color:bold?'#fff':'#94a3b8',fontWeight:bold?600:400}}>{l}</span>
              <span style={{fontWeight:bold?700:500,color:c}}>{typeof v==='string'?v:aed(v)}</span>
            </div>
          ))}
        </div>
        <div className="card"><h3>Expense Breakdown</h3>
          {(data.expenseByCategory||[]).map(e=>{
            const pct = data.expenses>0?((e.total/data.expenses)*100).toFixed(0):0;
            return <div key={e.category} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:3}}>
                <span style={{color:'#e2e8f0'}}>{e.category||'Other'}</span>
                <span style={{color:'#ef4444'}}>{aed(e.total)}</span>
              </div>
              <div style={{height:4,background:'#1e293b',borderRadius:2}}>
                <div style={{width:`${pct}%`,height:'100%',background:'#ef4444',borderRadius:2}}/>
              </div>
            </div>;
          })}
        </div>
      </div>
      <AIBox text={ai} loading={aiL}/>
    </div>
  );
}

function BalanceSheet() {
  const [date,setDate] = useState(new Date().toISOString().split('T')[0]);
  const [data,setData] = useState(null);
  useEffect(()=>{ api('GET',`/accounts/balance-sheet?date=${date}`).then(setData).catch(()=>{}); },[date]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if(!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>As of Date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{width:180}}/></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h3>Assets</h3>
          {[
            ['Accounts Receivable', data.assets.accountsReceivable, '#14B8A6'],
            ['PDC Receivable',      data.assets.pdcReceivable,      '#F59E0B'],
            ['Petty Cash',          data.assets.pettyCash,          '#22c55e'],
            ['Inventory',           data.assets.inventory,          '#8b5cf6'],
          ].map(([l,v,c])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
              <span style={{fontSize:13,color:'#94a3b8'}}>{l}</span>
              <span style={{color:c,fontWeight:500}}>{aed(v)}</span>
            </div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',marginTop:4}}>
            <span style={{fontWeight:700,color:'#fff'}}>Total Assets</span>
            <span style={{fontWeight:700,color:'#14B8A6',fontSize:16}}>{aed(data.assets.total)}</span>
          </div>
        </div>
        <div className="card"><h3>Liabilities & Equity</h3>
          {[
            ['Accounts Payable', data.liabilities.accountsPayable, '#ef4444'],
            ['PDC Payable',      data.liabilities.pdcPayable,      '#f59e0b'],
          ].map(([l,v,c])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
              <span style={{fontSize:13,color:'#94a3b8'}}>{l}</span>
              <span style={{color:c,fontWeight:500}}>{aed(v)}</span>
            </div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #334155'}}>
            <span style={{fontSize:13,color:'#94a3b8'}}>Total Liabilities</span>
            <span style={{color:'#ef4444',fontWeight:600}}>{aed(data.liabilities.total)}</span>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
            <span style={{fontSize:13,color:'#94a3b8'}}>Retained Earnings</span>
            <span style={{color:'#22c55e',fontWeight:500}}>{aed(data.equity.retainedEarnings)}</span>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',marginTop:4}}>
            <span style={{fontWeight:700,color:'#fff'}}>Total Liab. + Equity</span>
            <span style={{fontWeight:700,color:'#14B8A6',fontSize:16}}>{aed(data.liabilities.total+data.equity.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CashFlow() {
  const now = new Date();
  const [from,setFrom] = useState(`${now.getFullYear()}-01-01`);
  const [to,setTo]     = useState(now.toISOString().split('T')[0]);
  const [data,setData] = useState(null);
  useEffect(()=>{ api('GET',`/accounts/cash-flow?from=${from}&to=${to}`).then(setData).catch(()=>{}); },[from,to]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if(!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
      </div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Total Inflow</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(data.inflow.total)}</div></div>
        <div className="stat"><div className="label">Total Outflow</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(data.outflow.total)}</div></div>
        <div className="stat"><div className="label">Net Cash Flow</div><div className="value" style={{color:data.netCashFlow>=0?'#22c55e':'#ef4444',fontSize:16}}>{aed(data.netCashFlow)}</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h3 style={{color:'#22c55e',marginBottom:14}}>Cash Inflows</h3>
          {[['Customer Payments',data.inflow.payments],['Petty Cash Receipts',data.inflow.pettyReceipts]].map(([l,v])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
              <span style={{fontSize:13,color:'#94a3b8'}}>{l}</span>
              <span style={{color:'#22c55e',fontWeight:500}}>{aed(v)}</span>
            </div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',fontWeight:700}}>
            <span style={{color:'#fff'}}>Total</span><span style={{color:'#22c55e'}}>{aed(data.inflow.total)}</span>
          </div>
        </div>
        <div className="card"><h3 style={{color:'#ef4444',marginBottom:14}}>Cash Outflows</h3>
          {[['Expenses',data.outflow.expenses],['Salaries',data.outflow.salaries],['Petty Cash',data.outflow.pettyPayments]].map(([l,v])=>(
            <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e293b'}}>
              <span style={{fontSize:13,color:'#94a3b8'}}>{l}</span>
              <span style={{color:'#ef4444',fontWeight:500}}>{aed(v)}</span>
            </div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',fontWeight:700}}>
            <span style={{color:'#fff'}}>Total</span><span style={{color:'#ef4444'}}>{aed(data.outflow.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgingReport() {
  const [data,setData] = useState(null);
  const {result:ai,loading:aiL,run:runAI} = useAI('draft-email');
  useEffect(()=>{ api('GET','/accounts/aging').then(setData).catch(()=>{}); },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if(!data) return <div className="empty">Loading...</div>;
  const buckets = [
    {key:'current',  label:'Current',    color:'#22c55e'},
    {key:'days30',   label:'1-30 days',  color:'#F59E0B'},
    {key:'days60',   label:'31-60 days', color:'#F97316'},
    {key:'days90',   label:'61-90 days', color:'#ef4444'},
    {key:'over90',   label:'90+ days',   color:'#7f1d1d'},
  ];
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(5,1fr)'}}>
        {buckets.map(b=>(
          <div className="stat" key={b.key}>
            <div className="label">{b.label}</div>
            <div className="value" style={{color:b.color,fontSize:15}}>{aed(data.totals[b.key])}</div>
            <div style={{fontSize:11,color:'#64748b'}}>{data.buckets[b.key]?.length||0} invoices</div>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <span style={{color:'#64748b',fontSize:13}}>Total Outstanding: <strong style={{color:'#ef4444'}}>{aed(data.totals.grand)}</strong></span>
        <button className="btn btn-ai btn-sm" onClick={()=>runAI({type:'payment_reminder',context:`Total outstanding AED ${data.totals.grand.toFixed(2)}, ${data.buckets.over90.length} invoices over 90 days`})} disabled={aiL}>✦ Draft Reminder {aiL&&<Spinner/>}</button>
      </div>
      {buckets.map(b=>(data.buckets[b.key]?.length>0)&&(
        <div key={b.key} className="card" style={{padding:0,marginBottom:12}}>
          <div style={{padding:'10px 16px',borderBottom:'1px solid #334155',display:'flex',alignItems:'center',gap:8}}>
            <span style={{width:10,height:10,borderRadius:'50%',background:b.color,display:'inline-block'}}/>
            <span style={{fontWeight:600,color:'#fff',fontSize:13}}>{b.label}</span>
            <span style={{marginLeft:'auto',color:b.color,fontWeight:700}}>{aed(data.totals[b.key])}</span>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>Invoice</th><th>Customer</th><th>Invoice Date</th><th>Due Date</th><th>Total</th><th>Outstanding</th><th>Days Overdue</th></tr></thead>
            <tbody>{data.buckets[b.key].map(inv=>(
              <tr key={inv.id}>
                <td style={{color:'#14B8A6'}}>{inv.number}</td>
                <td>{inv.customerName}</td>
                <td>{new Date(inv.date).toLocaleDateString('en-AE')}</td>
                <td style={{color:inv.daysOverdue>0?b.color:'#94a3b8'}}>{inv.dueDate?new Date(inv.dueDate).toLocaleDateString('en-AE'):'—'}</td>
                <td>AED {(inv.total||0).toFixed(2)}</td>
                <td style={{color:b.color,fontWeight:600}}>AED {inv.outstanding.toFixed(2)}</td>
                <td>{inv.daysOverdue>0?<span className="badge badge-red">{inv.daysOverdue}d</span>:<span className="badge badge-green">Current</span>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      ))}
      {ai&&<div className="card"><AIBox text={ai}/></div>}
    </div>
  );
}

function Journal() {
  const [entries,setEntries] = useState([]);
  const [modal,setModal] = useState(false);
  const [form,setForm] = useState({date:new Date().toISOString().split('T')[0],lines:[{accountCode:'',accountName:'',description:'',debit:0,credit:0},{accountCode:'',accountName:'',description:'',debit:0,credit:0}]});
  const load=()=>api('GET','/accounts/journal').then(setEntries).catch(()=>{});
  useEffect(()=>{load();},[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  function updateLine(i,k,v){const lines=[...form.lines];lines[i]={...lines[i],[k]:k==='debit'||k==='credit'?parseFloat(v)||0:v};setForm({...form,lines});}
  function addLine(){setForm({...form,lines:[...form.lines,{accountCode:'',accountName:'',description:'',debit:0,credit:0}]});}
  const totalDebit=form.lines.reduce((s,l)=>s+(l.debit||0),0);
  const totalCredit=form.lines.reduce((s,l)=>s+(l.credit||0),0);
  const balanced=Math.abs(totalDebit-totalCredit)<0.01;
  async function save(){
    try{await api('POST','/accounts/journal',form);setModal(false);load();}catch(e){alert(e.message);}
  }
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Journal Entry</button>
        <span style={{color:'#64748b',fontSize:12}}>{entries.length} entries</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Number</th><th>Date</th><th>Description</th><th>Reference</th><th>Debit</th><th>Credit</th><th>Status</th></tr></thead>
        <tbody>{entries.map(e=>(
          <tr key={e.id}>
            <td style={{color:'#14B8A6'}}>{e.number}</td>
            <td>{new Date(e.date).toLocaleDateString('en-AE')}</td>
            <td>{e.description}</td>
            <td style={{fontSize:11,color:'#64748b'}}>{e.reference}</td>
            <td style={{color:'#22c55e'}}>{aed(e.totalDebit)}</td>
            <td style={{color:'#ef4444'}}>{aed(e.totalCredit)}</td>
            <td><StatusBadge status={e.status}/></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:780}}>
          <h2>New Journal Entry</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="form-group"><label>Reference</label><input value={form.reference||''} onChange={e=>setForm({...form,reference:e.target.value})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>Account Code</th><th>Account Name</th><th>Description</th><th>Debit (AED)</th><th>Credit (AED)</th><th></th></tr></thead>
            <tbody>{form.lines.map((l,i)=>(
              <tr key={i}>
                <td><input value={l.accountCode} onChange={e=>updateLine(i,'accountCode',e.target.value)} style={{width:80}}/></td>
                <td><input value={l.accountName} onChange={e=>updateLine(i,'accountName',e.target.value)}/></td>
                <td><input value={l.description} onChange={e=>updateLine(i,'description',e.target.value)}/></td>
                <td><input type="number" value={l.debit||''} onChange={e=>updateLine(i,'debit',e.target.value)} style={{width:90}}/></td>
                <td><input type="number" value={l.credit||''} onChange={e=>updateLine(i,'credit',e.target.value)} style={{width:90}}/></td>
                <td>{form.lines.length>2&&<button className="btn btn-danger btn-sm" onClick={()=>{const lines=[...form.lines];lines.splice(i,1);setForm({...form,lines});}}>×</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
            <button className="btn btn-ghost btn-sm" onClick={addLine}>+ Add Line</button>
            <div style={{fontSize:13,textAlign:'right'}}>
              <span style={{marginRight:16}}>Debit: <strong style={{color:'#22c55e'}}>AED {totalDebit.toFixed(2)}</strong></span>
              <span>Credit: <strong style={{color:'#ef4444'}}>AED {totalCredit.toFixed(2)}</strong></span>
              {!balanced&&<div style={{color:'#ef4444',fontSize:12,marginTop:4}}>⚠ Entry not balanced</div>}
              {balanced&&<div style={{color:'#22c55e',fontSize:12,marginTop:4}}>✓ Balanced</div>}
            </div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save} disabled={!balanced}>Post Entry</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function BankRecon() {
  const [data,setData] = useState({transactions:[],reconciledBalance:0});
  const [modal,setModal] = useState(false);
  const [form,setForm] = useState({type:'debit'});
  const load=()=>api('GET','/accounts/bank-recon').then(setData).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/accounts/bank-recon',form);setModal(false);setForm({type:'debit'});load();}catch(e){alert(e.message);}}
  async function reconcile(id){try{await api('PATCH',`/accounts/bank-recon/${id}/reconcile`);load();}catch(e){alert(e.message);}}
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const unreconciled = (data.transactions||[]).filter(t=>!t.reconciled);
  const unreconciledBalance = unreconciled.reduce((s,t)=>s+(t.type==='credit'?t.amount:-t.amount),0);
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Reconciled Balance</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(data.reconciledBalance)}</div></div>
        <div className="stat"><div className="label">Unreconciled Items</div><div className="value" style={{color:'#f59e0b',fontSize:16}}>{unreconciled.length}</div></div>
        <div className="stat"><div className="label">Unreconciled Amount</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(unreconciledBalance)}</div></div>
      </div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Bank Transaction</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th><th>Reference</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{(data.transactions||[]).map(t=>(
          <tr key={t.id}>
            <td>{new Date(t.date).toLocaleDateString('en-AE')}</td>
            <td>{t.description}</td>
            <td><span className={`badge badge-${t.type==='credit'?'green':'red'}`}>{t.type}</span></td>
            <td style={{color:t.type==='credit'?'#22c55e':'#ef4444',fontWeight:600}}>{aed(t.amount)}</td>
            <td style={{fontSize:11,color:'#64748b'}}>{t.reference||'—'}</td>
            <td>{t.reconciled?<span className="badge badge-green">Reconciled</span>:<span className="badge badge-yellow">Pending</span>}</td>
            <td>{!t.reconciled&&<button className="btn btn-sm btn-ghost" onClick={()=>reconcile(t.id)}>Reconcile</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Add Bank Transaction</h2>
          <div className="form-grid">
            <div className="form-group"><label>Date</label><input type="date" value={form.date||''} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                <option value="debit">Debit (Money Out)</option>
                <option value="credit">Credit (Money In)</option>
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={form.amount||''} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>Reference</label><input value={form.reference||''} onChange={e=>setForm({...form,reference:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Save</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function Budget() {
  const [data,setData] = useState([]);
  const [year,setYear] = useState(new Date().getFullYear());
  const [modal,setModal] = useState(false);
  const [form,setForm] = useState({});
  const load=()=>api('GET',`/accounts/budget?year=${year}`).then(setData).catch(()=>{});
  useEffect(()=>{load();},[year]);
  async function save(){try{await api('POST','/accounts/budget',{...form,year});setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const totalBudget=data.reduce((s,r)=>s+r.budgetAmount,0);
  const totalActual=data.reduce((s,r)=>s+r.actual,0);
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Total Budget</div><div className="value" style={{color:'#8b5cf6',fontSize:16}}>{aed(totalBudget)}</div></div>
        <div className="stat"><div className="label">Actual Spent</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(totalActual)}</div></div>
        <div className="stat"><div className="label">Remaining</div><div className="value" style={{color:totalBudget-totalActual>=0?'#22c55e':'#ef4444',fontSize:16}}>{aed(totalBudget-totalActual)}</div></div>
      </div>
      <div className="toolbar">
        <div className="form-group"><label>Year</label>
          <select value={year} onChange={e=>setYear(e.target.value)} style={{width:100}}>
            {[2024,2025,2026,2027].map(y=><option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Set Budget</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Category</th><th>Budget</th><th>Actual</th><th>Variance</th><th>Used %</th></tr></thead>
        <tbody>{data.map(r=>{
          const pct=r.budgetAmount>0?Math.min(100,(r.actual/r.budgetAmount*100)):0;
          return <tr key={r.id}>
            <td style={{fontWeight:500}}>{r.category}</td>
            <td style={{color:'#8b5cf6'}}>{aed(r.budgetAmount)}</td>
            <td style={{color:'#ef4444'}}>{aed(r.actual)}</td>
            <td style={{color:r.variance>=0?'#22c55e':'#ef4444',fontWeight:600}}>{r.variance>=0?'+':''}{aed(r.variance)}</td>
            <td style={{minWidth:120}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <div style={{flex:1,height:6,background:'#1e293b',borderRadius:3}}>
                  <div style={{width:`${pct}%`,height:'100%',background:pct>90?'#ef4444':pct>70?'#f59e0b':'#22c55e',borderRadius:3}}/>
                </div>
                <span style={{fontSize:12,color:'#64748b',minWidth:32}}>{pct.toFixed(0)}%</span>
              </div>
            </td>
          </tr>;
        })}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:380}}><h2>Set Budget</h2>
          <div className="form-grid">
            <div className="form-group"><label>Category</label><input value={form.category||''} onChange={e=>setForm({...form,category:e.target.value})} placeholder="e.g. Rent, Utilities..."/></div>
            <div className="form-group"><label>Budget Amount (AED)</label><input type="number" value={form.budgetAmount||''} onChange={e=>setForm({...form,budgetAmount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Save</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function ChartOfAccounts() {
  const [rows,setRows] = useState([]);
  const [modal,setModal] = useState(false);
  const [form,setForm] = useState({type:'expense'});
  const load=()=>api('GET','/accounts/chart').then(setRows).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/accounts/chart',form);setModal(false);setForm({type:'expense'});load();}catch(e){alert(e.message);}}
  const TYPES=['asset','liability','equity','revenue','expense'];
  const grouped=TYPES.reduce((acc,t)=>({...acc,[t]:rows.filter(r=>r.type===t)}),[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Account</button>
        <span style={{color:'#64748b',fontSize:12}}>{rows.length} accounts</span>
      </div>
      {rows.length===0&&<div className="alert alert-purple">Chart of accounts is empty. Add accounts to track your finances with double-entry bookkeeping.</div>}
      {TYPES.map(type=>grouped[type]?.length>0&&(
        <div key={type} className="card" style={{padding:0,marginBottom:12}}>
          <div style={{padding:'10px 16px',borderBottom:'1px solid #334155'}}>
            <span style={{fontWeight:600,color:'#fff',textTransform:'capitalize'}}>{type}s</span>
          </div>
          <table><thead><tr><th>Code</th><th>Name</th><th>Subtype</th><th>Description</th></tr></thead>
          <tbody>{grouped[type].map(r=>(
            <tr key={r.id}>
              <td style={{fontFamily:'monospace',color:'#14B8A6'}}>{r.code}</td>
              <td style={{fontWeight:500}}>{r.name}</td>
              <td style={{fontSize:12,color:'#64748b'}}>{r.subtype}</td>
              <td style={{fontSize:12,color:'#64748b'}}>{r.description}</td>
            </tr>
          ))}</tbody></table>
        </div>
      ))}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Add Account</h2>
          <div className="form-grid">
            <div className="form-group"><label>Code</label><input value={form.code||''} onChange={e=>setForm({...form,code:e.target.value})} placeholder="e.g. 1001"/></div>
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                {TYPES.map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Account Name</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
            <div className="form-group"><label>Subtype</label><input value={form.subtype||''} onChange={e=>setForm({...form,subtype:e.target.value})} placeholder="e.g. current, fixed..."/></div>
            <div className="form-group"><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Save</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

const NAV=[
  {section:'Main'},
  {id:'dashboard',label:'Dashboard',icon:'📊',C:Dashboard},
  {id:'ai-chat',label:'AI Assistant',icon:'✦',C:()=><div className="card"><AIChat/></div>},
  {section:'Sales'},
  {id:'customers',label:'Customers',icon:'👥',C:Customers},
  {id:'invoices',label:'Invoices',icon:'🧾',C:Invoices},
  {section:'Purchasing'},
  {id:'suppliers',label:'Suppliers',icon:'🏭',C:Suppliers},
  {section:'Inventory'},
  {id:'products',label:'Products',icon:'📦',C:Products},
  {section:'Finance'},
  {id:'accounts',label:'Accounts',icon:'📒',C:Accounts},
  {id:'expenses',label:'Expenses',icon:'💸',C:Expenses},
  {id:'pdc',label:'PDC Cheques',icon:'🏦',C:PDC},
  {id:'petty-cash',label:'Petty Cash',icon:'💰',C:PettyCash},
  {id:'vat',label:'VAT Returns',icon:'📑',C:VAT},
  {section:'HR'},
  {id:'employees',label:'Employees',icon:'👤',C:Employees},
  {id:'salary',label:'Salary / WPS',icon:'💳',C:Salary},
  {section:'System'},
  {id:'settings',label:'Settings',icon:'⚙',C:Settings},
];

export default function App(){
  const [user,setUser]=useState(()=>{
    const t=localStorage.getItem('erp_token');
    if(!t) return null;
    try{
      const d=JSON.parse(atob(t.split('.')[1]));
      const company=localStorage.getItem('erp_company');
      return {...d,company:company?JSON.parse(company):null};
    }catch{return null;}
  });
  const [page,setPage]=useState('dashboard');

  function logout(){
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_company');
    setUser(null);
  }

  if(!user) return <><style>{css}</style><Login onLogin={u=>setUser(u)}/></>;

  // Super admin gets own panel
  if(user.type==='superadmin') return <SuperAdminPanel user={user} onLogout={logout}/>;

  const found=NAV.find(n=>n.id===page);
  const PageComp=found?.C||Dashboard;
  const pageTitle=found?.label||'Dashboard';

  return(
    <>
      <style>{css}</style>
      <div className="app">
        <div className="sidebar">
          <div className="sidebar-logo">
            <div className="dots">{['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c}}/>)}</div>
            <div>
              <div className="logo-text">{user.company?.name?.toUpperCase()||'DDOTSMEDIA ERP'}</div>
              <div className="logo-sub">{user.company?.plan||'UAE Business Suite'}</div>
            </div>
          </div>
          <nav className="nav">
            {NAV.map((item,i)=>{
              if(item.section)return <div className="nav-section" key={i}>{item.section}</div>;
              return <div key={item.id} className={`nav-item${page===item.id?' active':''}`} onClick={()=>setPage(item.id)}><span style={{fontSize:14}}>{item.icon}</span><span>{item.label}</span></div>;
            })}
          </nav>
          <div className="sidebar-footer">
            <div style={{fontWeight:600,color:'#fff',fontSize:13,marginBottom:2}}>{user.name}</div>
            <div style={{fontSize:11,color:'#64748b',textTransform:'capitalize',marginBottom:8}}>{user.role}</div>
            <button className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center'}} onClick={logout}>Sign Out</button>
          </div>
        </div>
        <div className="main">
          <div className="topbar">
            <h1>{pageTitle}</h1>
            <div style={{fontSize:12,color:'#64748b'}}>{new Date().toLocaleDateString('en-AE',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
          </div>
          <LicenseBar/>
          <div className="content"><PageComp/></div>
        </div>
      </div>
    </>
  );
}
