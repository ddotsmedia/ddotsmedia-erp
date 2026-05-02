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
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'DM Sans',sans-serif;background:#f0f2f5;color:#1e293b;font-size:14px;}
.app{display:flex;height:100vh;overflow:hidden;}

/* Sidebar */
.sidebar{width:210px;background:#1a2332;display:flex;flex-direction:column;flex-shrink:0;overflow-y:auto;}
.sidebar-logo{padding:18px 16px 14px;border-bottom:1px solid rgba(255,255,255,.08);}
.dots{display:flex;gap:5px;margin-bottom:8px;}
.dot{width:9px;height:9px;border-radius:50%;}
.logo-text{font-size:15px;font-weight:700;color:#fff;letter-spacing:.3px;}
.logo-sub{font-size:11px;color:rgba(255,255,255,.4);margin-top:2px;}
.nav{flex:1;padding:8px 0;}
.nav-section{padding:16px 16px 5px;font-size:10px;color:rgba(255,255,255,.35);text-transform:uppercase;letter-spacing:1.2px;font-weight:600;}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 16px;cursor:pointer;color:rgba(255,255,255,.6);font-size:13px;font-weight:500;border-left:3px solid transparent;transition:.15s;}
.nav-item:hover{background:rgba(255,255,255,.06);color:#fff;}
.nav-item.active{background:rgba(20,184,166,.15);color:#14B8A6;border-left-color:#14B8A6;}
.sidebar-footer{padding:14px 16px;border-top:1px solid rgba(255,255,255,.08);}
.sidebar-footer .name{font-weight:600;color:#fff;font-size:13px;margin-bottom:2px;}
.sidebar-footer .role{font-size:11px;color:rgba(255,255,255,.4);text-transform:capitalize;margin-bottom:10px;}

/* Main area */
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.topbar{padding:0 24px;height:52px;background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.topbar h1{font-size:16px;font-weight:700;color:#1e293b;flex:1;}
.content{flex:1;overflow-y:auto;padding:24px;background:#f0f2f5;}

/* Cards */
.card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.card h3{font-size:14px;font-weight:600;color:#1e293b;margin-bottom:16px;}
.card-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}

/* Stats */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;margin-bottom:20px;}
.stat{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.stat .label{font-size:11px;color:#94a3b8;margin-bottom:6px;text-transform:uppercase;letter-spacing:.6px;font-weight:600;}
.stat .value{font-size:22px;font-weight:700;color:#1e293b;}

/* Table */
table{width:100%;border-collapse:collapse;}
th,td{padding:10px 14px;text-align:left;border-bottom:1px solid #f1f5f9;}
th{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;background:#f8fafc;font-weight:600;}
tr:hover td{background:#f8fafc;}
.table-wrap{overflow-x:auto;}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 16px;border-radius:7px;border:none;cursor:pointer;font-size:13px;font-weight:600;transition:.15s;white-space:nowrap;font-family:inherit;}
.btn:disabled{opacity:.5;cursor:not-allowed;}
.btn-primary{background:#14B8A6;color:#fff;} .btn-primary:hover:not(:disabled){background:#0d9488;}
.btn-ghost{background:#fff;color:#475569;border:1px solid #e2e8f0;} .btn-ghost:hover{background:#f8fafc;border-color:#cbd5e1;}
.btn-danger{background:#ef4444;color:#fff;} .btn-danger:hover{background:#dc2626;}
.btn-warning{background:#f59e0b;color:#fff;}
.btn-sm{padding:4px 10px;font-size:12px;}
.btn-ai{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;} .btn-ai:hover:not(:disabled){opacity:.9;}

/* Forms */
.form-group{display:flex;flex-direction:column;gap:5px;}
.form-group label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;font-weight:600;}
.form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;}
input,select,textarea{background:#fff;border:1px solid #e2e8f0;color:#1e293b;padding:8px 12px;border-radius:7px;font-size:13px;width:100%;font-family:inherit;transition:.15s;}
input:focus,select:focus,textarea:focus{outline:none;border-color:#14B8A6;box-shadow:0 0 0 3px rgba(20,184,166,.1);}
textarea{resize:vertical;min-height:72px;}

/* Badges */
.badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:600;}
.badge-green{background:#dcfce7;color:#16a34a;}
.badge-yellow{background:#fef9c3;color:#ca8a04;}
.badge-red{background:#fee2e2;color:#dc2626;}
.badge-blue{background:#dbeafe;color:#2563eb;}
.badge-purple{background:#ede9fe;color:#7c3aed;}
.badge-gray{background:#f1f5f9;color:#64748b;}
.badge-teal{background:#ccfbf1;color:#0f766e;}
.badge-orange{background:#ffedd5;color:#c2410c;}

/* Alerts */
.alert{padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;line-height:1.5;border-left:4px solid;}
.alert-red{background:#fef2f2;border-color:#ef4444;color:#dc2626;}
.alert-yellow{background:#fffbeb;border-color:#f59e0b;color:#b45309;}
.alert-green{background:#f0fdf4;border-color:#22c55e;color:#15803d;}
.alert-purple{background:#faf5ff;border-color:#8b5cf6;color:#7c3aed;}
.alert-blue{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8;}

/* Modal */
.modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;}
.modal{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:28px;width:100%;max-width:680px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.15);}
.modal h2{font-size:17px;font-weight:700;margin-bottom:20px;color:#1e293b;}

/* Tabs */
.tabs{display:flex;gap:2px;background:#f1f5f9;border-radius:9px;padding:3px;margin-bottom:20px;flex-wrap:wrap;}
.tab{padding:7px 16px;border-radius:7px;cursor:pointer;font-size:13px;color:#64748b;font-weight:500;transition:.15s;}
.tab.active{background:#fff;color:#1e293b;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.1);}
.tab:hover:not(.active){color:#1e293b;}

/* Toolbar */
.toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
.search-input{background:#fff;border:1px solid #e2e8f0;color:#1e293b;padding:8px 12px;border-radius:7px;font-size:13px;width:220px;font-family:inherit;}
.search-input:focus{outline:none;border-color:#14B8A6;box-shadow:0 0 0 3px rgba(20,184,166,.1);}

/* AI Box */
.ai-box{background:#faf5ff;border:1px solid #e9d5ff;border-radius:10px;padding:16px;margin-top:16px;}
.ai-label{font-size:11px;color:#7c3aed;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;font-weight:600;}
.ai-text{font-size:13px;color:#4c1d95;line-height:1.7;white-space:pre-wrap;}

/* Misc */
.spinner{display:inline-block;width:13px;height:13px;border:2px solid rgba(0,0,0,.15);border-top-color:#14B8A6;border-radius:50%;animation:spin .6s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.tag-expiring{color:#dc2626;font-weight:600;}
.tag-warning{color:#b45309;font-weight:600;}
.stat-mini{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;}
.stat-mini:last-child{border-bottom:none;}
.empty{text-align:center;padding:48px;color:#94a3b8;font-size:13px;}
.divider{border:none;border-top:1px solid #f1f5f9;margin:16px 0;}
code{background:#f8fafc;padding:2px 6px;border-radius:4px;font-size:12px;color:#0f766e;border:1px solid #e2e8f0;}

/* Login */
.login-page{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f0f2f5;}
.login-box{width:380px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:40px;box-shadow:0 4px 24px rgba(0,0,0,.08);}

/* Chat */
.chat-wrap{display:flex;flex-direction:column;height:380px;}
.chat-msgs{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:12px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:10px;}
.chat-msg{padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.6;max-width:88%;}
.chat-msg.user{background:#14B8A6;color:#fff;align-self:flex-end;}
.chat-msg.ai{background:#fff;color:#1e293b;align-self:flex-start;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.msg-label{font-size:10px;color:#7c3aed;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px;font-weight:600;}
`;

function aed(n) { return `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`; }

// ── Inline Import Button (reusable across all modules) ───────────────────────
function ImportButton({type, onDone, label}){
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);
  const [show,setShow]=useState(false);
  const token=localStorage.getItem('erp_token');
  const BASE=window.location.port==='3000'?'http://localhost:5050':'';

  function downloadTemplate(){
    fetch(`${BASE}/api/import/template/${type}`,{headers:{Authorization:`Bearer ${token}`}})
      .then(r=>r.blob()).then(blob=>{
        const u=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=u;
        a.download=`import_${type}_template.xlsx`;a.click();
        URL.revokeObjectURL(u);
      });
  }

  async function handleFile(e){
    const file=e.target.files[0];
    if(!file)return;
    setLoading(true);setResult(null);
    try{
      const fd=new FormData();fd.append('file',file);
      const res=await fetch(`${BASE}/api/import/${type}`,{
        method:'POST',headers:{Authorization:`Bearer ${token}`},body:fd
      });
      const d=await res.json();
      if(!res.ok)throw new Error(d.error||'Import failed');
      setResult(d);
      if(onDone)onDone();
    }catch(ex){setResult({error:ex.message});}
    setLoading(false);
    e.target.value='';
  }

  return(
    <div style={{position:'relative',display:'inline-block'}}>
      <div style={{display:'flex',gap:4}}>
        <button className="btn btn-ghost btn-sm" onClick={()=>setShow(!show)}
          style={{display:'flex',alignItems:'center',gap:5,borderColor:'#14B8A6',color:'#0f766e'}}>
          <span style={{fontSize:14}}>📥</span>
          {loading?<><Spinner/> Importing...</>:`Import ${label||''}`}
        </button>
      </div>

      {show&&!loading&&<div style={{position:'absolute',top:'100%',left:0,zIndex:500,marginTop:4,background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,.12)',padding:16,minWidth:280}}>
        <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:12}}>Import from Excel / CSV</div>

        <button className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center',marginBottom:10}} onClick={downloadTemplate}>
          📋 Download Template (.xlsx)
        </button>

        <label style={{display:'block',border:'2px dashed #e2e8f0',borderRadius:8,padding:'14px',textAlign:'center',cursor:'pointer',background:'#f8fafc',transition:'.15s'}}
          onMouseOver={e=>e.currentTarget.style.borderColor='#14B8A6'}
          onMouseOut={e=>e.currentTarget.style.borderColor='#e2e8f0'}>
          <div style={{fontSize:22,marginBottom:4}}>📂</div>
          <div style={{fontSize:12,fontWeight:600,color:'#475569'}}>Click to choose file</div>
          <div style={{fontSize:11,color:'#94a3b8',marginTop:2}}>Supports .xlsx, .xls, .csv</div>
          <input type="file" accept=".xlsx,.xls,.csv" style={{display:'none'}} onChange={handleFile}/>
        </label>

        {result&&<div style={{marginTop:10,padding:10,borderRadius:8,background:result.error?'#fef2f2':result.errors?.length>0?'#fffbeb':'#f0fdf4'}}>
          {result.error?<div style={{fontSize:12,color:'#dc2626'}}>⚠ {result.error}</div>
          :<>
            <div style={{fontSize:13,fontWeight:700,color:result.errors?.length?'#d97706':'#16a34a',marginBottom:6}}>
              {result.errors?.length?'Imported with warnings':'Import successful ✓'}
            </div>
            <div style={{display:'flex',gap:12,fontSize:12}}>
              {result.total!=null&&<span>Total: <strong>{result.total}</strong></span>}
              {result.created>0&&<span style={{color:'#16a34a'}}>+{result.created} created</span>}
              {result.updated>0&&<span style={{color:'#7c3aed'}}>↺{result.updated} updated</span>}
              {result.errors?.length>0&&<span style={{color:'#dc2626'}}>⚠{result.errors.length} errors</span>}
            </div>
            {result.errors?.length>0&&<div style={{marginTop:6,maxHeight:80,overflowY:'auto'}}>
              {result.errors.map((e,i)=><div key={i} style={{fontSize:11,color:'#dc2626'}}>• {e}</div>)}
            </div>}
          </>}
        </div>}

        <button onClick={()=>setShow(false)} style={{position:'absolute',top:10,right:10,background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:16}}>×</button>
      </div>}

      {show&&<div style={{position:'fixed',inset:0,zIndex:499}} onClick={()=>setShow(false)}/>}
    </div>
  );
}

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
  const [mode,setMode]=useState('company');
  const [companies,setCompanies]=useState([]);
  const [companySlug,setCompanySlug]=useState('');
  const [email,setEmail]=useState('');
  const [pass,setPass]=useState('');
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(false);
  const [demoLoading,setDemoLoading]=useState(false);

  useEffect(()=>{
    fetch(`${API}/api/auth/companies`).then(r=>r.json()).then(data=>{
      setCompanies(Array.isArray(data)?data:[]);
      if(data.length===1) setCompanySlug(data[0].slug);
    }).catch(()=>{});
  },[]);

  async function demoLogin(){
    setDemoLoading(true); setErr('');
    try{
      const res=await fetch(`${API}/api/auth/demo-login`,{method:'POST',headers:{'Content-Type':'application/json'}});
      const d=await res.json();
      if(!res.ok) throw new Error(d.error||'Demo login failed');
      localStorage.setItem('erp_token',d.token);
      localStorage.setItem('erp_company',JSON.stringify(d.company));
      onLogin({...d.user,company:d.company,type:'company'});
    }catch(e){setErr(e.message);}
    setDemoLoading(false);
  }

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
    }catch(e){setErr(e.message);}
    setLoading(false);
  }

  return(
    <div className="login-page">
      <div style={{width:420}}>
        {/* Demo banner */}
        <div onClick={demoLogin} style={{
          background:'linear-gradient(135deg,#14B8A6,#0d9488)',
          borderRadius:12,padding:'18px 24px',marginBottom:16,cursor:'pointer',
          display:'flex',alignItems:'center',justifyContent:'space-between',
          boxShadow:'0 4px 20px rgba(20,184,166,.3)',transition:'.15s',
          opacity:demoLoading?.8:1
        }}>
          <div>
            <div style={{fontWeight:700,color:'#fff',fontSize:15,marginBottom:3}}>
              {demoLoading?'Loading demo...':'▶ Try Demo — No login required'}
            </div>
            <div style={{fontSize:12,color:'rgba(255,255,255,.8)'}}>
              Explore all modules with sample UAE company data
            </div>
          </div>
          <div style={{fontSize:28,marginLeft:16}}>{demoLoading?'⏳':'🚀'}</div>
        </div>

        <div className="login-box">
          <div style={{textAlign:'center',marginBottom:24}}>
            <div className="dots" style={{justifyContent:'center',marginBottom:10}}>
              {['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c,width:12,height:12}}/>)}
            </div>
            <div style={{fontSize:20,fontWeight:700,color:'#1e293b'}}>DdotsMedia ERP</div>
            <div style={{fontSize:12,color:'#94a3b8',marginTop:3}}>UAE Business Management System</div>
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
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'10px'}} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
          </form>
          {mode==='superadmin'&&<div style={{marginTop:12,fontSize:12,color:'#94a3b8',textAlign:'center'}}>Super Admin manages all companies and licenses</div>}
        </div>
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
  const [usersModal,setUsersModal]=useState(null); // companyId
  const [companyUsers,setCompanyUsers]=useState([]);
  const [userForm,setUserForm]=useState({role:'staff'});
  const [editingUser,setEditingUser]=useState(null);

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
            <div className={`nav-item${tab==='users'?' active':''}`} onClick={()=>setTab('users')}>👥 All Users</div>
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
                      <button className="btn btn-sm btn-primary" onClick={()=>openUsers(c.id)}>👥 Users</button>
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

      {/* ── Users Tab ─────────────────────────── */}
            {tab==='users'&&<>
              <div className="alert alert-purple" style={{marginBottom:16,fontSize:13}}>Click <strong>👥 Users</strong> on any company row to manage that company's users.</div>
              <div className="card" style={{padding:0}}><div className="table-wrap"><table>
                <thead><tr><th>Company</th><th>Action</th></tr></thead>
                <tbody>{companies.map(c=>(
                  <tr key={c.id}><td style={{fontWeight:500}}>{c.name}</td>
                  <td><button className="btn btn-sm btn-primary" onClick={()=>openUsers(c.id)}>👥 Manage Users</button></td></tr>
                ))}</tbody>
              </table></div></div>
            </>}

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

      {/* ── Users Modal ─────────────────────────── */}
      {usersModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setUsersModal(null)}>
        <div className="modal" style={{maxWidth:700}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
            <h2 style={{margin:0}}>Manage Users — {companies.find(c=>c.id===usersModal)?.name}</h2>
            <button className="btn btn-ghost btn-sm" onClick={()=>setUsersModal(null)}>Close</button>
          </div>
          <div className="card" style={{padding:0,marginBottom:16}}><div className="table-wrap"><table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {companyUsers.map(u=>(
                <tr key={u.id}>
                  <td style={{fontWeight:500}}>{u.name}</td>
                  <td style={{fontSize:12,color:'#94a3b8'}}>{u.email}</td>
                  <td><span className={`badge badge-${u.role==='admin'?'purple':u.role==='manager'?'blue':'gray'}`}>{u.role}</span></td>
                  <td><span className={`badge badge-${(u.active===1||u.active===true)?'green':'red'}`}>{(u.active===1||u.active===true)?'Active':'Inactive'}</span></td>
                  <td style={{display:'flex',gap:4}}>
                    <button className="btn btn-sm btn-ghost" onClick={()=>{setEditingUser(u);setUserForm({name:u.name,email:u.email,role:u.role,active:(u.active===1||u.active===true)});}}>Edit</button>
                    {(u.active===1||u.active===true)&&<button className="btn btn-sm btn-danger" onClick={()=>deactivateUser(u.id)}>Disable</button>}
                  </td>
                </tr>
              ))}
              {companyUsers.length===0&&<tr><td colSpan={5} style={{textAlign:'center',color:'#64748b',padding:24}}>No users</td></tr>}
            </tbody>
          </table></div></div>
          <div className="card">
            <h3 style={{marginBottom:14}}>{editingUser?`Edit — ${editingUser.name}`:'Add New User'}</h3>
            <div className="form-grid">
              <div className="form-group"><label>Full Name</label><input value={userForm.name||''} onChange={e=>setUserForm({...userForm,name:e.target.value})}/></div>
              <div className="form-group"><label>Email</label><input type="email" value={userForm.email||''} onChange={e=>setUserForm({...userForm,email:e.target.value})}/></div>
              <div className="form-group"><label>{editingUser?'New Password (blank = keep)':'Password *'}</label>
                <input type="password" value={userForm.password||''} onChange={e=>setUserForm({...userForm,password:e.target.value})} placeholder={editingUser?'Leave blank to keep':'Enter password'}/>
              </div>
              <div className="form-group"><label>Role</label>
                <select value={userForm.role||'staff'} onChange={e=>setUserForm({...userForm,role:e.target.value})}>
                  {['admin','manager','accountant','hr','staff'].map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
                </select>
              </div>
              {editingUser&&<div className="form-group"><label>Status</label>
                <select value={userForm.active?'1':'0'} onChange={e=>setUserForm({...userForm,active:e.target.value==='1'})}>
                  <option value="1">Active</option><option value="0">Inactive</option>
                </select>
              </div>}
            </div>
            <div style={{display:'flex',gap:8,marginTop:14}}>
              <button className="btn btn-primary" onClick={saveUser} disabled={loading}>{loading?'Saving...':(editingUser?'Update User':'Add User')}</button>
              {editingUser&&<button className="btn btn-ghost" onClick={()=>{setEditingUser(null);setUserForm({role:'staff'});}}>Cancel</button>}
            </div>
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
        <ImportButton type="customers" label="Customers" onDone={()=>load()}/>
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
        <ImportButton type="invoices" label="Invoices" onDone={()=>load()}/>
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
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({vatRate:5,unit:'pcs'});setModal(true);}}>+ Add Product</button>
        <ImportButton type="products" label="Products" onDone={()=>load()}/></div>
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
        <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Add Employee</button>
        <ImportButton type="employees" label="Staff Excel" onDone={()=>load()}/></div>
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
        <ImportButton type="expenses" label="Expenses" onDone={()=>load()}/>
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
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Add Supplier</button>
        <ImportButton type="suppliers" label="Suppliers" onDone={()=>load()}/></div>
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


// ── CRM Module ────────────────────────────────────────────────────────────────

function CRM() {
  const [tab, setTab] = useState('dashboard');
  const [summary, setSummary] = useState({});
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [modal, setModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [actModal, setActModal] = useState(false);
  const [emailModal, setEmailModal] = useState(false);
  const [form, setForm] = useState({ source: 'manual', status: 'new' });
  const [actForm, setActForm] = useState({ type: 'call' });
  const [emailForm, setEmailForm] = useState({});
  const [selectedLead, setSelectedLead] = useState(null);
  const [leadNotes, setLeadNotes] = useState([]);
  const [leadTimeline, setLeadTimeline] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [selected, setSelected] = useState({});
  const [sourceStats, setSourceStats] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { result: ai, loading: aiL, run: runAI } = useAI('customer-insights');

  const load = () => {
    api('GET', '/crm/summary').then(setSummary).catch(() => {});
    api('GET', '/crm/leads').then(setLeads).catch(() => {});
    api('GET', '/crm/activities').then(setActivities).catch(() => {});
    api('GET', '/crm/leads/stats/sources').then(setSourceStats).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  async function loadLeadDetail(lead) {
    setSelectedLead(lead);
    setDetailModal(true);
    api('GET', `/crm/leads/${lead.id}/notes`).then(setLeadNotes).catch(() => {});
    api('GET', `/crm/leads/${lead.id}/timeline`).then(setLeadTimeline).catch(() => {});
  }

  async function saveLead() {
    try { await api('POST', '/crm/leads', form); setModal(false); setForm({ source: 'manual', status: 'new' }); load(); }
    catch (e) { alert(e.message); }
  }
  async function updateLead(id, data) {
    try { await api('PATCH', `/crm/leads/${id}`, data); load(); }
    catch (e) { alert(e.message); }
  }
  async function saveEdit() {
    try { await api('PUT', `/crm/leads/${form.id}`, form); setEditModal(false); load(); }
    catch (e) { alert(e.message); }
  }
  async function deleteLead(id) {
    if (!window.confirm('Delete this lead?')) return;
    try { await api('DELETE', `/crm/leads/${id}`); load(); }
    catch (e) { alert(e.message); }
  }
  async function saveActivity() {
    try { await api('POST', '/crm/activities', actForm); setActModal(false); setActForm({ type: 'call' }); load(); }
    catch (e) { alert(e.message); }
  }
  async function markDone(id) {
    try { await api('PATCH', `/crm/activities/${id}/done`); load(); }
    catch (e) { alert(e.message); }
  }
  async function convertLead(id) {
    if (!window.confirm('Convert this lead to a customer?')) return;
    try { await api('POST', `/crm/leads/${id}/convert`); alert('Converted to customer!'); load(); }
    catch (e) { alert(e.message); }
  }
  async function addNote() {
    if (!newNote.trim()) return;
    try {
      await api('POST', `/crm/leads/${selectedLead.id}/notes`, { content: newNote });
      setNewNote('');
      api('GET', `/crm/leads/${selectedLead.id}/timeline`).then(setLeadTimeline);
    } catch (e) { alert(e.message); }
  }
  async function sendEmail() {
    if (!selectedLead?.email) { alert('Lead has no email address'); return; }
    try {
      await api('POST', `/crm/leads/${selectedLead.id}/email`, emailForm);
      alert('Email sent!');
      setEmailModal(false);
      api('GET', `/crm/leads/${selectedLead.id}/timeline`).then(setLeadTimeline);
    } catch (e) { alert(e.message); }
  }
  async function bulkUpdate(status) {
    const ids = Object.keys(selected).filter(id => selected[id]);
    if (!ids.length) { alert('Select leads first'); return; }
    try { await api('POST', '/crm/leads/bulk', { ids, status }); setSelected({}); load(); alert(`Updated ${ids.length} leads`); }
    catch (e) { alert(e.message); }
  }

  const aed = n => `AED ${(n || 0).toLocaleString('en-AE', { minimumFractionDigits: 0 })}`;
  const statusColors = { new: 'blue', contacted: 'yellow', qualified: 'purple', proposal: 'teal', won: 'green', lost: 'red', converted: 'green' };
  const SOURCES = ['manual', 'website', 'referral', 'social', 'email', 'phone', 'exhibition', 'whatsapp', 'other'];
  const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];
  const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
  const priorityColor = { low: 'gray', medium: 'blue', high: 'orange', urgent: 'red' };

  const filteredLeads = leads.filter(l => {
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || (l.company || '').toLowerCase().includes(search.toLowerCase()) || (l.email || '').includes(search);
    const matchStatus = filterStatus === 'all' || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const wonRate = leads.length ? ((leads.filter(l => l.status === 'won').length / leads.length) * 100).toFixed(0) : 0;
  const avgDealSize = leads.filter(l => l.status === 'won' && l.estimatedValue > 0).length
    ? (leads.filter(l => l.status === 'won').reduce((s, l) => s + (l.estimatedValue || 0), 0) / leads.filter(l => l.status === 'won' && l.estimatedValue > 0).length)
    : 0;

  return (
    <div>
      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))' }}>
        {[
          { l: 'Total Leads', v: leads.length, c: '#2563eb' },
          { l: 'Pipeline Value', v: aed(summary.pipeline), c: '#0f766e' },
          { l: 'Win Rate', v: `${wonRate}%`, c: '#16a34a' },
          { l: 'Avg Deal Size', v: aed(avgDealSize), c: '#7c3aed' },
          { l: 'Open Tasks', v: summary.openActivities || 0, c: '#d97706' },
          { l: 'Converted', v: summary.converted || 0, c: '#14B8A6' },
        ].map((s, i) => <div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{ color: s.c, fontSize: 16 }}>{s.v}</div></div>)}
      </div>

      {/* Follow-up alerts */}
      {(summary.followUps || []).length > 0 && (
        <div className="alert alert-yellow">
          📅 Follow-ups due today: {(summary.followUps || []).map(l => l.name).join(', ')}
        </div>
      )}

      <div className="tabs" style={{ flexWrap: 'wrap' }}>
        {[['dashboard', 'Overview'], ['leads', 'All Leads'], ['pipeline', 'Pipeline Board'], ['activities', 'Activities'], ['sources', 'Lead Sources']].map(([t, l]) => (
          <div key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{l}</div>
        ))}
        <button className="btn btn-ai btn-sm" style={{ marginLeft: 'auto' }} onClick={() => runAI({ leads: leads.length, pipeline: summary.pipeline, won: wonRate })} disabled={aiL}>
          AI Insights {aiL && <Spinner />}
        </button>
      </div>
      <AIBox text={ai} loading={aiL} />

      {/* ── Overview Tab ── */}
      {tab === 'dashboard' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Stage breakdown */}
          <div className="card">
            <h3>Pipeline by Stage</h3>
            {STATUSES.map(s => {
              const stageLeads = leads.filter(l => l.status === s);
              const value = stageLeads.reduce((sum, l) => sum + (l.estimatedValue || 0), 0);
              const maxVal = Math.max(...STATUSES.map(st => leads.filter(l => l.status === st).reduce((sum, l) => sum + (l.estimatedValue || 0), 0)), 1);
              return (
                <div key={s} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                    <span><span className={`badge badge-${statusColors[s]}`}>{s}</span> <span style={{ color: '#64748b', fontSize: 11 }}>({stageLeads.length})</span></span>
                    <span style={{ fontWeight: 600 }}>{aed(value)}</span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                    <div style={{ width: `${(value / maxVal) * 100}%`, height: '100%', background: '#14B8A6', borderRadius: 3, transition: '.3s' }} />
                  </div>
                </div>
              );
            })}
          </div>
          {/* Upcoming activities */}
          <div className="card">
            <h3>Upcoming Activities</h3>
            {activities.filter(a => !a.done).slice(0, 6).map(a => (
              <div key={a.id} className="stat-mini">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.subject}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.type} {a.dueDate ? `— ${new Date(a.dueDate).toLocaleDateString('en-AE')}` : ''}</div>
                </div>
                <button className="btn btn-sm btn-primary" onClick={() => markDone(a.id)}>Done</button>
              </div>
            ))}
            {!activities.filter(a => !a.done).length && <div style={{ color: '#94a3b8', fontSize: 13 }}>No pending activities</div>}
          </div>
        </div>
      )}

      {/* ── All Leads Tab ── */}
      {tab === 'leads' && (
        <>
          <div className="toolbar" style={{ flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => { setForm({ source: 'manual', status: 'new' }); setModal(true); }}>+ New Lead</button>
            <input placeholder="Search leads..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 200 }} />
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 130 }}>
              <option value="all">All Status</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
            {Object.values(selected).some(Boolean) && <>
              <span style={{ fontSize: 12, color: '#64748b' }}>{Object.values(selected).filter(Boolean).length} selected</span>
              {STATUSES.map(s => <button key={s} className="btn btn-sm btn-ghost" onClick={() => bulkUpdate(s)}>→ {s}</button>)}
            </>}
          </div>
          <div className="card" style={{ padding: 0 }}><div className="table-wrap"><table>
            <thead><tr>
              <th><input type="checkbox" onChange={e => setSelected(e.target.checked ? Object.fromEntries(filteredLeads.map(l => [l.id, true])) : {})} /></th>
              <th>Name</th><th>Company</th><th>Email / Phone</th><th>Source</th><th>Value</th><th>Status</th><th>Follow-up</th><th>Actions</th>
            </tr></thead>
            <tbody>{filteredLeads.map(l => (
              <tr key={l.id}>
                <td><input type="checkbox" checked={!!selected[l.id]} onChange={e => setSelected({ ...selected, [l.id]: e.target.checked })} /></td>
                <td><div style={{ fontWeight: 600, cursor: 'pointer', color: '#14B8A6' }} onClick={() => loadLeadDetail(l)}>{l.name}</div></td>
                <td style={{ fontSize: 12, color: '#64748b' }}>{l.company || '—'}</td>
                <td style={{ fontSize: 12 }}>
                  {l.email && <div>{l.email}</div>}
                  {l.phone && <div style={{ color: '#64748b' }}>{l.phone}</div>}
                </td>
                <td><span className="badge badge-gray" style={{ fontSize: 10 }}>{l.source}</span></td>
                <td style={{ fontWeight: 500, color: '#16a34a' }}>{l.estimatedValue > 0 ? aed(l.estimatedValue) : '—'}</td>
                <td>
                  <select value={l.status} onChange={e => updateLead(l.id, { status: e.target.value })}
                    style={{ fontSize: 11, padding: '2px 6px', borderRadius: 5, border: '1px solid #e2e8f0', background: '#fff' }}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </td>
                <td style={{ fontSize: 12, color: l.followUpDate && new Date(l.followUpDate) < new Date() ? '#dc2626' : '#64748b' }}>
                  {l.followUpDate ? new Date(l.followUpDate).toLocaleDateString('en-AE') : '—'}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => loadLeadDetail(l)}>View</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => { setForm(l); setEditModal(true); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => deleteLead(l.id)}>Del</button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredLeads.length === 0 && <tr><td colSpan={9} className="empty">No leads found</td></tr>}
            </tbody>
          </table></div></div>
        </>
      )}

      {/* ── Pipeline Board Tab ── */}
      {tab === 'pipeline' && (
        <>
          <div className="toolbar">
            <button className="btn btn-primary" onClick={() => { setForm({ source: 'manual', status: 'new' }); setModal(true); }}>+ New Lead</button>
          </div>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
            {STATUSES.map(status => {
              const stageLeads = leads.filter(l => l.status === status);
              const stageValue = stageLeads.reduce((s, l) => s + (l.estimatedValue || 0), 0);
              return (
                <div key={status} style={{ minWidth: 210, flex: '0 0 210px' }}>
                  <div style={{ background: '#f8fafc', borderRadius: '8px 8px 0 0', padding: '8px 12px', border: '1px solid #e2e8f0', borderBottom: 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`badge badge-${statusColors[status]}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                      <span style={{ fontSize: 12, color: '#64748b' }}>{stageLeads.length}</span>
                    </div>
                    {stageValue > 0 && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{aed(stageValue)}</div>}
                  </div>
                  <div style={{ minHeight: 250, background: '#f8fafc', borderRadius: '0 0 8px 8px', border: '1px solid #e2e8f0', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {stageLeads.map(l => (
                      <div key={l.id} style={{ background: '#fff', borderRadius: 8, padding: 12, border: '1px solid #e2e8f0', cursor: 'pointer' }}
                        onClick={() => loadLeadDetail(l)}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', marginBottom: 2 }}>{l.name}</div>
                        {l.company && <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{l.company}</div>}
                        {l.estimatedValue > 0 && <div style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', marginBottom: 4 }}>{aed(l.estimatedValue)}</div>}
                        <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                          <button className="btn btn-sm btn-ghost" style={{ fontSize: 10, padding: '2px 6px' }} onClick={e => { e.stopPropagation(); setForm(l); setEditModal(true); }}>Edit</button>
                          {(status === 'qualified' || status === 'proposal') && (
                            <button className="btn btn-sm btn-primary" style={{ fontSize: 10, padding: '2px 6px' }} onClick={e => { e.stopPropagation(); convertLead(l.id); }}>Convert</button>
                          )}
                        </div>
                      </div>
                    ))}
                    {stageLeads.length === 0 && <div style={{ textAlign: 'center', color: '#cbd5e1', fontSize: 12, padding: '20px 0' }}>Empty</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Activities Tab ── */}
      {tab === 'activities' && (
        <>
          <div className="toolbar">
            <button className="btn btn-primary" onClick={() => { setActForm({ type: 'call' }); setActModal(true); }}>+ New Activity</button>
          </div>
          <div className="card" style={{ padding: 0 }}><div className="table-wrap"><table>
            <thead><tr><th>Type</th><th>Subject</th><th>Related To</th><th>Due Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{activities.map(a => (
              <tr key={a.id} style={{ opacity: a.done ? 0.5 : 1 }}>
                <td><span className="badge badge-blue">{a.type}</span></td>
                <td style={{ fontWeight: 500 }}>{a.subject}</td>
                <td style={{ fontSize: 12, color: '#64748b' }}>{a.relatedTo} {a.relatedId}</td>
                <td style={{ color: a.dueDate && new Date(a.dueDate) < new Date() && !a.done ? '#ef4444' : '#64748b', fontSize: 12 }}>
                  {a.dueDate ? new Date(a.dueDate).toLocaleDateString('en-AE') : '—'}
                </td>
                <td><span className={`badge badge-${a.done ? 'green' : 'yellow'}`}>{a.done ? 'Done' : 'Pending'}</span></td>
                <td>{!a.done && <button className="btn btn-sm btn-ghost" onClick={() => markDone(a.id)}>✓ Done</button>}</td>
              </tr>
            ))}
            {activities.length === 0 && <tr><td colSpan={6} className="empty">No activities yet</td></tr>}
            </tbody>
          </table></div></div>
        </>
      )}

      {/* ── Lead Sources Tab ── */}
      {tab === 'sources' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="card">
            <h3>Leads by Source</h3>
            {sourceStats.map(s => {
              const maxCount = Math.max(...sourceStats.map(x => x.count), 1);
              return (
                <div key={s.source} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{s.source}</span>
                    <span style={{ color: '#64748b' }}>{s.count} leads · {aed(s.totalValue)}</span>
                  </div>
                  <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4 }}>
                    <div style={{ width: `${(s.count / maxCount) * 100}%`, height: '100%', background: '#14B8A6', borderRadius: 4 }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card">
            <h3>Conversion by Source</h3>
            {sourceStats.map(s => (
              <div key={s.source} className="stat-mini">
                <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{s.source}</span>
                <div style={{ display: 'flex', gap: 10, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>{s.count} leads</span>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>{s.won} won ({s.count > 0 ? Math.round((s.won / s.count) * 100) : 0}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── New Lead Modal ── */}
      {modal && <div className="modal-bg" onClick={e => e.target === e.currentTarget && setModal(false)}>
        <div className="modal" style={{ maxWidth: 580 }}>
          <h2>New Lead</h2>
          <div className="form-grid">
            <div className="form-group"><label>Name *</label><input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>Company</label><input value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
            <div className="form-group"><label>Email</label><input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label>Phone</label><input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-group"><label>Source</label>
              <select value={form.source || 'manual'} onChange={e => setForm({ ...form, source: e.target.value })}>
                {SOURCES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Status</label>
              <select value={form.status || 'new'} onChange={e => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Estimated Value (AED)</label><input type="number" value={form.estimatedValue || ''} onChange={e => setForm({ ...form, estimatedValue: parseFloat(e.target.value) || 0 })} /></div>
            <div className="form-group"><label>Follow-up Date</label><input type="date" value={form.followUpDate || ''} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Notes</label><textarea value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ minHeight: 60 }} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={saveLead}>Save Lead</button>
            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}

      {/* ── Edit Lead Modal ── */}
      {editModal && <div className="modal-bg" onClick={e => e.target === e.currentTarget && setEditModal(false)}>
        <div className="modal" style={{ maxWidth: 580 }}>
          <h2>Edit Lead</h2>
          <div className="form-grid">
            <div className="form-group"><label>Name *</label><input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>Company</label><input value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
            <div className="form-group"><label>Email</label><input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label>Phone</label><input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-group"><label>Source</label>
              <select value={form.source || 'manual'} onChange={e => setForm({ ...form, source: e.target.value })}>
                {SOURCES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Status</label>
              <select value={form.status || 'new'} onChange={e => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Estimated Value (AED)</label><input type="number" value={form.estimatedValue || ''} onChange={e => setForm({ ...form, estimatedValue: parseFloat(e.target.value) || 0 })} /></div>
            <div className="form-group"><label>Follow-up Date</label><input type="date" value={form.followUpDate || ''} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></div>
            <div className="form-group"><label>Assigned To</label><input value={form.assignedTo || ''} onChange={e => setForm({ ...form, assignedTo: e.target.value })} placeholder="Staff name" /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Notes</label><textarea value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ minHeight: 60 }} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
            <button className="btn btn-ghost" onClick={() => setEditModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}

      {/* ── Lead Detail Modal ── */}
      {detailModal && selectedLead && <div className="modal-bg" onClick={e => e.target === e.currentTarget && setDetailModal(false)}>
        <div className="modal" style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <h2 style={{ marginBottom: 4 }}>{selectedLead.name}</h2>
              <div style={{ fontSize: 13, color: '#64748b' }}>{selectedLead.company} {selectedLead.email && `• ${selectedLead.email}`} {selectedLead.phone && `• ${selectedLead.phone}`}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className={`badge badge-${statusColors[selectedLead.status]}`}>{selectedLead.status}</span>
              {selectedLead.estimatedValue > 0 && <span style={{ fontWeight: 700, color: '#16a34a', fontSize: 14 }}>{aed(selectedLead.estimatedValue)}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={() => { setDetailModal(false); setForm(selectedLead); setEditModal(true); }}>Edit Lead</button>
            {selectedLead.email && <button className="btn btn-blue btn-sm" onClick={() => setEmailModal(true)}>📧 Send Email</button>}
            {(selectedLead.status === 'qualified' || selectedLead.status === 'proposal') && (
              <button className="btn btn-sm btn-primary" onClick={() => { setDetailModal(false); convertLead(selectedLead.id); }}>Convert to Customer</button>
            )}
            <button className="btn btn-sm btn-ghost" onClick={() => { setActForm({ type: 'call', relatedTo: 'lead', relatedId: selectedLead.id }); setActModal(true); }}>+ Activity</button>
          </div>

          {/* Timeline */}
          <h3 style={{ marginBottom: 12 }}>Timeline</h3>
          <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16 }}>
            {leadTimeline.length === 0 && <div style={{ color: '#94a3b8', fontSize: 13 }}>No activity yet</div>}
            {leadTimeline.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: item.type === 'note' ? '#f0fdf4' : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>
                  {item.type === 'note' ? '📝' : item.type === 'email' ? '📧' : item.type === 'call' ? '📞' : '✓'}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{item.subject || item.content}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{item.type} • {new Date(item.createdAt).toLocaleDateString('en-AE')}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Add note */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={newNote} onChange={e => setNewNote(e.target.value)} placeholder="Add a note..." style={{ flex: 1 }}
              onKeyDown={e => e.key === 'Enter' && addNote()} />
            <button className="btn btn-primary" onClick={addNote}>Add Note</button>
          </div>
        </div>
      </div>}

      {/* ── Email Modal ── */}
      {emailModal && selectedLead && <div className="modal-bg" onClick={e => e.target === e.currentTarget && setEmailModal(false)}>
        <div className="modal" style={{ maxWidth: 480 }}>
          <h2>Send Email to {selectedLead.name}</h2>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 14 }}>To: {selectedLead.email}</div>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Subject</label><input value={emailForm.subject || ''} onChange={e => setEmailForm({ ...emailForm, subject: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Message</label><textarea value={emailForm.message || ''} onChange={e => setEmailForm({ ...emailForm, message: e.target.value })} style={{ minHeight: 120 }} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={sendEmail}>Send Email</button>
            <button className="btn btn-ghost" onClick={() => setEmailModal(false)}>Cancel</button>
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: '#94a3b8' }}>Configure SMTP in Settings to enable email sending</div>
        </div>
      </div>}

      {/* ── Activity Modal ── */}
      {actModal && <div className="modal-bg" onClick={e => e.target === e.currentTarget && setActModal(false)}>
        <div className="modal" style={{ maxWidth: 480 }}>
          <h2>New Activity</h2>
          <div className="form-grid">
            <div className="form-group"><label>Type</label>
              <select value={actForm.type} onChange={e => setActForm({ ...actForm, type: e.target.value })}>
                {['call', 'email', 'meeting', 'task', 'follow-up', 'demo', 'proposal'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Due Date</label><input type="date" value={actForm.dueDate || ''} onChange={e => setActForm({ ...actForm, dueDate: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Subject</label><input value={actForm.subject || ''} onChange={e => setActForm({ ...actForm, subject: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Description</label><textarea value={actForm.description || ''} onChange={e => setActForm({ ...actForm, description: e.target.value })} style={{ minHeight: 60 }} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={saveActivity}>Save</button>
            <button className="btn btn-ghost" onClick={() => setActModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}


function Quotations() {
  const [rows, setRows]       = useState([]);
  const [modal, setModal]     = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts]   = useState([]);
  const [form, setForm]       = useState({customerId:'',validDays:30,items:[{description:'',qty:1,unitPrice:0,vatRate:5}]});
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

  const load = () => api('GET','/reports/quotations').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/customers').then(setCustomers); api('GET','/products').then(setProducts); },[]);

  function addItem(){setForm({...form,items:[...form.items,{description:'',qty:1,unitPrice:0,vatRate:5}]});}
  function removeItem(i){const items=[...form.items];items.splice(i,1);setForm({...form,items});}
  function updateItem(i,k,v){const items=[...form.items];items[i]={...items[i],[k]:k==='description'?v:parseFloat(v)||0};setForm({...form,items});}
  function pickProduct(i,pid){const p=products.find(x=>x.id===pid);if(!p)return;const items=[...form.items];items[i]={...items[i],description:p.name,unitPrice:p.sellPrice,vatRate:p.vatRate,productId:pid};setForm({...form,items});}

  const subtotal = form.items.reduce((s,it)=>s+it.qty*it.unitPrice,0);
  const vat      = form.items.reduce((s,it)=>s+it.qty*it.unitPrice*(it.vatRate/100),0);

  async function save() {
    try { await api('POST','/reports/quotations',form); setModal(false); load(); }
    catch(e) { alert(e.message); }
  }

  async function convert(id) {
    if (!window.confirm('Convert this quotation to an invoice?')) return;
    try {
      const r = await api('POST',`/reports/quotations/${id}/convert`);
      alert(`Invoice created: ${r.invoiceNumber}`); load();
    } catch(e) { alert(e.message); }
  }

  async function updateStatus(id, status) {
    try { await api('PATCH',`/reports/quotations/${id}/status`,{status}); load(); }
    catch(e) { alert(e.message); }
  }

  const statusColor = {draft:'gray',sent:'blue',accepted:'green',rejected:'red',expired:'red'};

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Quotation</button>
        <span style={{color:'#64748b',fontSize:12}}>{rows.length} quotations</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Number</th><th>Customer</th><th>Date</th><th>Valid Until</th><th>Subtotal</th><th>VAT</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6'}}>{r.number}</td>
            <td>{r.customer?.name}</td>
            <td>{new Date(r.createdAt).toLocaleDateString('en-AE')}</td>
            <td style={{color:r.validUntil&&new Date(r.validUntil)<new Date()&&r.status==='sent'?'#ef4444':'inherit',fontSize:12}}>
              {r.validUntil?new Date(r.validUntil).toLocaleDateString('en-AE'):'—'}
            </td>
            <td>{aed(r.subtotal)}</td>
            <td>{aed(r.vatAmount)}</td>
            <td style={{fontWeight:600}}>{aed(r.total)}</td>
            <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
            <td style={{display:'flex',gap:4,flexWrap:'wrap'}}>
              {r.status==='draft'&&<button className="btn btn-sm btn-ghost" onClick={()=>updateStatus(r.id,'sent')}>Send</button>}
              {r.status==='sent'&&<>
                <button className="btn btn-sm btn-primary" onClick={()=>convert(r.id)}>→ Invoice</button>
                <button className="btn btn-sm btn-ghost" onClick={()=>updateStatus(r.id,'rejected')}>Reject</button>
              </>}
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>

      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:820}}><h2>New Quotation</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Customer</label>
              <select value={form.customerId} onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">Select...</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Valid For (days)</label>
              <select value={form.validDays} onChange={e=>setForm({...form,validDays:parseInt(e.target.value)})}>
                {[7,14,30,45,60,90].map(d=><option key={d} value={d}>{d} days</option>)}
              </select>
            </div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
            <div className="form-group"><label>Terms & Conditions</label><input value={form.terms||''} onChange={e=>setForm({...form,terms:e.target.value})}/></div>
          </div>
          <div className="table-wrap"><table style={{marginBottom:8}}>
            <thead><tr><th>Product</th><th>Description</th><th>Qty</th><th>Unit Price</th><th>VAT%</th><th>Total</th><th></th></tr></thead>
            <tbody>{form.items.map((it,i)=>(
              <tr key={i}>
                <td><select style={{width:120}} onChange={e=>pickProduct(i,e.target.value)}><option value="">Pick...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></td>
                <td><input value={it.description} onChange={e=>updateItem(i,'description',e.target.value)}/></td>
                <td><input type="number" value={it.qty} onChange={e=>updateItem(i,'qty',e.target.value)} style={{width:60}}/></td>
                <td><input type="number" value={it.unitPrice} onChange={e=>updateItem(i,'unitPrice',e.target.value)} style={{width:90}}/></td>
                <td><input type="number" value={it.vatRate} onChange={e=>updateItem(i,'vatRate',e.target.value)} style={{width:50}}/></td>
                <td style={{color:'#14B8A6',whiteSpace:'nowrap'}}>AED {(it.qty*it.unitPrice*(1+it.vatRate/100)).toFixed(2)}</td>
                <td>{form.items.length>1&&<button className="btn btn-danger btn-sm" onClick={()=>removeItem(i)}>×</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          <button className="btn btn-ghost btn-sm" onClick={addItem} style={{marginBottom:14}}>+ Add Line</button>
          <div style={{textAlign:'right',marginBottom:16,fontSize:13,color:'#94a3b8'}}>
            <div>Subtotal: AED {subtotal.toFixed(2)}</div>
            <div>VAT: AED {vat.toFixed(2)}</div>
            <div style={{fontSize:16,fontWeight:700,color:'#fff',marginTop:4}}>Total: AED {(subtotal+vat).toFixed(2)}</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" onClick={save}>Create Quotation</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

// ── Reports Module ────────────────────────────────────────────────────────────
function Reports() {
  const [tab, setTab] = useState('sales');
  const tabs = [['sales','Sales'],['purchases','Purchases'],['stock','Stock'],['employees','HR'],['tax','Tax (VAT)']];
  const COMPS = { sales: SalesReport, purchases: PurchaseReport, stock: StockReport, employees: EmployeeReport, tax: TaxReport };
  const Comp = COMPS[tab] || SalesReport;
  return (
    <div>
      <div className="tabs" style={{flexWrap:'wrap'}}>
        {tabs.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      <Comp/>
    </div>
  );
}

function SalesReport() {
  const now = new Date();
  const [from, setFrom] = useState(`${now.getFullYear()}-01-01`);
  const [to, setTo]     = useState(now.toISOString().split('T')[0]);
  const [data, setData] = useState(null);
  const {result:ai,loading:aiL,run:runAI} = useAI('invoice-summary');
  const load = () => api('GET',`/reports/sales?from=${from}&to=${to}`).then(setData).catch(()=>{});
  useEffect(()=>{ load(); },[from,to]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
        <button className="btn btn-ai btn-sm" onClick={()=>runAI({invoiceId:'summary'})} disabled={aiL}>✦ AI Summary {aiL&&<Spinner/>}</button>
      </div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Revenue</div><div className="value" style={{color:'#14B8A6',fontSize:16}}>{aed(data.summary?.revenue)}</div></div>
        <div className="stat"><div className="label">VAT Collected</div><div className="value" style={{color:'#F59E0B',fontSize:16}}>{aed(data.summary?.vat)}</div></div>
        <div className="stat"><div className="label">Collected</div><div className="value" style={{color:'#22c55e',fontSize:16}}>{aed(data.summary?.collected)}</div></div>
        <div className="stat"><div className="label">Invoices</div><div className="value">{data.summary?.count||0}</div></div>
      </div>
      <AIBox text={ai} loading={aiL}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginTop:16}}>
        <div className="card"><h3>Monthly Breakdown</h3>
          {(data.monthly||[]).map(m=>(
            <div key={m.period} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:3}}>
                <span style={{color:'#e2e8f0'}}>{m.period}</span>
                <span style={{color:'#14B8A6',fontWeight:600}}>{aed(m.revenue)}</span>
              </div>
              <div style={{height:4,background:'#1e293b',borderRadius:2}}>
                <div style={{width:`${data.summary?.revenue>0?(m.revenue/data.summary.revenue*100):0}%`,height:'100%',background:'#14B8A6',borderRadius:2}}/>
              </div>
            </div>
          ))}
        </div>
        <div className="card"><h3>Top Customers</h3>
          {(data.topCustomers||[]).map((c,i)=>(
            <div key={i} className="stat-mini">
              <span style={{fontSize:13}}>{c.name}</span>
              <span style={{color:'#22c55e',fontWeight:600}}>{aed(c.total)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PurchaseReport() {
  const now = new Date();
  const [from, setFrom] = useState(`${now.getFullYear()}-01-01`);
  const [to, setTo]     = useState(now.toISOString().split('T')[0]);
  const [data, setData] = useState(null);
  const load = () => api('GET',`/reports/purchases?from=${from}&to=${to}`).then(setData).catch(()=>{});
  useEffect(()=>{ load(); },[from,to]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
      </div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Total Purchases</div><div className="value" style={{color:'#ef4444',fontSize:16}}>{aed(data.summary?.purchases)}</div></div>
        <div className="stat"><div className="label">VAT Paid</div><div className="value" style={{color:'#F59E0B',fontSize:16}}>{aed(data.summary?.vat)}</div></div>
        <div className="stat"><div className="label">Bills</div><div className="value">{data.summary?.count||0}</div></div>
      </div>
      <div className="card"><h3>Top Suppliers</h3>
        {(data.topSuppliers||[]).map((s,i)=>(
          <div key={i} className="stat-mini">
            <span style={{fontSize:13}}>{s.name}</span>
            <span style={{color:'#ef4444',fontWeight:600}}>{aed(s.total)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StockReport() {
  const [data, setData] = useState(null);
  useEffect(()=>{ api('GET','/reports/stock').then(setData).catch(()=>{}); },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Total Products</div><div className="value">{data.totals?.total||0}</div></div>
        <div className="stat"><div className="label">Low Stock</div><div className="value" style={{color:'#ef4444'}}>{data.totals?.lowStock||0}</div></div>
        <div className="stat"><div className="label">Cost Value</div><div className="value" style={{color:'#F59E0B',fontSize:15}}>{aed(data.totals?.costValue)}</div></div>
        <div className="stat"><div className="label">Sell Value</div><div className="value" style={{color:'#22c55e',fontSize:15}}>{aed(data.totals?.sellValue)}</div></div>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Stock</th><th>Cost Price</th><th>Sell Price</th><th>Margin</th><th>Stock Value</th><th>Status</th></tr></thead>
        <tbody>{(data.products||[]).map(p=>{
          const margin = p.sellPrice>0?((p.sellPrice-p.costPrice)/p.sellPrice*100).toFixed(1):0;
          return <tr key={p.id}>
            <td style={{color:'#14B8A6',fontSize:11}}>{p.code}</td>
            <td style={{fontWeight:500}}>{p.name}</td>
            <td>{p.category}</td>
            <td style={{color:p.stock<=p.minStock?'#ef4444':'#22c55e',fontWeight:600}}>{p.stock} {p.unit}</td>
            <td>{aed(p.costPrice)}</td>
            <td>{aed(p.sellPrice)}</td>
            <td style={{color:margin>30?'#22c55e':margin>15?'#f59e0b':'#ef4444'}}>{margin}%</td>
            <td>{aed(p.stock*p.costPrice)}</td>
            <td>{p.stock<=p.minStock?<span className="badge badge-red">Low</span>:<span className="badge badge-green">OK</span>}</td>
          </tr>;
        })}</tbody>
      </table></div></div>
    </div>
  );
}

function EmployeeReport() {
  const [data, setData] = useState(null);
  useEffect(()=>{ api('GET','/reports/employees').then(setData).catch(()=>{}); },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Total Employees</div><div className="value">{data.employees?.length||0}</div></div>
        <div className="stat"><div className="label">Total Payroll</div><div className="value" style={{color:'#ef4444',fontSize:15}}>{aed(data.payrollTotals?.totalPayroll)}</div></div>
        <div className="stat"><div className="label">Expiring Docs</div><div className="value" style={{color:'#f59e0b'}}>{data.expiringDocs?.length||0}</div></div>
        <div className="stat"><div className="label">Departments</div><div className="value">{data.byDept?.length||0}</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h3>By Department</h3>
          {(data.byDept||[]).map(d=>(
            <div key={d.department||'Other'} className="stat-mini">
              <span style={{fontSize:13}}>{d.department||'Other'} <span style={{color:'#64748b'}}>({d.count})</span></span>
              <span style={{color:'#ef4444',fontWeight:600}}>{aed(d.payroll)}/mo</span>
            </div>
          ))}
        </div>
        <div className="card"><h3>By Nationality</h3>
          {(data.byNationality||[]).map(n=>(
            <div key={n.nationality||'Unknown'} className="stat-mini">
              <span style={{fontSize:13}}>{n.nationality||'Unknown'}</span>
              <span style={{fontWeight:600}}>{n.count}</span>
            </div>
          ))}
        </div>
      </div>
      {(data.expiringDocs||[]).length > 0 && (
        <div className="card"><h3 style={{color:'#ef4444',marginBottom:12}}>⚠ Expiring Documents</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Employee</th><th>Visa Expiry</th><th>Passport Expiry</th><th>Emirates ID</th><th>Labour Card</th></tr></thead>
            <tbody>{data.expiringDocs.map(e=>(
              <tr key={e.id}>
                <td style={{fontWeight:500}}>{e.name}</td>
                <td style={{color:e.visaExpiry?'#ef4444':'#64748b',fontSize:12}}>{e.visaExpiry?new Date(e.visaExpiry).toLocaleDateString('en-AE'):'—'}</td>
                <td style={{color:e.passportExpiry?'#ef4444':'#64748b',fontSize:12}}>{e.passportExpiry?new Date(e.passportExpiry).toLocaleDateString('en-AE'):'—'}</td>
                <td style={{color:e.emiratesExpiry?'#ef4444':'#64748b',fontSize:12}}>{e.emiratesExpiry?new Date(e.emiratesExpiry).toLocaleDateString('en-AE'):'—'}</td>
                <td style={{color:e.labourExpiry?'#ef4444':'#64748b',fontSize:12}}>{e.labourExpiry?new Date(e.labourExpiry).toLocaleDateString('en-AE'):'—'}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      )}
    </div>
  );
}

// ── Company Settings ──────────────────────────────────────────────────────────
// ── HR Advanced Module ────────────────────────────────────────────────────────
function HRModule() {
  const [tab, setTab] = useState('overview');
  const tabs = [['overview','Overview'],['attendance','Attendance'],['leaves','Leaves'],['kpi','KPI'],['training','Training'],['payslip','Payslips'],['gratuity','Gratuity']];
  const COMPS = { overview:HROverview, attendance:Attendance, leaves:LeaveManagement, kpi:KPITracker, training:TrainingModule, payslip:PayslipModule, gratuity:GratuityCalc };
  const Comp = COMPS[tab] || HROverview;
  return (
    <div>
      <div className="tabs" style={{flexWrap:'wrap'}}>
        {tabs.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      <Comp/>
    </div>
  );
}

function HROverview() {
  const [data, setData] = useState(null);
  useEffect(()=>{ api('GET','/hr-advanced/summary').then(setData).catch(()=>{}); },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="stat-grid">
        {[
          {l:'Total Employees', v:data.employees,       c:'#2563eb'},
          {l:'Present Today',   v:data.presentToday,    c:'#16a34a'},
          {l:'On Leave',        v:data.onLeave,         c:'#c2410c'},
          {l:'Pending Leaves',  v:data.pendingLeaves,   c:'#d97706'},
          {l:'Monthly Payroll', v:aed(data.monthlyPayroll), c:'#dc2626'},
          {l:'Total Overtime',  v:`${(data.totalOvertime||0).toFixed(1)}h`, c:'#7c3aed'},
        ].map((s,i)=><div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c,fontSize:18}}>{s.v}</div></div>)}
      </div>
      <div className="card"><h3>Headcount by Department</h3>
        {(data.byDept||[]).map(d=>(
          <div key={d.department||'Other'} style={{marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:3}}>
              <span style={{fontWeight:500}}>{d.department||'General'}</span>
              <span style={{color:'#2563eb',fontWeight:600}}>{d.n} staff</span>
            </div>
            <div style={{height:6,background:'#f1f5f9',borderRadius:3}}>
              <div style={{width:`${data.employees>0?(d.n/data.employees*100):0}%`,height:'100%',background:'#14B8A6',borderRadius:3}}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Attendance() {
  const now = new Date();
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`);
  const [rows, setRows]   = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({ status:'present', date: now.toISOString().split('T')[0] });
  const [loading, setLoading] = useState(false);

  const load = () => api('GET',`/hr-advanced/attendance?month=${month}`).then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmployees); },[month]);

  async function bulkGenerate() {
    setLoading(true);
    try { const r = await api('POST','/hr-advanced/attendance/bulk',{month}); alert(`Generated ${r.count} attendance records`); load(); }
    catch(e) { alert(e.message); }
    setLoading(false);
  }

  async function save() {
    try { await api('POST','/hr-advanced/attendance',form); setModal(false); load(); }
    catch(e) { alert(e.message); }
  }

  const statusColors = { present:'green', absent:'red', late:'yellow', halfday:'blue', holiday:'gray' };
  const presentCount = rows.filter(r=>r.status==='present').length;
  const absentCount  = rows.filter(r=>r.status==='absent').length;
  const totalOT = rows.reduce((s,r)=>s+(r.overtime||0),0);

  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Present</div><div className="value" style={{color:'#16a34a'}}>{presentCount}</div></div>
        <div className="stat"><div className="label">Absent</div><div className="value" style={{color:'#dc2626'}}>{absentCount}</div></div>
        <div className="stat"><div className="label">Total OT Hours</div><div className="value" style={{color:'#7c3aed'}}>{totalOT.toFixed(1)}h</div></div>
        <div className="stat"><div className="label">Records</div><div className="value">{rows.length}</div></div>
      </div>
      <div className="toolbar">
        <div className="form-group"><label>Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Mark Attendance</button>
        <button className="btn btn-ghost" onClick={bulkGenerate} disabled={loading}>{loading?'Generating...':'Auto-Generate Month'}</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Employee</th><th>Department</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>OT</th><th>Status</th></tr></thead>
        <tbody>{rows.slice(0,100).map(r=>(
          <tr key={r.id}>
            <td style={{fontSize:12}}>{new Date(r.date).toLocaleDateString('en-AE')}</td>
            <td style={{fontWeight:500}}>{r.empName}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.department}</td>
            <td style={{fontSize:12}}>{r.checkIn||'—'}</td>
            <td style={{fontSize:12}}>{r.checkOut||'—'}</td>
            <td style={{color:'#0f766e'}}>{r.hoursWorked?`${r.hoursWorked}h`:'—'}</td>
            <td style={{color:r.overtime>0?'#7c3aed':'#94a3b8'}}>{r.overtime>0?`${r.overtime}h`:'—'}</td>
            <td><span className={`badge badge-${statusColors[r.status]||'gray'}`}>{r.status}</span></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Mark Attendance</h2>
          <div className="form-grid">
            <div className="form-group"><label>Employee</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">Select...</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="form-group"><label>Status</label>
              <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                {['present','absent','late','halfday','holiday'].map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Check In</label><input type="time" value={form.checkIn||''} onChange={e=>setForm({...form,checkIn:e.target.value})}/></div>
            <div className="form-group"><label>Check Out</label><input type="time" value={form.checkOut||''} onChange={e=>setForm({...form,checkOut:e.target.value})}/></div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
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

function LeaveManagement() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ type:'annual' });
  const [balanceEmp, setBalanceEmp] = useState('');
  const [balance, setBalance]       = useState(null);

  const load = () => api('GET','/hr-advanced/leaves').then(setLeaves).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmployees); },[]);

  async function save() {
    try { await api('POST','/hr-advanced/leaves',form); setModal(false); setForm({type:'annual'}); load(); }
    catch(e) { alert(e.message); }
  }
  async function updateStatus(id, status) {
    try { await api('PATCH',`/hr-advanced/leaves/${id}`,{status}); load(); }
    catch(e) { alert(e.message); }
  }
  async function checkBalance(empId) {
    if (!empId) return;
    const b = await api('GET',`/hr-advanced/leave-balance/${empId}`).catch(()=>null);
    setBalance(b);
  }

  const LEAVE_TYPES = ['annual','sick','emergency','maternity','unpaid','other'];
  const statusColor = {pending:'yellow',approved:'green',rejected:'red'};

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Apply Leave</button>
        <div className="form-group" style={{marginLeft:'auto'}}>
          <label>Check Balance For</label>
          <select value={balanceEmp} onChange={e=>{ setBalanceEmp(e.target.value); checkBalance(e.target.value); }} style={{width:180}}>
            <option value="">Select employee...</option>
            {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
      </div>
      {balance&&<div className="card">
        <h3>Leave Balance — {employees.find(e=>e.id===balanceEmp)?.name}</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))',gap:12}}>
          {Object.entries(balance).map(([type,b])=>(
            <div key={type} style={{background:'#f8fafc',borderRadius:8,padding:12,textAlign:'center'}}>
              <div style={{fontSize:11,color:'#64748b',textTransform:'capitalize',marginBottom:4}}>{type}</div>
              <div style={{fontSize:20,fontWeight:700,color:b.balance>0?'#16a34a':'#dc2626'}}>{b.balance}</div>
              <div style={{fontSize:11,color:'#94a3b8'}}>{b.used} used / {b.entitlement} total</div>
            </div>
          ))}
        </div>
      </div>}
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{leaves.map(l=>(
          <tr key={l.id}>
            <td style={{fontWeight:500}}>{l.empName}</td>
            <td><span className="badge badge-blue" style={{textTransform:'capitalize'}}>{l.type}</span></td>
            <td style={{fontSize:12}}>{new Date(l.fromDate).toLocaleDateString('en-AE')}</td>
            <td style={{fontSize:12}}>{new Date(l.toDate).toLocaleDateString('en-AE')}</td>
            <td style={{fontWeight:600,color:'#2563eb'}}>{l.days}</td>
            <td style={{fontSize:12,color:'#64748b',maxWidth:150}}>{l.reason}</td>
            <td><span className={`badge badge-${statusColor[l.status]||'gray'}`}>{l.status}</span></td>
            <td style={{display:'flex',gap:4}}>
              {l.status==='pending'&&<>
                <button className="btn btn-sm btn-primary" onClick={()=>updateStatus(l.id,'approved')}>Approve</button>
                <button className="btn btn-sm btn-danger" onClick={()=>updateStatus(l.id,'rejected')}>Reject</button>
              </>}
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Apply Leave</h2>
          <div className="form-grid">
            <div className="form-group"><label>Employee</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">Select...</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Leave Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                {LEAVE_TYPES.map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group"><label>From Date</label><input type="date" value={form.fromDate||''} onChange={e=>setForm({...form,fromDate:e.target.value})}/></div>
            <div className="form-group"><label>To Date</label><input type="date" value={form.toDate||''} onChange={e=>setForm({...form,toDate:e.target.value})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Reason</label><textarea value={form.reason||''} onChange={e=>setForm({...form,reason:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Submit</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function KPITracker() {
  const [kpis, setKpis]       = useState([]);
  const [employees, setEmps]  = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({});
  const [filterEmp, setFilterEmp] = useState('');
  const load = () => api('GET',`/hr-advanced/kpis${filterEmp?`?employeeId=${filterEmp}`:''}`).then(setKpis).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmps); },[filterEmp]);
  async function save() { try { await api('POST','/hr-advanced/kpis',form); setModal(false); setForm({}); load(); } catch(e){alert(e.message);} }
  async function update(id,achieved) { try { await api('PATCH',`/hr-advanced/kpis/${id}`,{achieved}); load(); } catch(e){alert(e.message);} }
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add KPI</button>
        <select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} style={{width:180}}>
          <option value="">All Employees</option>
          {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Employee</th><th>KPI Title</th><th>Target</th><th>Achieved</th><th>Progress</th><th>Period</th><th>Update</th></tr></thead>
        <tbody>{kpis.map(k=>{
          const pct = k.target>0?Math.min(100,(k.achieved/k.target*100)):0;
          return <tr key={k.id}>
            <td style={{fontWeight:500}}>{k.empName}</td>
            <td>{k.title}</td>
            <td>{k.target} {k.unit}</td>
            <td style={{color:pct>=100?'#16a34a':pct>=70?'#d97706':'#dc2626',fontWeight:600}}>{k.achieved} {k.unit}</td>
            <td style={{minWidth:120}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <div style={{flex:1,height:6,background:'#f1f5f9',borderRadius:3}}>
                  <div style={{width:`${pct}%`,height:'100%',background:pct>=100?'#16a34a':pct>=70?'#f59e0b':'#ef4444',borderRadius:3}}/>
                </div>
                <span style={{fontSize:11,color:'#64748b',minWidth:30}}>{pct.toFixed(0)}%</span>
              </div>
            </td>
            <td style={{fontSize:12,color:'#64748b'}}>{k.period}</td>
            <td>
              <input type="number" defaultValue={k.achieved} style={{width:80}} onBlur={e=>update(k.id,parseFloat(e.target.value)||0)}/>
            </td>
          </tr>;
        })}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Add KPI</h2>
          <div className="form-grid">
            <div className="form-group"><label>Employee</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">Select...</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>KPI Title</label><input value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/></div>
            <div className="form-group"><label>Target</label><input type="number" value={form.target||''} onChange={e=>setForm({...form,target:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>Unit</label><input value={form.unit||''} onChange={e=>setForm({...form,unit:e.target.value})} placeholder="e.g. sales, calls, %"/></div>
            <div className="form-group"><label>Period</label><input value={form.period||''} onChange={e=>setForm({...form,period:e.target.value})} placeholder="e.g. Q1-2026, April 2026"/></div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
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

function TrainingModule() {
  const [rows, setRows]       = useState([]);
  const [employees, setEmps]  = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({});
  const load = () => api('GET','/hr-advanced/trainings').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmps); },[]);
  async function save() { try { await api('POST','/hr-advanced/trainings',form); setModal(false); setForm({}); load(); } catch(e){alert(e.message);} }
  async function complete(id) { try { await api('PATCH',`/hr-advanced/trainings/${id}/complete`,{certificate:'Completed'}); load(); } catch(e){alert(e.message);} }
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  const statusColor = {planned:'blue',ongoing:'yellow',completed:'green',cancelled:'red'};
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Training</button>
        <span style={{marginLeft:'auto',fontSize:12,color:'#64748b'}}>Total cost: <strong style={{color:'#dc2626'}}>{aed(rows.reduce((s,r)=>s+r.cost,0))}</strong></span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Title</th><th>Employee</th><th>Provider</th><th>Start</th><th>End</th><th>Cost</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{fontWeight:500}}>{r.title}</td>
            <td>{r.empName||'All'}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.provider}</td>
            <td style={{fontSize:12}}>{r.startDate?new Date(r.startDate).toLocaleDateString('en-AE'):'—'}</td>
            <td style={{fontSize:12}}>{r.endDate?new Date(r.endDate).toLocaleDateString('en-AE'):'—'}</td>
            <td>{aed(r.cost)}</td>
            <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
            <td>{r.status!=='completed'&&<button className="btn btn-sm btn-primary" onClick={()=>complete(r.id)}>Complete</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:520}}><h2>Add Training</h2>
          <div className="form-grid">
            {[['title','Title',true],['provider','Provider/Institution']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
            <div className="form-group"><label>Employee (blank = all)</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">All Employees</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Cost (AED)</label><input type="number" value={form.cost||''} onChange={e=>setForm({...form,cost:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>Start Date</label><input type="date" value={form.startDate||''} onChange={e=>setForm({...form,startDate:e.target.value})}/></div>
            <div className="form-group"><label>End Date</label><input type="date" value={form.endDate||''} onChange={e=>setForm({...form,endDate:e.target.value})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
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

function PayslipModule() {
  const [employees, setEmps] = useState([]);
  const [month, setMonth]    = useState(`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}`);
  const [slips, setSlips]    = useState([]);
  const [viewing, setViewing]= useState(null);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

  useEffect(()=>{ api('GET','/employees').then(setEmps); },[]);

  async function loadSalaries() {
    const rows = await api('GET',`/salary/${month}`).catch(()=>[]);
    setSlips(rows);
  }
  useEffect(()=>{ loadSalaries(); },[month]);

  async function generateSlip(salaryId) {
    try { const d = await api('POST',`/hr-advanced/payslip/${salaryId}`); setViewing(d); }
    catch(e) { alert(e.message); }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
      </div>
      {viewing && (
        <div className="card" style={{borderColor:'#14B8A6',marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <h3 style={{margin:0}}>Payslip — {viewing.employee?.name}</h3>
            <button className="btn btn-ghost btn-sm" onClick={()=>setViewing(null)}>Close</button>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <div>
              <div style={{fontSize:13,color:'#64748b',marginBottom:8,fontWeight:600}}>Employee Details</div>
              {[['Name',viewing.employee?.name],['Emp No',viewing.employee?.empNo],['Department',viewing.employee?.department],['Designation',viewing.employee?.designation],['Month',viewing.salary?.month]].map(([l,v])=>(
                <div className="stat-mini" key={l}><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontSize:13}}>{v||'—'}</span></div>
              ))}
            </div>
            <div>
              <div style={{fontSize:13,color:'#64748b',marginBottom:8,fontWeight:600}}>Salary Breakdown</div>
              {[['Basic Salary',viewing.salary?.basicSalary,'#16a34a'],['Housing Allow.',viewing.salary?.housing,'#16a34a'],['Transport Allow.',viewing.salary?.transport,'#16a34a'],['Other Allow.',viewing.salary?.otherAllow,'#16a34a'],['Overtime',viewing.salary?.otAmount,'#2563eb'],['Deductions',-(viewing.salary?.deductions||0),'#dc2626']].map(([l,v,c])=>(
                <div className="stat-mini" key={l}>
                  <span style={{color:'#64748b',fontSize:12}}>{l}</span>
                  <span style={{color:c,fontSize:13,fontWeight:500}}>{aed(Math.abs(v||0))}</span>
                </div>
              ))}
              <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',fontWeight:700,fontSize:14}}>
                <span>Net Salary</span>
                <span style={{color:'#16a34a'}}>{aed(viewing.salary?.netSalary)}</span>
              </div>
            </div>
          </div>
          <div style={{marginTop:12,fontSize:11,color:'#94a3b8',textAlign:'center'}}>
            Generated by {viewing.company?.companyName||'DdotsMedia ERP'} • {new Date().toLocaleDateString('en-AE')}
          </div>
        </div>
      )}
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Emp #</th><th>Name</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Payslip</th></tr></thead>
        <tbody>{slips.map(s=>(
          <tr key={s.id}>
            <td style={{color:'#14B8A6'}}>{s.employee?.empNo}</td>
            <td style={{fontWeight:500}}>{s.employee?.name}</td>
            <td>{aed(s.basicSalary)}</td>
            <td style={{color:'#16a34a'}}>{aed((s.housing||0)+(s.transport||0)+(s.otherAllow||0))}</td>
            <td style={{color:'#dc2626'}}>{aed(s.deductions||0)}</td>
            <td style={{fontWeight:700,color:'#16a34a'}}>{aed(s.netSalary)}</td>
            <td><span className={`badge badge-${s.status==='approved'?'green':s.status==='paid'?'teal':'yellow'}`}>{s.status}</span></td>
            <td><button className="btn btn-sm btn-primary" onClick={()=>generateSlip(s.id)}>View Slip</button></td>
          </tr>
        ))}
        {slips.length===0&&<tr><td colSpan={8} className="empty">No salary data. Generate from Salary/WPS module first.</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  );
}

function GratuityCalc() {
  const [employees, setEmps] = useState([]);
  const [selected, setSelected] = useState('');
  const [data, setData]      = useState(null);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

  useEffect(()=>{ api('GET','/employees').then(setEmps); },[]);
  useEffect(()=>{
    if (selected) api('GET',`/hr-advanced/gratuity/${selected}`).then(setData).catch(()=>{});
    else setData(null);
  },[selected]);

  const emp = employees.find(e=>e.id===selected);

  return (
    <div>
      <div className="card" style={{maxWidth:500}}>
        <h3>End of Service Gratuity Calculator</h3>
        <div style={{fontSize:12,color:'#64748b',marginBottom:16}}>Based on UAE Labour Law (Federal Law No. 33 of 2021)</div>
        <div className="form-group" style={{marginBottom:16}}><label>Select Employee</label>
          <select value={selected} onChange={e=>setSelected(e.target.value)}>
            <option value="">Select employee...</option>
            {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        {data&&emp&&<>
          <div style={{background:'#f8fafc',borderRadius:8,padding:16}}>
            <div className="stat-mini"><span style={{color:'#64748b'}}>Employee</span><span style={{fontWeight:600}}>{emp.name}</span></div>
            <div className="stat-mini"><span style={{color:'#64748b'}}>Years of Service</span><span style={{fontWeight:600,color:'#2563eb'}}>{data.years} years</span></div>
            <div className="stat-mini"><span style={{color:'#64748b'}}>Basic Salary</span><span>{aed(emp.basicSalary)}/month</span></div>
            <div className="stat-mini"><span style={{color:'#64748b'}}>Daily Rate</span><span>{aed(data.dailySalary)}/day</span></div>
            <div style={{borderTop:'2px solid #e2e8f0',marginTop:12,paddingTop:12,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontWeight:700,fontSize:14}}>Estimated Gratuity</span>
              <span style={{fontWeight:700,fontSize:20,color:'#16a34a'}}>{aed(data.gratuity)}</span>
            </div>
          </div>
          <div style={{marginTop:12,fontSize:12,color:'#94a3b8'}}>
            * Based on basic salary only. Up to 21 days/year for first 5 years, 30 days/year thereafter. Capped at 2 years total salary.
          </div>
        </>}
        {data&&data.years<1&&<div className="alert alert-yellow" style={{marginTop:12}}>Employee has less than 1 year of service. No gratuity applicable under UAE law.</div>}
      </div>
    </div>
  );
}

// ── Inventory Module ──────────────────────────────────────────────────────────
function InventoryModule() {
  const [tab, setTab] = useState('overview');
  const tabs = [['overview','Overview'],['movements','Stock Movements'],['grn','GRN'],['adjustments','Adjustments'],['forecast','Forecast'],['warehouses','Warehouses']];
  const COMPS = { overview:InvOverview, movements:StockMovements, grn:GRNModule, adjustments:StockAdjustments, forecast:DemandForecast, warehouses:Warehouses };
  const Comp = COMPS[tab] || InvOverview;
  return (
    <div>
      <div className="tabs" style={{flexWrap:'wrap'}}>
        {tabs.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      <Comp/>
    </div>
  );
}

function InvOverview() {
  const [data, setData] = useState(null);
  const {result:ai,loading:aiL,run:runAI} = useAI('pricing-advice');
  useEffect(()=>{ api('GET','/inventory/summary').then(setData).catch(()=>{}); },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  if (!data) return <div className="empty">Loading...</div>;
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        <div className="stat"><div className="label">Total Products</div><div className="value" style={{color:'#2563eb'}}>{data.totals?.total||0}</div></div>
        <div className="stat"><div className="label">Low Stock</div><div className="value" style={{color:'#dc2626'}}>{data.totals?.lowStock||0}</div></div>
        <div className="stat"><div className="label">Out of Stock</div><div className="value" style={{color:'#dc2626'}}>{data.totals?.outOfStock||0}</div></div>
        <div className="stat"><div className="label">Stock Value</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(data.totals?.costValue)}</div></div>
      </div>
      {(data.totals?.lowStock||0)>0 && <div className="alert alert-yellow">⚠ {data.totals.lowStock} product(s) are at or below minimum stock level.</div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h3>By Category</h3>
          {(data.categories||[]).map(c=>(
            <div key={c.category||'Other'} className="stat-mini">
              <span style={{fontSize:13}}>{c.category||'Other'} <span style={{color:'#94a3b8'}}>({c.count} items)</span></span>
              <span style={{color:'#16a34a',fontWeight:600}}>{aed(c.value)}</span>
            </div>
          ))}
        </div>
        <div className="card"><h3>Low Stock Alerts</h3>
          {(data.lowStockItems||[]).map(p=>(
            <div key={p.id} className="stat-mini">
              <span style={{fontSize:13}}>{p.name}</span>
              <span style={{color:'#dc2626',fontWeight:600}}>{p.stock} {p.unit} <span style={{color:'#94a3b8',fontSize:11}}>(min: {p.minStock})</span></span>
            </div>
          ))}
          {(data.lowStockItems||[]).length===0&&<div style={{color:'#94a3b8',fontSize:13}}>All stock levels OK ✓</div>}
        </div>
      </div>
      <div className="card"><h3>Recent Stock Movements</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Qty</th><th>Balance After</th><th>Reference</th></tr></thead>
          <tbody>{(data.recentMovements||[]).map(m=>(
            <tr key={m.id}>
              <td style={{fontSize:12}}>{new Date(m.createdAt).toLocaleDateString('en-AE')}</td>
              <td style={{fontWeight:500}}>{m.productName}</td>
              <td><span className={`badge badge-${m.type==='in'?'green':m.type==='out'?'red':'yellow'}`}>{m.type}</span></td>
              <td style={{fontWeight:600}}>{m.qty}</td>
              <td>{m.balanceAfter}</td>
              <td style={{fontSize:12,color:'#64748b'}}>{m.reference||'—'}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  );
}

function StockMovements() {
  const [rows, setRows]     = useState([]);
  const [products, setProds]= useState([]);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ type:'in' });
  const load = () => api('GET','/inventory/movements').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/products').then(setProds); },[]);
  async function save() { try { await api('POST','/inventory/movements',{...form,qty:parseFloat(form.qty)||0}); setModal(false); setForm({type:'in'}); load(); } catch(e){alert(e.message);} }
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Record Movement</button>
        <span style={{color:'#64748b',fontSize:12}}>{rows.length} movements</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Qty</th><th>Before</th><th>After</th><th>Reference</th><th>By</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{fontSize:12}}>{new Date(r.createdAt).toLocaleDateString('en-AE')}</td>
            <td style={{fontWeight:500}}>{r.productName}</td>
            <td><span className={`badge badge-${r.type==='in'?'green':r.type==='out'?'red':'yellow'}`}>{r.type}</span></td>
            <td style={{fontWeight:600,color:r.type==='in'?'#16a34a':'#dc2626'}}>{r.type==='in'?'+':'-'}{r.qty}</td>
            <td style={{color:'#64748b'}}>{r.balanceBefore}</td>
            <td style={{fontWeight:600}}>{r.balanceAfter}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.reference||'—'}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.createdBy||'—'}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Record Stock Movement</h2>
          <div className="form-grid">
            <div className="form-group"><label>Product</label>
              <select value={form.productId||''} onChange={e=>setForm({...form,productId:e.target.value})}>
                <option value="">Select...</option>
                {products.map(p=><option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
              </select>
            </div>
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
              </select>
            </div>
            <div className="form-group"><label>Quantity</label><input type="number" value={form.qty||''} onChange={e=>setForm({...form,qty:e.target.value})}/></div>
            <div className="form-group"><label>Reference</label><input value={form.reference||''} onChange={e=>setForm({...form,reference:e.target.value})}/></div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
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

function GRNModule() {
  const [rows, setRows]       = useState([]);
  const [suppliers, setSupps] = useState([]);
  const [products, setProds]  = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ items:[{productId:'',description:'',qty:0,unitPrice:0}] });
  const load = () => api('GET','/inventory/grn').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/suppliers').then(setSupps); api('GET','/products').then(setProds); },[]);
  function addItem(){setForm({...form,items:[...form.items,{productId:'',description:'',qty:0,unitPrice:0}]});}
  function updateItem(i,k,v){const items=[...form.items];items[i]={...items[i],[k]:v};setForm({...form,items});}
  async function save(){try{await api('POST','/inventory/grn',form);setModal(false);setForm({items:[{productId:'',description:'',qty:0,unitPrice:0}]});load();}catch(e){alert(e.message);}}
  async function receive(id){try{await api('PATCH',`/inventory/grn/${id}/receive`);alert('Stock updated!');load();}catch(e){alert(e.message);}}
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New GRN</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>GRN #</th><th>Supplier</th><th>Date</th><th>Items</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td>{r.supplierName||'—'}</td>
            <td style={{fontSize:12}}>{new Date(r.createdAt).toLocaleDateString('en-AE')}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{JSON.parse(r.items||'[]').length} items</td>
            <td><span className={`badge badge-${r.status==='received'?'green':'yellow'}`}>{r.status}</span></td>
            <td>{r.status==='draft'&&<button className="btn btn-sm btn-primary" onClick={()=>receive(r.id)}>Receive Stock</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:700}}><h2>New GRN</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Supplier</label>
              <select value={form.supplierId||''} onChange={e=>setForm({...form,supplierId:e.target.value})}>
                <option value="">Select...</option>
                {suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
          </div>
          <table style={{marginBottom:8}}><thead><tr><th>Product</th><th>Description</th><th>Qty</th><th>Unit Price</th></tr></thead>
          <tbody>{form.items.map((it,i)=>(
            <tr key={i}>
              <td><select style={{width:150}} value={it.productId||''} onChange={e=>{const p=products.find(x=>x.id===e.target.value);updateItem(i,'productId',e.target.value);if(p)updateItem(i,'description',p.name);}}>
                <option value="">Select...</option>
                {products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
              </select></td>
              <td><input value={it.description||''} onChange={e=>updateItem(i,'description',e.target.value)}/></td>
              <td><input type="number" value={it.qty||''} onChange={e=>updateItem(i,'qty',parseFloat(e.target.value)||0)} style={{width:70}}/></td>
              <td><input type="number" value={it.unitPrice||''} onChange={e=>updateItem(i,'unitPrice',parseFloat(e.target.value)||0)} style={{width:90}}/></td>
            </tr>
          ))}</tbody></table>
          <button className="btn btn-ghost btn-sm" onClick={addItem} style={{marginBottom:14}}>+ Add Line</button>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" onClick={save}>Create GRN</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function StockAdjustments() {
  const [rows, setRows]    = useState([]);
  const [products, setProds]= useState([]);
  const [modal, setModal]  = useState(false);
  const [form, setForm]    = useState({ reason:'cycle count', items:[] });
  const load = () => api('GET','/inventory/adjustments').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/products').then(p=>{ setProds(p); setForm(f=>({...f,items:p.map(x=>({productId:x.id,name:x.name,currentQty:x.stock,newQty:x.stock}))})); }); },[]);
  async function save(){try{await api('POST','/inventory/adjustments',form);setModal(false);load();}catch(e){alert(e.message);}}
  async function apply(id){try{await api('PATCH',`/inventory/adjustments/${id}/apply`);alert('Stock adjusted!');load();}catch(e){alert(e.message);}}
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Adjustment</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Number</th><th>Reason</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td>{r.reason}</td>
            <td style={{fontSize:12}}>{new Date(r.createdAt).toLocaleDateString('en-AE')}</td>
            <td><span className={`badge badge-${r.status==='applied'?'green':'yellow'}`}>{r.status}</span></td>
            <td>{r.status==='draft'&&<button className="btn btn-sm btn-primary" onClick={()=>apply(r.id)}>Apply</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:700}}><h2>Stock Adjustment</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Reason</label>
              <select value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}>
                {['cycle count','damage write-off','theft','expired stock','correction','opening stock'].map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="table-wrap"><table><thead><tr><th>Product</th><th>Current Qty</th><th>New Qty</th><th>Difference</th></tr></thead>
          <tbody>{form.items.map((it,i)=>(
            <tr key={i}>
              <td style={{fontSize:13}}>{it.name}</td>
              <td style={{color:'#64748b'}}>{it.currentQty}</td>
              <td><input type="number" value={it.newQty} onChange={e=>{const items=[...form.items];items[i]={...items[i],newQty:parseFloat(e.target.value)||0};setForm({...form,items});}} style={{width:80}}/></td>
              <td style={{color:it.newQty>it.currentQty?'#16a34a':it.newQty<it.currentQty?'#dc2626':'#94a3b8',fontWeight:600}}>
                {it.newQty-it.currentQty>0?'+':''}{it.newQty-it.currentQty}
              </td>
            </tr>
          ))}</tbody></table></div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Save Draft</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function DemandForecast() {
  const [products, setProds] = useState([]);
  const [selected, setSelected] = useState('');
  const [data, setData]      = useState(null);
  useEffect(()=>{ api('GET','/products').then(setProds); },[]);
  useEffect(()=>{
    if (selected) api('GET',`/inventory/forecast/${selected}`).then(setData).catch(()=>{});
    else setData(null);
  },[selected]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  return (
    <div>
      <div className="form-group" style={{marginBottom:16,maxWidth:300}}>
        <label>Select Product</label>
        <select value={selected} onChange={e=>setSelected(e.target.value)}>
          <option value="">Choose product...</option>
          {products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      {data&&<>
        <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
          <div className="stat"><div className="label">Current Stock</div><div className="value" style={{color:data.product?.stock<=data.product?.minStock?'#dc2626':'#16a34a'}}>{data.product?.stock} {data.product?.unit}</div></div>
          <div className="stat"><div className="label">Monthly Avg Usage</div><div className="value" style={{color:'#2563eb'}}>{data.monthlyAvg?.toFixed(1)} {data.product?.unit}</div></div>
          <div className="stat"><div className="label">Suggested Reorder</div><div className="value" style={{color:'#d97706'}}>{data.suggestedReorder} {data.product?.unit}</div></div>
          <div className="stat"><div className="label">Reorder Value</div><div className="value" style={{color:'#7c3aed',fontSize:15}}>{aed((data.suggestedReorder||0)*(data.product?.costPrice||0))}</div></div>
        </div>
        {data.history?.length>0?(
          <div className="card"><h3>Usage History (Last 6 Months)</h3>
            {data.history.map(h=>(
              <div key={h.month} style={{marginBottom:10}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:3}}>
                  <span>{h.month}</span>
                  <span style={{fontWeight:600}}>{h.qty} {data.product?.unit}</span>
                </div>
                <div style={{height:6,background:'#f1f5f9',borderRadius:3}}>
                  <div style={{width:`${data.monthlyAvg>0?(h.qty/data.monthlyAvg*100):0}%`,maxWidth:'100%',height:'100%',background:'#14B8A6',borderRadius:3}}/>
                </div>
              </div>
            ))}
          </div>
        ):(
          <div className="alert alert-yellow">No stock-out history found. Start recording stock movements to enable forecasting.</div>
        )}
      </>}
    </div>
  );
}

function Warehouses() {
  const [rows, setRows]  = useState([]);
  const [modal, setModal]= useState(false);
  const [form, setForm]  = useState({});
  const load = () => api('GET','/inventory/warehouses').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  async function save(){try{await api('POST','/inventory/warehouses',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Warehouse</button></div>
      {rows.length===0&&<div className="alert alert-blue">No warehouses added yet. Add your first warehouse to track multi-location stock.</div>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:16}}>
        {rows.map(w=>(
          <div key={w.id} className="card">
            <div style={{fontWeight:700,fontSize:15,color:'#1e293b',marginBottom:6}}>{w.name}</div>
            <div style={{fontSize:13,color:'#64748b',marginBottom:4}}>📍 {w.location||'Location not set'}</div>
            <div style={{fontSize:13,color:'#64748b'}}>👤 {w.manager||'No manager assigned'}</div>
          </div>
        ))}
      </div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Add Warehouse</h2>
          <div className="form-grid">
            {[['name','Warehouse Name',true],['location','Location/Address'],['manager','Manager Name']].map(([k,l,req])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} required={req}/></div>
            ))}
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

// ── Warehouse Module ──────────────────────────────────────────────────────────
function WarehouseModule() {
  const [tab, setTab] = useState('deliveries');
  const tabs = [['deliveries','Delivery Orders'],['picklists','Pick Lists']];
  const COMPS = { deliveries:DeliveryOrders, picklists:PickLists };
  const Comp = COMPS[tab] || DeliveryOrders;
  return (
    <div>
      <div className="tabs">
        {tabs.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
      </div>
      <Comp/>
    </div>
  );
}

function DeliveryOrders() {
  const [rows, setRows]       = useState([]);
  const [customers, setCusts] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({});
  const load = () => api('GET','/warehouse/deliveries').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/customers').then(setCusts); },[]);
  async function save(){try{await api('POST','/warehouse/deliveries',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  async function updateStatus(id,status){try{await api('PATCH',`/warehouse/deliveries/${id}/status`,{status});load();}catch(e){alert(e.message);}}
  const statusColor={pending:'yellow',dispatched:'blue',delivered:'green',cancelled:'red'};
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Delivery Order</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>DO #</th><th>Customer</th><th>Expected Date</th><th>Driver</th><th>Vehicle</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td>{r.customerName||'—'}</td>
            <td style={{fontSize:12}}>{r.expectedDate?new Date(r.expectedDate).toLocaleDateString('en-AE'):'—'}</td>
            <td>{r.driver||'—'}</td>
            <td>{r.vehicle||'—'}</td>
            <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
            <td style={{display:'flex',gap:4}}>
              {r.status==='pending'&&<button className="btn btn-sm btn-primary" onClick={()=>updateStatus(r.id,'dispatched')}>Dispatch</button>}
              {r.status==='dispatched'&&<button className="btn btn-sm btn-primary" onClick={()=>updateStatus(r.id,'delivered')}>Delivered</button>}
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>New Delivery Order</h2>
          <div className="form-grid">
            <div className="form-group"><label>Customer</label>
              <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">Select...</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {[['expectedDate','Expected Delivery Date','date'],['driver','Driver Name','text'],['vehicle','Vehicle/Plate No','text']].map(([k,l,t])=>(
              <div className="form-group" key={k}><label>{l}</label><input type={t} value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><textarea value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Create</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function PickLists() {
  const [rows, setRows]  = useState([]);
  const [modal, setModal]= useState(false);
  const [form, setForm]  = useState({items:[]});
  const load = () => api('GET','/warehouse/picklists').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  async function save(){try{await api('POST','/warehouse/picklists',form);setModal(false);load();}catch(e){alert(e.message);}}
  async function complete(id){try{await api('PATCH',`/warehouse/picklists/${id}/complete`);load();}catch(e){alert(e.message);}}
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Create Pick List</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Pick # </th><th>Order Ref</th><th>Items</th><th>Picked By</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td style={{fontSize:12}}>{r.orderId||'—'}</td>
            <td style={{fontSize:12}}>{JSON.parse(r.items||'[]').length} items</td>
            <td style={{fontSize:12}}>{r.pickedBy||'—'}</td>
            <td><span className={`badge badge-${r.status==='completed'?'green':'yellow'}`}>{r.status}</span></td>
            <td>{r.status!=='completed'&&<button className="btn btn-sm btn-primary" onClick={()=>complete(r.id)}>Mark Complete</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Create Pick List</h2>
          <div className="form-group" style={{marginBottom:16}}><label>Order Reference</label><input value={form.orderId||''} onChange={e=>setForm({...form,orderId:e.target.value})}/></div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" onClick={save}>Create</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}


// ── Notification Bell Component ───────────────────────────────────────────────
function NotificationBell() {
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen]     = useState(false);
  const unread = notifs.filter(n => !n.read).length;

  useEffect(() => {
    api('GET','/notifications').then(setNotifs).catch(()=>{});
    api('POST','/notifications/auto-check').catch(()=>{});
    const interval = setInterval(()=>{ api('POST','/notifications/auto-check').catch(()=>{}); api('GET','/notifications').then(setNotifs).catch(()=>{}); }, 60000);
    return ()=>clearInterval(interval);
  },[]);

  async function markAllRead() {
    await api('POST','/notifications/mark-read').catch(()=>{});
    setNotifs(n=>n.map(x=>({...x,read:1})));
  }

  const typeColor = { error:'#dc2626', warning:'#d97706', info:'#2563eb', success:'#16a34a' };
  const typeIcon  = { error:'🔴', warning:'🟡', info:'🔵', success:'🟢' };

  return (
    <div style={{position:'relative'}}>
      <button onClick={()=>setOpen(!open)} style={{background:'none',border:'none',cursor:'pointer',padding:'4px 8px',borderRadius:6,position:'relative',display:'flex',alignItems:'center'}}>
        <span style={{fontSize:18}}>🔔</span>
        {unread>0&&<span style={{position:'absolute',top:0,right:0,background:'#dc2626',color:'#fff',borderRadius:'50%',width:16,height:16,fontSize:10,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>{unread>9?'9+':unread}</span>}
      </button>
      {open&&<div style={{position:'absolute',right:0,top:'100%',width:320,background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,.12)',zIndex:999,maxHeight:400,overflowY:'auto'}}>
        <div style={{padding:'12px 16px',borderBottom:'1px solid #f1f5f9',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <span style={{fontWeight:600,fontSize:13,color:'#1e293b'}}>Notifications {unread>0&&<span style={{background:'#dc2626',color:'#fff',borderRadius:20,padding:'1px 6px',fontSize:11,marginLeft:4}}>{unread}</span>}</span>
          {unread>0&&<button onClick={markAllRead} style={{background:'none',border:'none',cursor:'pointer',fontSize:12,color:'#14B8A6',fontWeight:500}}>Mark all read</button>}
        </div>
        {notifs.length===0&&<div style={{padding:24,textAlign:'center',color:'#94a3b8',fontSize:13}}>No notifications</div>}
        {notifs.map(n=>(
          <div key={n.id} style={{padding:'10px 16px',borderBottom:'1px solid #f8fafc',background:n.read?'#fff':'#f0fdf4',display:'flex',gap:10,alignItems:'flex-start'}}>
            <span style={{fontSize:14,marginTop:1}}>{typeIcon[n.type]||'ℹ️'}</span>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:n.read?400:600,color:'#1e293b'}}>{n.title}</div>
              <div style={{fontSize:12,color:'#64748b',marginTop:1}}>{n.message}</div>
              <div style={{fontSize:11,color:'#94a3b8',marginTop:2}}>{new Date(n.createdAt).toLocaleDateString('en-AE')}</div>
            </div>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ── NLQ Bar (Natural Language Query) ──────────────────────────────────────────
function NLQBar() {
  const [query, setQuery]   = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [show, setShow]     = useState(false);

  async function ask(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setResult('');
    try { const d = await api('POST','/ai/nlq',{question:query}); setResult(d.result); }
    catch(e) { setResult('AI unavailable — add ANTHROPIC_API_KEY to .env'); }
    setLoading(false);
  }

  return (
    <div style={{flex:1,maxWidth:400,position:'relative'}}>
      <form onSubmit={ask} style={{display:'flex',gap:0}}>
        <input
          value={query} onChange={e=>setQuery(e.target.value)}
          onClick={()=>setShow(true)}
          placeholder="Ask anything... e.g. show last month sales"
          style={{flex:1,border:'1px solid #e2e8f0',borderRight:'none',borderRadius:'7px 0 0 7px',padding:'7px 12px',fontSize:13,background:'#f8fafc'}}
        />
        <button type="submit" className="btn btn-ai" style={{borderRadius:'0 7px 7px 0',padding:'7px 14px'}} disabled={loading}>
          {loading?<Spinner/>:'✦ Ask'}
        </button>
      </form>
      {result&&show&&(
        <div style={{position:'absolute',top:'100%',left:0,right:0,background:'#fff',border:'1px solid #e2e8f0',borderRadius:8,padding:14,boxShadow:'0 8px 30px rgba(0,0,0,.12)',zIndex:999,fontSize:13,color:'#1e293b',lineHeight:1.6,marginTop:4,whiteSpace:'pre-wrap'}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
            <span style={{fontSize:11,color:'#7c3aed',fontWeight:600,textTransform:'uppercase'}}>✦ AI Answer</span>
            <button onClick={()=>setShow(false)} style={{background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:16}}>×</button>
          </div>
          {result}
        </div>
      )}
    </div>
  );
}

// ── Performance Module ─────────────────────────────────────────────────────────
function PerformanceModule() {
  const [tab, setTab] = useState('reviews');
  const COMPS = { reviews:PerformanceReviews, shifts:ShiftSchedule };
  const Comp = COMPS[tab] || PerformanceReviews;
  return (
    <div>
      <div className="tabs">
        {[['reviews','Performance Reviews'],['shifts','Shift Scheduling']].map(([t,l])=>(
          <div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>
        ))}
      </div>
      <Comp/>
    </div>
  );
}

function PerformanceReviews() {
  const [reviews, setReviews] = useState([]);
  const [employees, setEmps]  = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ period: `Q2-${new Date().getFullYear()}` });
  const {result:ai,loading:aiL,run:runAI} = useAI('attrition-risk');

  const load = () => api('GET','/hr-perf/reviews').then(setReviews).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmps); },[]);

  async function save() {
    try { await api('POST','/hr-perf/reviews',form); setModal(false); setForm({period:`Q2-${new Date().getFullYear()}`}); load(); }
    catch(e) { alert(e.message); }
  }

  const CRITERIA = [
    ['technicalScore','Technical Skills'],
    ['communicationScore','Communication'],
    ['teamworkScore','Teamwork'],
    ['leadershipScore','Leadership'],
  ];

  const overall = form.technicalScore && form.communicationScore && form.teamworkScore && form.leadershipScore
    ? ((parseFloat(form.technicalScore||0)+parseFloat(form.communicationScore||0)+parseFloat(form.teamworkScore||0)+parseFloat(form.leadershipScore||0))/4).toFixed(1)
    : null;

  const ratingColor = r => r >= 4 ? '#16a34a' : r >= 3 ? '#d97706' : '#dc2626';
  const ratingLabel = r => r >= 4.5 ? 'Excellent' : r >= 3.5 ? 'Good' : r >= 2.5 ? 'Average' : 'Needs Improvement';

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Review</button>
        <span style={{color:'#64748b',fontSize:12}}>{reviews.length} reviews</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Employee</th><th>Period</th><th>Technical</th><th>Communication</th><th>Teamwork</th><th>Leadership</th><th>Overall</th><th>Status</th><th>AI Risk</th></tr></thead>
        <tbody>{reviews.map(r=>(
          <tr key={r.id}>
            <td style={{fontWeight:500}}>{r.empName}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.period}</td>
            {[r.technicalScore,r.communicationScore,r.teamworkScore,r.leadershipScore].map((s,i)=>(
              <td key={i} style={{color:ratingColor(s),fontWeight:600}}>{s}/5</td>
            ))}
            <td>
              <div style={{fontWeight:700,color:ratingColor(r.overallRating),fontSize:15}}>{r.overallRating}/5</div>
              <div style={{fontSize:11,color:'#94a3b8'}}>{ratingLabel(r.overallRating)}</div>
            </td>
            <td><span className={`badge badge-${r.status==='submitted'?'green':'yellow'}`}>{r.status}</span></td>
            <td><button className="btn btn-ai btn-sm" onClick={()=>runAI({employeeId:r.employeeId})} disabled={aiL}>✦</button></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      <AIBox text={ai} loading={aiL}/>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal">
          <h2>Performance Review</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Employee</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">Select...</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Review Period</label>
              <input value={form.period||''} onChange={e=>setForm({...form,period:e.target.value})} placeholder="e.g. Q1-2026"/>
            </div>
          </div>
          <div style={{background:'#f8fafc',borderRadius:8,padding:16,marginBottom:16}}>
            <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:12}}>Scoring (1=Poor, 5=Excellent)</div>
            <div className="form-grid">
              {CRITERIA.map(([k,l])=>(
                <div key={k} className="form-group">
                  <label>{l}</label>
                  <select value={form[k]||''} onChange={e=>setForm({...form,[k]:parseFloat(e.target.value)})}>
                    <option value="">Select...</option>
                    {[1,1.5,2,2.5,3,3.5,4,4.5,5].map(v=><option key={v} value={v}>{v} — {v>=4.5?'Excellent':v>=3.5?'Good':v>=2.5?'Average':v>=1.5?'Below Average':'Poor'}</option>)}
                  </select>
                </div>
              ))}
            </div>
            {overall&&<div style={{marginTop:12,padding:'8px 12px',background:'#fff',borderRadius:6,display:'flex',justifyContent:'space-between'}}>
              <span style={{fontWeight:600}}>Overall Rating</span>
              <span style={{fontWeight:700,color:ratingColor(parseFloat(overall)),fontSize:16}}>{overall}/5 — {ratingLabel(parseFloat(overall))}</span>
            </div>}
          </div>
          <div className="form-grid" style={{marginBottom:12}}>
            {[['strengths','Key Strengths'],['improvements','Areas for Improvement'],['goals','Goals for Next Period']].map(([k,l])=>(
              <div className="form-group" key={k} style={{gridColumn:'1/-1'}}><label>{l}</label>
                <textarea value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} style={{minHeight:60}}/>
              </div>
            ))}
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" onClick={save}>Save Review</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function ShiftSchedule() {
  const now = new Date();
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`);
  const [shifts, setShifts]   = useState([]);
  const [employees, setEmps]  = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ shiftType:'fullday' });
  const {result:ai,loading:aiL,run:runAI} = useAI('shift-recommendation');

  const load = () => api('GET',`/hr-perf/shifts?month=${month}`).then(setShifts).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/employees').then(setEmps); },[month]);

  async function save() { try { await api('POST','/hr-perf/shifts',form); setModal(false); load(); } catch(e){alert(e.message);} }

  const shiftColor = { morning:'blue', afternoon:'yellow', night:'purple', fullday:'green' };

  return (
    <div>
      <div className="toolbar">
        <div className="form-group"><label>Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Schedule Shift</button>
        <button className="btn btn-ai btn-sm" onClick={()=>runAI({month})} disabled={aiL}>✦ AI Recommendations {aiL&&<Spinner/>}</button>
      </div>
      <AIBox text={ai} loading={aiL}/>
      <div className="card" style={{padding:0,marginTop:ai?16:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Employee</th><th>Shift</th><th>Start</th><th>End</th></tr></thead>
        <tbody>{shifts.map(s=>(
          <tr key={s.id}>
            <td style={{fontSize:12}}>{new Date(s.date).toLocaleDateString('en-AE',{weekday:'short',day:'numeric',month:'short'})}</td>
            <td style={{fontWeight:500}}>{s.empName}</td>
            <td><span className={`badge badge-${shiftColor[s.shiftType]||'gray'}`}>{s.shiftType}</span></td>
            <td style={{fontSize:12,fontFamily:'monospace'}}>{s.startTime}</td>
            <td style={{fontSize:12,fontFamily:'monospace'}}>{s.endTime}</td>
          </tr>
        ))}
        {shifts.length===0&&<tr><td colSpan={5} className="empty">No shifts scheduled for {month}</td></tr>}
        </tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Schedule Shift</h2>
          <div className="form-grid">
            <div className="form-group"><label>Employee</label>
              <select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}>
                <option value="">Select...</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Date</label><input type="date" value={form.date||''} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="form-group"><label>Shift Type</label>
              <select value={form.shiftType} onChange={e=>setForm({...form,shiftType:e.target.value})}>
                {[['morning','Morning (7AM-3PM)'],['afternoon','Afternoon (3PM-11PM)'],['night','Night (11PM-7AM)'],['fullday','Full Day (8AM-5PM)']].map(([v,l])=>(
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div className="form-group"><label>Custom Start (optional)</label><input type="time" value={form.startTime||''} onChange={e=>setForm({...form,startTime:e.target.value})}/></div>
            <div className="form-group"><label>Custom End (optional)</label><input type="time" value={form.endTime||''} onChange={e=>setForm({...form,endTime:e.target.value})}/></div>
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

// ── Finance Advanced Module ────────────────────────────────────────────────────
function FinanceAdvanced() {
  const [tab, setTab] = useState('credit-notes');
  const COMPS = { 'credit-notes':CreditNotes, 'currencies':Currencies, 'requisitions':Requisitions, 'price-comparison':PriceComparison };
  const Comp = COMPS[tab] || CreditNotes;
  return (
    <div>
      <div className="tabs" style={{flexWrap:'wrap'}}>
        {[['credit-notes','Credit/Debit Notes'],['currencies','Currencies'],['requisitions','Purchase Requisitions'],['price-comparison','Supplier Comparison']].map(([t,l])=>(
          <div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>
        ))}
      </div>
      <Comp/>
    </div>
  );
}

function CreditNotes() {
  const [rows, setRows]       = useState([]);
  const [customers, setCusts] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ type:'credit' });
  const load = () => api('GET','/finance-adv/credit-notes').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/customers').then(setCusts); },[]);
  async function save(){try{await api('POST','/finance-adv/credit-notes',form);setModal(false);setForm({type:'credit'});load();}catch(e){alert(e.message);}}
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Credit/Debit Note</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Number</th><th>Type</th><th>Customer</th><th>Date</th><th>Amount</th><th>VAT</th><th>Reason</th><th>Status</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td><span className={`badge badge-${r.type==='credit'?'green':'red'}`}>{r.type} note</span></td>
            <td>{r.customerName||'—'}</td>
            <td style={{fontSize:12}}>{new Date(r.date).toLocaleDateString('en-AE')}</td>
            <td style={{fontWeight:600}}>{aed(r.amount)}</td>
            <td>{aed(r.vatAmount)}</td>
            <td style={{fontSize:12,color:'#64748b',maxWidth:150}}>{r.reason}</td>
            <td><StatusBadge status={r.status}/></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:480}}><h2>Credit / Debit Note</h2>
          <div className="form-grid">
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                <option value="credit">Credit Note (Refund to customer)</option>
                <option value="debit">Debit Note (Charge to customer)</option>
              </select>
            </div>
            <div className="form-group"><label>Customer</label>
              <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">Select...</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Amount (AED)</label><input type="number" value={form.amount||''} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group"><label>VAT Amount</label><input type="number" value={form.vatAmount||''} onChange={e=>setForm({...form,vatAmount:parseFloat(e.target.value)||0})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Reason *</label><textarea value={form.reason||''} onChange={e=>setForm({...form,reason:e.target.value})} style={{minHeight:60}}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Issue Note</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function Currencies() {
  const [currencies, setCurrencies] = useState([]);
  const [editing, setEditing]       = useState(null);
  const [from, setFrom]   = useState('USD');
  const [to, setTo]       = useState('AED');
  const [amount, setAmount] = useState(1);
  const [result, setResult] = useState(null);
  const load = () => api('GET','/finance-adv/currencies').then(setCurrencies).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  async function updateRate(code, rate) { try { await api('PUT',`/finance-adv/currencies/${code}`,{rate}); load(); setEditing(null); } catch(e){alert(e.message);} }
  async function convert() { try { const r = await api('POST','/finance-adv/currencies/convert',{amount,from,to}); setResult(r); } catch(e){alert(e.message);} }
  const aed = n => n?.toLocaleString('en-AE',{minimumFractionDigits:4,maximumFractionDigits:4});
  return (
    <div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <h3>Exchange Rates (per 1 AED)</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Currency</th><th>Code</th><th>Rate (to AED)</th><th>Update</th></tr></thead>
            <tbody>{currencies.map(c=>(
              <tr key={c.code}>
                <td style={{fontWeight:500}}>{c.symbol} {c.name}</td>
                <td style={{fontFamily:'monospace',color:'#14B8A6'}}>{c.code}</td>
                <td>
                  {editing===c.code
                    ? <input type="number" defaultValue={c.rate} step="0.0001" style={{width:100}} onBlur={e=>updateRate(c.code,parseFloat(e.target.value))} autoFocus/>
                    : <span onClick={()=>setEditing(c.code)} style={{cursor:'pointer',color:'#2563eb'}}>{c.rate}</span>
                  }
                </td>
                <td><button className="btn btn-ghost btn-sm" onClick={()=>setEditing(c.code)}>Edit</button></td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
        <div className="card">
          <h3>Currency Converter</h3>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Amount</label><input type="number" value={amount} onChange={e=>setAmount(parseFloat(e.target.value)||0)}/></div>
            <div className="form-group"><label>From</label>
              <select value={from} onChange={e=>setFrom(e.target.value)}>
                {currencies.map(c=><option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>To</label>
              <select value={to} onChange={e=>setTo(e.target.value)}>
                {currencies.map(c=><option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
              </select>
            </div>
          </div>
          <button className="btn btn-primary" onClick={convert}>Convert</button>
          {result&&<div style={{marginTop:16,padding:16,background:'#f0fdf4',borderRadius:8,textAlign:'center'}}>
            <div style={{fontSize:13,color:'#64748b',marginBottom:4}}>{result.amount} {result.from} =</div>
            <div style={{fontSize:24,fontWeight:700,color:'#16a34a'}}>{result.result?.toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})} {result.to}</div>
            <div style={{fontSize:12,color:'#94a3b8',marginTop:4}}>Rate: 1 {result.from} = {aed(result.rate)} {result.to}</div>
          </div>}
        </div>
      </div>
    </div>
  );
}

function Requisitions() {
  const [rows, setRows]  = useState([]);
  const [modal, setModal]= useState(false);
  const [form, setForm]  = useState({ priority:'normal', items:[{description:'',qty:1,estimatedPrice:0,unit:'pcs'}] });
  const load = () => api('GET','/finance-adv/requisitions').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  function addItem(){setForm({...form,items:[...form.items,{description:'',qty:1,estimatedPrice:0,unit:'pcs'}]});}
  function updateItem(i,k,v){const items=[...form.items];items[i]={...items[i],[k]:v};setForm({...form,items});}
  async function save(){try{await api('POST','/finance-adv/requisitions',form);setModal(false);setForm({priority:'normal',items:[{description:'',qty:1,estimatedPrice:0,unit:'pcs'}]});load();}catch(e){alert(e.message);}}
  async function updateStatus(id,status){try{await api('PATCH',`/finance-adv/requisitions/${id}`,{status});load();}catch(e){alert(e.message);}}
  async function convertToLPO(id){try{const r=await api('POST',`/finance-adv/requisitions/${id}/convert`,{supplier:'TBD'});alert(`LPO created: ${r.number}`);load();}catch(e){alert(e.message);}}
  const aed = n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const statusColor={pending:'yellow',approved:'green',rejected:'red',converted:'teal'};
  const priorityColor={low:'gray',normal:'blue',high:'red',urgent:'red'};
  return (
    <div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Requisition</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>PR #</th><th>Requested By</th><th>Department</th><th>Priority</th><th>Items</th><th>Est. Value</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>{
          const items = JSON.parse(r.items||'[]');
          const total = items.reduce((s,i)=>s+(i.qty||0)*(i.estimatedPrice||0),0);
          return <tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td>
            <td>{r.requestedBy}</td>
            <td>{r.department||'—'}</td>
            <td><span className={`badge badge-${priorityColor[r.priority]||'gray'}`}>{r.priority}</span></td>
            <td>{items.length} items</td>
            <td style={{fontWeight:500}}>{aed(total)}</td>
            <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
            <td style={{display:'flex',gap:4}}>
              {r.status==='pending'&&<>
                <button className="btn btn-sm btn-primary" onClick={()=>updateStatus(r.id,'approved')}>Approve</button>
                <button className="btn btn-sm btn-danger" onClick={()=>updateStatus(r.id,'rejected')}>Reject</button>
              </>}
              {r.status==='approved'&&<button className="btn btn-sm btn-ghost" onClick={()=>convertToLPO(r.id)}>→ LPO</button>}
            </td>
          </tr>;
        })}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:700}}><h2>Purchase Requisition</h2>
          <div className="form-grid" style={{marginBottom:16}}>
            <div className="form-group"><label>Department</label><input value={form.department||''} onChange={e=>setForm({...form,department:e.target.value})}/></div>
            <div className="form-group"><label>Priority</label>
              <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                {['low','normal','high','urgent'].map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
          </div>
          <table style={{marginBottom:8}}><thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Est. Price</th><th>Total</th></tr></thead>
          <tbody>{form.items.map((it,i)=>(
            <tr key={i}>
              <td><input value={it.description} onChange={e=>updateItem(i,'description',e.target.value)}/></td>
              <td><input type="number" value={it.qty} onChange={e=>updateItem(i,'qty',parseFloat(e.target.value)||0)} style={{width:60}}/></td>
              <td><input value={it.unit||''} onChange={e=>updateItem(i,'unit',e.target.value)} style={{width:70}}/></td>
              <td><input type="number" value={it.estimatedPrice||''} onChange={e=>updateItem(i,'estimatedPrice',parseFloat(e.target.value)||0)} style={{width:90}}/></td>
              <td style={{color:'#16a34a',whiteSpace:'nowrap'}}>{aed((it.qty||0)*(it.estimatedPrice||0))}</td>
            </tr>
          ))}</tbody></table>
          <button className="btn btn-ghost btn-sm" onClick={addItem} style={{marginBottom:14}}>+ Add Line</button>
          <div style={{textAlign:'right',fontWeight:700,marginBottom:14}}>
            Total: {aed(form.items.reduce((s,i)=>s+(i.qty||0)*(i.estimatedPrice||0),0))}
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" onClick={save}>Submit Requisition</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function PriceComparison() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  async function load() { setLoading(true); try { const r = await api('GET','/finance-adv/price-comparison'); setData(r); } catch(e){} setLoading(false); }
  useEffect(()=>{ load(); },[]);
  const aed = n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const products = [...new Set(data.map(d=>d.product))];
  return (
    <div>
      <div className="toolbar"><span style={{color:'#64748b',fontSize:13}}>Comparison based on your historical bill data</span></div>
      {loading&&<div className="empty">Loading comparison data...</div>}
      {products.length===0&&!loading&&<div className="alert alert-blue">No supplier comparison data yet. Create bills with product line items to see price comparisons.</div>}
      {products.map(prod=>{
        const rows = data.filter(d=>d.product===prod);
        if (!rows.length) return null;
        const minPrice = Math.min(...rows.filter(r=>r.avgPaid).map(r=>r.avgPaid));
        return (
          <div key={prod} className="card" style={{marginBottom:12}}>
            <h3 style={{marginBottom:12}}>{prod}</h3>
            <table><thead><tr><th>Supplier</th><th>Avg Price Paid</th><th>Orders</th><th>vs Best</th></tr></thead>
            <tbody>{rows.map((r,i)=>{
              const diff = r.avgPaid && minPrice ? ((r.avgPaid-minPrice)/minPrice*100).toFixed(1) : null;
              return <tr key={i}>
                <td style={{fontWeight:500}}>{r.supplier||'Unknown'}</td>
                <td style={{color:r.avgPaid===minPrice?'#16a34a':'#1e293b',fontWeight:r.avgPaid===minPrice?700:400}}>{r.avgPaid?aed(r.avgPaid):'No data'}</td>
                <td style={{color:'#64748b'}}>{r.orders||0} orders</td>
                <td>{diff!==null&&parseFloat(diff)>0?<span className="badge badge-red">+{diff}%</span>:diff!==null?<span className="badge badge-green">Best Price</span>:'—'}</td>
              </tr>;
            })}</tbody></table>
          </div>
        );
      })}
    </div>
  );
}

// ── CRM Advanced Module ────────────────────────────────────────────────────────
function CRMAdvanced() {
  const [tab, setTab] = useState('campaigns');
  const COMPS = { campaigns:Campaigns, tickets:SupportTickets, feedback:CustomerFeedback };
  const Comp = COMPS[tab] || Campaigns;
  return (
    <div>
      <div className="tabs">
        {[['campaigns','Campaigns'],['tickets','Support Tickets'],['feedback','Customer Feedback']].map(([t,l])=>(
          <div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>
        ))}
      </div>
      <Comp/>
    </div>
  );
}

function Campaigns() {
  const [rows, setRows] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({ type:'email' });
  const {result:ai,loading:aiL,run:runAI} = useAI('draft-email');
  const load = () => api('GET','/crm-adv/campaigns').then(setRows).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  async function save(){try{await api('POST','/crm-adv/campaigns',form);setModal(false);setForm({type:'email'});load();}catch(e){alert(e.message);}}
  async function send(id){if(!window.confirm('Send this campaign to all active customers?'))return;try{const r=await api('PATCH',`/crm-adv/campaigns/${id}/send`);alert(`Sent to ${r.sentCount} customers!`);load();}catch(e){alert(e.message);}}
  const statusColor={draft:'gray',sent:'green',scheduled:'blue'};
  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Campaign</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Type</th><th>Subject</th><th>Target</th><th>Sent</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(r=>(
          <tr key={r.id}>
            <td style={{fontWeight:500}}>{r.name}</td>
            <td><span className="badge badge-blue">{r.type}</span></td>
            <td style={{fontSize:12}}>{r.subject||'—'}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{r.targetSegment||'all'}</td>
            <td style={{color:'#16a34a',fontWeight:600}}>{r.sentCount||0}</td>
            <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
            <td style={{display:'flex',gap:4}}>
              {r.status==='draft'&&<button className="btn btn-sm btn-primary" onClick={()=>send(r.id)}>Send</button>}
              <button className="btn btn-ai btn-sm" onClick={()=>runAI({type:'welcome',context:`Campaign: ${r.name}, Type: ${r.type}`})} disabled={aiL}>✦ Draft</button>
            </td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {ai&&<div className="card"><AIBox text={ai}/></div>}
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:520}}><h2>New Campaign</h2>
          <div className="form-grid">
            <div className="form-group"><label>Campaign Name</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                {['email','sms','whatsapp','notification'].map(t=><option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Subject</label><input value={form.subject||''} onChange={e=>setForm({...form,subject:e.target.value})}/></div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Content / Message</label><textarea value={form.content||''} onChange={e=>setForm({...form,content:e.target.value})} style={{minHeight:80}}/></div>
            <div className="form-group"><label>Target Segment</label>
              <select value={form.targetSegment||'all'} onChange={e=>setForm({...form,targetSegment:e.target.value})}>
                {['all','companies','individuals','dubai','abu dhabi','sharjah'].map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Save Campaign</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function SupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats]     = useState({});
  const [customers, setCusts] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ priority:'medium' });
  const {result:ai,loading:aiL,run:runAI} = useAI('chat');

  const load = () => { api('GET','/crm-adv/tickets').then(setTickets).catch(()=>{}); api('GET','/crm-adv/tickets/stats').then(setStats).catch(()=>{}); };
  useEffect(()=>{ load(); api('GET','/customers').then(setCusts); },[]);
  async function save(){try{await api('POST','/crm-adv/tickets',form);setModal(false);setForm({priority:'medium'});load();}catch(e){alert(e.message);}}
  async function resolve(id){try{await api('PATCH',`/crm-adv/tickets/${id}`,{status:'resolved'});load();}catch(e){alert(e.message);}}

  const priorityColor={low:'gray',medium:'blue',high:'yellow',urgent:'red'};
  const statusColor={open:'yellow',inprogress:'blue',resolved:'green',closed:'gray'};

  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat"><div className="label">Open Tickets</div><div className="value" style={{color:'#dc2626'}}>{stats.open||0}</div></div>
        <div className="stat"><div className="label">Resolved</div><div className="value" style={{color:'#16a34a'}}>{stats.resolved||0}</div></div>
        <div className="stat"><div className="label">Urgent</div><div className="value" style={{color:'#d97706'}}>{stats.urgent||0}</div></div>
      </div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Ticket</button>
        <button className="btn btn-ai btn-sm" onClick={()=>runAI({message:'Give 3 best practices for handling customer support tickets in a UAE business context'})} disabled={aiL}>✦ Best Practices {aiL&&<Spinner/>}</button>
      </div>
      <AIBox text={ai} loading={aiL}/>
      <div className="card" style={{padding:0,marginTop:ai?16:0}}><div className="table-wrap"><table>
        <thead><tr><th>Ticket #</th><th>Customer</th><th>Subject</th><th>Priority</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{tickets.map(t=>(
          <tr key={t.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace'}}>{t.number}</td>
            <td>{t.customerName||'—'}</td>
            <td style={{fontWeight:500,maxWidth:200}}>{t.subject}</td>
            <td><span className={`badge badge-${priorityColor[t.priority]||'gray'}`}>{t.priority}</span></td>
            <td style={{fontSize:12,color:'#64748b'}}>{t.category||'—'}</td>
            <td><span className={`badge badge-${statusColor[t.status]||'gray'}`}>{t.status}</span></td>
            <td>{t.status!=='resolved'&&t.status!=='closed'&&<button className="btn btn-sm btn-primary" onClick={()=>resolve(t.id)}>Resolve</button>}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:500}}><h2>New Support Ticket</h2>
          <div className="form-grid">
            <div className="form-group"><label>Customer</label>
              <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">Select...</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Priority</label>
              <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                {['low','medium','high','urgent'].map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Subject *</label><input value={form.subject||''} onChange={e=>setForm({...form,subject:e.target.value})}/></div>
            <div className="form-group"><label>Category</label>
              <select value={form.category||''} onChange={e=>setForm({...form,category:e.target.value})}>
                <option value="">Select...</option>
                {['billing','technical','delivery','product','general'].map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} style={{minHeight:80}}/></div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={save}>Create Ticket</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function CustomerFeedback() {
  const [data, setData]       = useState({ feedback:[], avgRating:0 });
  const [customers, setCusts] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ rating:5, type:'general' });
  const load = () => api('GET','/crm-adv/feedback').then(setData).catch(()=>{});
  useEffect(()=>{ load(); api('GET','/customers').then(setCusts); },[]);
  async function save(){try{await api('POST','/crm-adv/feedback',form);setModal(false);setForm({rating:5,type:'general'});load();}catch(e){alert(e.message);}}
  const stars = n => '★'.repeat(n)+'☆'.repeat(5-n);
  return (
    <div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
        <div className="stat">
          <div className="label">Average Rating</div>
          <div style={{display:'flex',alignItems:'center',gap:8,marginTop:4}}>
            <span style={{fontSize:24,fontWeight:700,color:data.avgRating>=4?'#16a34a':data.avgRating>=3?'#d97706':'#dc2626'}}>{data.avgRating||0}</span>
            <span style={{color:'#f59e0b',fontSize:18}}>{stars(Math.round(data.avgRating||0))}</span>
          </div>
        </div>
        <div className="stat"><div className="label">Total Responses</div><div className="value" style={{color:'#2563eb'}}>{data.feedback?.length||0}</div></div>
      </div>
      <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Feedback</button></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Customer</th><th>Rating</th><th>Type</th><th>Comment</th><th>Date</th></tr></thead>
        <tbody>{(data.feedback||[]).map(f=>(
          <tr key={f.id}>
            <td style={{fontWeight:500}}>{f.customerName||'Anonymous'}</td>
            <td><span style={{color:f.rating>=4?'#16a34a':f.rating>=3?'#d97706':'#dc2626',fontWeight:700}}>{stars(f.rating)}</span></td>
            <td><span className="badge badge-blue">{f.type}</span></td>
            <td style={{fontSize:12,color:'#64748b',maxWidth:200}}>{f.comment||'—'}</td>
            <td style={{fontSize:12}}>{new Date(f.createdAt).toLocaleDateString('en-AE')}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal" style={{maxWidth:420}}><h2>Add Customer Feedback</h2>
          <div className="form-grid">
            <div className="form-group"><label>Customer</label>
              <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">Anonymous</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Rating (1-5)</label>
              <select value={form.rating} onChange={e=>setForm({...form,rating:parseInt(e.target.value)})}>
                {[5,4,3,2,1].map(r=><option key={r} value={r}>{stars(r)} {r}/5</option>)}
              </select>
            </div>
            <div className="form-group"><label>Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                {['general','product','service','delivery','support'].map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Comment</label><textarea value={form.comment||''} onChange={e=>setForm({...form,comment:e.target.value})}/></div>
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

// ── Audit Log Module ───────────────────────────────────────────────────────────
function AuditLog() {
  const [logs, setLogs] = useState([]);
  useEffect(()=>{ api('GET','/notifications/audit').then(setLogs).catch(()=>{}); },[]);
  return (
    <div>
      <div className="toolbar"><span style={{color:'#64748b',fontSize:13}}>All system activities are automatically logged</span></div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date/Time</th><th>User</th><th>Action</th><th>Module</th><th>Details</th></tr></thead>
        <tbody>{logs.map(l=>(
          <tr key={l.id}>
            <td style={{fontSize:11,fontFamily:'monospace'}}>{new Date(l.createdAt).toLocaleString('en-AE')}</td>
            <td style={{fontWeight:500,fontSize:13}}>{l.userName||'System'}</td>
            <td><span className="badge badge-blue">{l.action}</span></td>
            <td style={{fontSize:12,color:'#64748b'}}>{l.module||'—'}</td>
            <td style={{fontSize:12,color:'#64748b',maxWidth:200}}>{l.details||'—'}</td>
          </tr>
        ))}
        {logs.length===0&&<tr><td colSpan={5} className="empty">No audit logs yet. Actions are logged as you use the system.</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  );
}


// ══════════════════════════════════════════════════════════════════════════════
// REMAINING FEATURES — assembled from previous session + new ones
// ══════════════════════════════════════════════════════════════════════════════

// ── Inventory Advanced ────────────────────────────────────────────────────────
function InventoryAdvanced(){
  const [tab,setTab]=useState('analysis');
  const COMPS={analysis:StockAnalysis,valuation:StockValuation,variants:ProductVariants,batches:BatchTracking,transfers:StockTransfers,returns:ReturnOrders,bins:BinLocations};
  const Comp=COMPS[tab]||StockAnalysis;
  return(<div><div className="tabs" style={{flexWrap:'wrap'}}>{[['analysis','Stock Analysis'],['valuation','Valuation'],['variants','Variants'],['batches','Batch/Expiry'],['transfers','Transfers'],['returns','Returns (RMA)'],['bins','Bin Locations']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}</div><Comp/></div>);
}
function StockAnalysis(){
  const [rows,setRows]=useState([]);
  const [filter,setFilter]=useState('all');
  useEffect(()=>{api('GET','/inv-adv/stock-analysis').then(setRows).catch(()=>{});},[]);
  const filtered=filter==='all'?rows:rows.filter(r=>r.category===filter);
  const counts={fast:rows.filter(r=>r.category==='fast').length,medium:rows.filter(r=>r.category==='medium').length,slow:rows.filter(r=>r.category==='slow').length,dead:rows.filter(r=>r.category==='dead').length};
  const catColor={fast:'#16a34a',medium:'#2563eb',slow:'#d97706',dead:'#dc2626'};
  const catBadge={fast:'green',medium:'blue',slow:'yellow',dead:'red'};
  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
      {Object.entries(counts).map(([c,n])=><div key={c} className="stat"><div className="label">{c.charAt(0).toUpperCase()+c.slice(1)} Moving</div><div className="value" style={{color:catColor[c]}}>{n}</div></div>)}
    </div>
    <div className="toolbar">{['all','fast','medium','slow','dead'].map(f=><button key={f} className={`btn btn-sm ${filter===f?'btn-primary':'btn-ghost'}`} onClick={()=>setFilter(f)}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>)}</div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Moved (90d)</th><th>Days of Stock</th><th>Cost Value</th></tr></thead>
      <tbody>{filtered.map(r=><tr key={r.id}>
        <td style={{fontWeight:500}}>{r.name}</td>
        <td><span className={`badge badge-${catBadge[r.category]||'gray'}`}>{r.category}</span></td>
        <td style={{color:r.stock<=r.minStock?'#dc2626':'#16a34a',fontWeight:600}}>{r.stock} {r.unit}</td>
        <td>{r.moved90Days||0}</td>
        <td style={{color:r.daysOfStock>90?'#dc2626':r.daysOfStock>30?'#d97706':'#16a34a'}}>{r.daysOfStock===999?'∞':r.daysOfStock}d</td>
        <td>AED {((r.stock||0)*(r.costPrice||0)).toFixed(0)}</td>
      </tr>)}</tbody>
    </table></div></div>
  </div>);
}
function StockValuation(){
  const [data,setData]=useState(null);
  useEffect(()=>{api('GET','/inv-adv/valuation').then(setData).catch(()=>{});},[]);
  if(!data)return<div className="empty">Loading...</div>;
  const aed=n=>`AED ${(n||0).toFixed(2)}`;
  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
      <div className="stat"><div className="label">Weighted Avg</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(data.totals?.weighted)}</div></div>
      <div className="stat"><div className="label">FIFO Value</div><div className="value" style={{color:'#2563eb',fontSize:15}}>{aed(data.totals?.fifo)}</div></div>
      <div className="stat"><div className="label">LIFO Value</div><div className="value" style={{color:'#7c3aed',fontSize:15}}>{aed(data.totals?.lifo)}</div></div>
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Product</th><th>Stock</th><th>Unit Cost</th><th>Weighted Value</th><th>FIFO Value</th><th>LIFO Value</th></tr></thead>
      <tbody>{(data.products||[]).map(p=><tr key={p.id}>
        <td style={{fontWeight:500}}>{p.name}</td><td>{p.stock} {p.unit}</td><td>{aed(p.costPrice)}</td>
        <td style={{color:'#16a34a'}}>{aed(p.weighted.totalValue)}</td>
        <td style={{color:'#2563eb'}}>{aed(p.fifo.totalValue)}</td>
        <td style={{color:'#7c3aed'}}>{aed(p.lifo.totalValue)}</td>
      </tr>)}</tbody>
    </table></div></div>
  </div>);
}
function ProductVariants(){
  const [products,setProds]=useState([]);
  const [selected,setSelected]=useState('');
  const [variants,setVariants]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({attributes:{size:'',color:''}});
  useEffect(()=>{api('GET','/products').then(setProds);},[]);
  useEffect(()=>{if(selected)api('GET',`/inv-adv/variants/${selected}`).then(setVariants).catch(()=>{});else setVariants([]);},[selected]);
  async function save(){try{await api('POST','/inv-adv/variants',{...form,productId:selected});setModal(false);setForm({attributes:{size:'',color:''}});api('GET',`/inv-adv/variants/${selected}`).then(setVariants);}catch(e){alert(e.message);}}
  return(<div>
    <div className="form-group" style={{marginBottom:16,maxWidth:300}}><label>Select Product</label><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
    {selected&&<><div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Variant</button></div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>SKU</th><th>Size</th><th>Color</th><th>Cost</th><th>Price</th><th>Stock</th></tr></thead>
      <tbody>{variants.map(v=>{const a=JSON.parse(v.attributes||'{}');return<tr key={v.id}><td style={{fontFamily:'monospace',color:'#14B8A6'}}>{v.sku}</td><td>{a.size||'—'}</td><td>{a.color||'—'}</td><td>AED {v.costPrice}</td><td>AED {v.sellPrice}</td><td>{v.stock}</td></tr>;})}
      {variants.length===0&&<tr><td colSpan={6} className="empty">No variants yet</td></tr>}
      </tbody>
    </table></div></div></>}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:420}}><h2>Add Variant</h2>
      <div className="form-grid">
        <div className="form-group"><label>SKU</label><input value={form.sku||''} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
        <div className="form-group"><label>Size</label><input value={form.attributes?.size||''} onChange={e=>setForm({...form,attributes:{...form.attributes,size:e.target.value}})}/></div>
        <div className="form-group"><label>Color</label><input value={form.attributes?.color||''} onChange={e=>setForm({...form,attributes:{...form.attributes,color:e.target.value}})}/></div>
        <div className="form-group"><label>Cost Price</label><input type="number" value={form.costPrice||''} onChange={e=>setForm({...form,costPrice:parseFloat(e.target.value)||0})}/></div>
        <div className="form-group"><label>Sell Price</label><input type="number" value={form.sellPrice||''} onChange={e=>setForm({...form,sellPrice:parseFloat(e.target.value)||0})}/></div>
        <div className="form-group"><label>Stock</label><input type="number" value={form.stock||''} onChange={e=>setForm({...form,stock:parseFloat(e.target.value)||0})}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function BatchTracking(){
  const [batches,setBatches]=useState([]);
  const [products,setProds]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({type:'batch'});
  const [showExpiring,setShowExpiring]=useState(false);
  const load=()=>api('GET',`/inv-adv/batches${showExpiring?'?expiringSoon=1':''}`).then(setBatches).catch(()=>{});
  useEffect(()=>{load();api('GET','/products').then(setProds);},[showExpiring]);
  async function save(){try{await api('POST','/inv-adv/batches',form);setModal(false);setForm({type:'batch'});load();}catch(e){alert(e.message);}}
  return(<div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Batch/Serial</button>
      <button className={`btn btn-sm ${showExpiring?'btn-primary':'btn-ghost'}`} onClick={()=>setShowExpiring(!showExpiring)}>⚠ Expiring Soon Only</button>
    </div>
    {showExpiring&&batches.length>0&&<div className="alert alert-yellow">⚠ {batches.length} batch(es) expiring within 30 days</div>}
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Type</th><th>Product</th><th>Batch/Serial No</th><th>Qty</th><th>Expiry Date</th><th>Status</th></tr></thead>
      <tbody>{batches.map(b=>{const exp=b.expiryDate&&new Date(b.expiryDate)<=new Date(Date.now()+30*86400000);return<tr key={b.id}><td><span className={`badge badge-${b.type==='batch'?'blue':'purple'}`}>{b.type}</span></td><td style={{fontWeight:500}}>{b.productName}</td><td style={{fontFamily:'monospace',fontSize:12}}>{b.batchNo||b.serialNo||'—'}</td><td>{b.qty}</td><td style={{color:exp?'#dc2626':'inherit',fontWeight:exp?700:400}}>{b.expiryDate?new Date(b.expiryDate).toLocaleDateString('en-AE'):'—'}</td><td><span className={`badge badge-${b.status==='active'?'green':'gray'}`}>{b.status}</span></td></tr>;})}
      {batches.length===0&&<tr><td colSpan={6} className="empty">No batches recorded</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:420}}><h2>Add Batch / Serial</h2>
      <div className="form-grid">
        <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="batch">Batch</option><option value="serial">Serial Number</option></select></div>
        <div className="form-group"><label>Product</label><select value={form.productId||''} onChange={e=>setForm({...form,productId:e.target.value})}><option value="">Select...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="form-group"><label>{form.type==='batch'?'Batch No':'Serial No'}</label><input value={form.type==='batch'?(form.batchNo||''):(form.serialNo||'')} onChange={e=>setForm({...form,[form.type==='batch'?'batchNo':'serialNo']:e.target.value})}/></div>
        <div className="form-group"><label>Quantity</label><input type="number" value={form.qty||''} onChange={e=>setForm({...form,qty:parseFloat(e.target.value)||0})}/></div>
        <div className="form-group"><label>Expiry Date</label><input type="date" value={form.expiryDate||''} onChange={e=>setForm({...form,expiryDate:e.target.value})}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function StockTransfers(){
  const [rows,setRows]=useState([]);const [warehouses,setWH]=useState([]);const [products,setProds]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({items:[{productId:'',qty:0}]});
  const load=()=>api('GET','/inv-adv/transfers').then(setRows).catch(()=>{});
  useEffect(()=>{load();api('GET','/inventory/warehouses').then(setWH);api('GET','/products').then(setProds);},[]);
  async function save(){try{await api('POST','/inv-adv/transfers',form);setModal(false);setForm({items:[{productId:'',qty:0}]});load();}catch(e){alert(e.message);}}
  async function complete(id){try{await api('PATCH',`/inv-adv/transfers/${id}/complete`);load();}catch(e){alert(e.message);}}
  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Transfer</button></div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Transfer #</th><th>From</th><th>To</th><th>Items</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}><td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td><td>{r.fromWarehouse}</td><td>{r.toWarehouse}</td><td>{JSON.parse(r.items||'[]').length}</td><td style={{fontSize:12}}>{new Date(r.createdAt).toLocaleDateString('en-AE')}</td><td><span className={`badge badge-${r.status==='completed'?'green':'yellow'}`}>{r.status}</span></td><td>{r.status!=='completed'&&<button className="btn btn-sm btn-primary" onClick={()=>complete(r.id)}>Complete</button>}</td></tr>)}
      {rows.length===0&&<tr><td colSpan={7} className="empty">No transfers yet. Add warehouses first.</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:520}}><h2>Stock Transfer</h2>
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>From Warehouse</label><select value={form.fromWarehouse||''} onChange={e=>setForm({...form,fromWarehouse:e.target.value})}><option value="">Select...</option>{warehouses.map(w=><option key={w.id} value={w.name}>{w.name}</option>)}</select></div>
        <div className="form-group"><label>To Warehouse</label><select value={form.toWarehouse||''} onChange={e=>setForm({...form,toWarehouse:e.target.value})}><option value="">Select...</option>{warehouses.map(w=><option key={w.id} value={w.name}>{w.name}</option>)}</select></div>
      </div>
      {form.items.map((it,i)=><div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
        <select style={{flex:1}} value={it.productId||''} onChange={e=>{const items=[...form.items];items[i]={...items[i],productId:e.target.value};setForm({...form,items});}}><option value="">Product...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} (Stock:{p.stock})</option>)}</select>
        <input type="number" placeholder="Qty" value={it.qty||''} onChange={e=>{const items=[...form.items];items[i]={...items[i],qty:parseFloat(e.target.value)||0};setForm({...form,items});}} style={{width:80}}/>
      </div>)}
      <button className="btn btn-ghost btn-sm" onClick={()=>setForm({...form,items:[...form.items,{productId:'',qty:0}]})} style={{marginBottom:14}}>+ Add Item</button>
      <div style={{display:'flex',gap:8}}><button className="btn btn-primary" onClick={save}>Create</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function ReturnOrders(){
  const [rows,setRows]=useState([]);const [customers,setCusts]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({type:'customer'});
  const load=()=>api('GET','/inv-adv/returns').then(setRows).catch(()=>{});
  useEffect(()=>{load();api('GET','/customers').then(setCusts);},[]);
  async function save(){try{await api('POST','/inv-adv/returns',form);setModal(false);setForm({type:'customer'});load();}catch(e){alert(e.message);}}
  async function approve(id){try{await api('PATCH',`/inv-adv/returns/${id}/approve`);load();}catch(e){alert(e.message);}}
  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Return (RMA)</button></div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>RMA #</th><th>Type</th><th>Customer</th><th>Reference</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}><td style={{color:'#14B8A6',fontFamily:'monospace'}}>{r.number}</td><td><span className={`badge badge-${r.type==='customer'?'blue':'orange'}`}>{r.type}</span></td><td>{r.customerName||'—'}</td><td style={{fontSize:12}}>{r.originalRef||'—'}</td><td style={{fontSize:12,color:'#64748b'}}>{r.reason}</td><td><span className={`badge badge-${r.status==='approved'?'green':'yellow'}`}>{r.status}</span></td><td>{r.status==='pending'&&<button className="btn btn-sm btn-primary" onClick={()=>approve(r.id)}>Approve</button>}</td></tr>)}
      {rows.length===0&&<tr><td colSpan={7} className="empty">No returns yet</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:480}}><h2>New Return Order</h2>
      <div className="form-grid">
        <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="customer">Customer Return</option><option value="supplier">Supplier Return</option></select></div>
        {form.type==='customer'&&<div className="form-group"><label>Customer</label><select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>}
        <div className="form-group"><label>Original Ref</label><input value={form.originalRef||''} onChange={e=>setForm({...form,originalRef:e.target.value})}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Reason</label><textarea value={form.reason||''} onChange={e=>setForm({...form,reason:e.target.value})} style={{minHeight:60}}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Create RMA</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function BinLocations(){
  const [bins,setBins]=useState([]);const [warehouses,setWH]=useState([]);const [products,setProds]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({});
  const load=()=>api('GET','/inv-adv/bins').then(setBins).catch(()=>{});
  useEffect(()=>{load();api('GET','/inventory/warehouses').then(setWH);api('GET','/products').then(setProds);},[]);
  async function save(){try{await api('POST','/inv-adv/bins',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Bin Location</button></div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Warehouse</th><th>Aisle</th><th>Shelf</th><th>Bin</th><th>Product</th><th>Capacity</th></tr></thead>
      <tbody>{bins.map(b=><tr key={b.id}><td>{b.warehouseName||'—'}</td><td style={{fontFamily:'monospace'}}>{b.aisle||'—'}</td><td style={{fontFamily:'monospace'}}>{b.shelf||'—'}</td><td style={{fontFamily:'monospace',color:'#14B8A6'}}>{b.bin||'—'}</td><td>{b.productName||'Unassigned'}</td><td>{b.capacity||'—'}</td></tr>)}
      {bins.length===0&&<tr><td colSpan={6} className="empty">No bin locations yet</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:480}}><h2>Add Bin Location</h2>
      <div className="form-grid">
        <div className="form-group"><label>Warehouse</label><select value={form.warehouseId||''} onChange={e=>setForm({...form,warehouseId:e.target.value})}><option value="">Select...</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
        {[['aisle','Aisle'],['shelf','Shelf'],['bin','Bin']].map(([k,l])=><div key={k} className="form-group"><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}
        <div className="form-group"><label>Assign Product</label><select value={form.productId||''} onChange={e=>setForm({...form,productId:e.target.value})}><option value="">None</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="form-group"><label>Capacity</label><input type="number" value={form.capacity||''} onChange={e=>setForm({...form,capacity:parseFloat(e.target.value)||0})}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}

// ── HR Lifecycle ───────────────────────────────────────────────────────────────
function HRLifecycle(){
  const [tab,setTab]=useState('candidates');
  const COMPS={candidates:Candidates,onboarding:OnboardingModule,skills:SkillMatrix,okrs:OKRModule};
  const Comp=COMPS[tab]||Candidates;
  return(<div><div className="tabs" style={{flexWrap:'wrap'}}>{[['candidates','Recruitment'],['onboarding','Onboarding'],['skills','Skill Matrix'],['okrs','OKRs / Goals']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}</div><Comp/></div>);
}
function Candidates(){
  const [rows,setRows]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({});
  const {result:ai,loading:aiL,run:runAI}=useAI('chat');
  const load=()=>api('GET','/hr-lifecycle/candidates').then(setRows).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/hr-lifecycle/candidates',form);setModal(false);setForm({});load();}catch(e){alert(e.message);}}
  async function hire(id){if(!window.confirm('Hire this candidate and create employee record?'))return;try{const r=await api('POST',`/hr-lifecycle/candidates/${id}/hire`);alert(`Employee created: ${r.empNo}. Onboarding checklist auto-generated.`);load();}catch(e){alert(e.message);}}
  async function updateStatus(id,status){try{await api('PATCH',`/hr-lifecycle/candidates/${id}`,{status});load();}catch(e){alert(e.message);}}
  const sColor={applied:'gray',screening:'yellow',interview:'blue',offer:'purple',hired:'green',rejected:'red'};
  return(<div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Candidate</button>
      <button className="btn btn-ai btn-sm" onClick={()=>runAI({message:'Best practices for hiring in UAE including visa, WPS, and labour law'})} disabled={aiL}>✦ Hiring Tips {aiL&&<Spinner/>}</button>
    </div>
    <AIBox text={ai} loading={aiL}/>
    <div className="card" style={{padding:0,marginTop:ai?16:0}}><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Position</th><th>Department</th><th>Email</th><th>Score</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <td style={{fontWeight:500}}>{r.name}</td><td>{r.position||'—'}</td><td>{r.department||'—'}</td><td style={{fontSize:12}}>{r.email||'—'}</td>
        <td><div style={{display:'flex',alignItems:'center',gap:6}}><div style={{width:40,height:6,background:'#f1f5f9',borderRadius:3}}><div style={{width:`${r.score||0}%`,height:'100%',background:r.score>=70?'#16a34a':r.score>=40?'#d97706':'#dc2626',borderRadius:3}}/></div><span style={{fontSize:11}}>{r.score||0}%</span></div></td>
        <td><span className={`badge badge-${sColor[r.status]||'gray'}`}>{r.status}</span></td>
        <td style={{display:'flex',gap:4}}>
          {r.status!=='hired'&&r.status!=='rejected'&&<select style={{fontSize:11,padding:'2px 4px'}} onChange={e=>e.target.value&&updateStatus(r.id,e.target.value)} defaultValue=""><option value="" disabled>Move...</option>{['screening','interview','offer','rejected'].map(s=><option key={s} value={s}>{s}</option>)}</select>}
          {r.status==='offer'&&<button className="btn btn-sm btn-primary" onClick={()=>hire(r.id)}>Hire</button>}
        </td>
      </tr>)}</tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:520}}><h2>Add Candidate</h2>
      <div className="form-grid">
        {[['name','Full Name'],['email','Email'],['phone','Phone'],['position','Position Applied For'],['department','Department']].map(([k,l])=><div key={k} className="form-group"><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Resume / Skills (paste for AI scoring)</label><textarea value={form.resumeText||''} onChange={e=>setForm({...form,resumeText:e.target.value})} style={{minHeight:80}}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Add Candidate</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function OnboardingModule(){
  const [employees,setEmps]=useState([]);const [selected,setSelected]=useState('');const [tasks,setTasks]=useState([]);const [loading,setLoading]=useState(false);
  useEffect(()=>{api('GET','/employees').then(setEmps);},[]);
  useEffect(()=>{if(selected)api('GET',`/hr-lifecycle/onboarding/${selected}`).then(setTasks).catch(()=>{});else setTasks([]);},[selected]);
  async function setup(){if(!selected)return;setLoading(true);try{const r=await api('POST',`/hr-lifecycle/onboarding/setup/${selected}`);api('GET',`/hr-lifecycle/onboarding/${selected}`).then(setTasks);alert(`${r.count} onboarding tasks created!`);}catch(e){alert(e.message);}setLoading(false);}
  async function complete(id){try{await api('PATCH',`/hr-lifecycle/onboarding/${id}/complete`);api('GET',`/hr-lifecycle/onboarding/${selected}`).then(setTasks);}catch(e){alert(e.message);}}
  const catColor={legal:'red',visa:'orange',finance:'green',it:'blue',admin:'gray',hr:'purple',safety:'yellow',benefits:'teal'};
  const done=tasks.filter(t=>t.completed).length;
  return(<div>
    <div className="toolbar">
      <div className="form-group"><label>Employee</label><select value={selected} onChange={e=>setSelected(e.target.value)} style={{width:200}}><option value="">Select...</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
      {selected&&<button className="btn btn-ghost" onClick={setup} disabled={loading}>{loading?'Setting up...':'Generate Checklist'}</button>}
    </div>
    {tasks.length>0&&<>
      <div style={{marginBottom:16,display:'flex',alignItems:'center',gap:12}}>
        <div style={{flex:1,height:8,background:'#f1f5f9',borderRadius:4}}><div style={{width:`${tasks.length>0?done/tasks.length*100:0}%`,height:'100%',background:'#14B8A6',borderRadius:4,transition:'.3s'}}/></div>
        <span style={{fontWeight:600,fontSize:13}}>{done}/{tasks.length} complete</span>
      </div>
      {[...new Set(tasks.map(t=>t.category))].map(cat=><div key={cat} className="card" style={{marginBottom:12}}>
        <div style={{marginBottom:10}}><span className={`badge badge-${catColor[cat]||'gray'}`}>{cat}</span></div>
        {tasks.filter(t=>t.category===cat).map(task=><div key={task.id} style={{display:'flex',alignItems:'center',gap:12,padding:'8px 0',borderBottom:'1px solid #f8fafc'}}>
          <input type="checkbox" checked={!!task.completed} onChange={()=>!task.completed&&complete(task.id)} style={{width:16,height:16,cursor:'pointer'}}/>
          <div style={{flex:1,fontSize:13,color:task.completed?'#94a3b8':'#1e293b',textDecoration:task.completed?'line-through':'none',fontWeight:500}}>{task.task}</div>
          {task.dueDate&&<div style={{fontSize:11,color:'#94a3b8'}}>Due {new Date(task.dueDate).toLocaleDateString('en-AE')}</div>}
          {task.completed&&<span style={{color:'#16a34a'}}>✓</span>}
        </div>)}
      </div>)}
    </>}
    {selected&&tasks.length===0&&<div className="alert alert-blue">Click "Generate Checklist" to create UAE-standard onboarding tasks for this employee.</div>}
  </div>);
}
function SkillMatrix(){
  const [skills,setSkills]=useState([]);const [employees,setEmps]=useState([]);const [selected,setSelected]=useState('');const [modal,setModal]=useState(false);const [form,setForm]=useState({level:'intermediate'});
  const load=()=>api('GET',`/hr-lifecycle/skills${selected?`?employeeId=${selected}`:''}`).then(setSkills).catch(()=>{});
  useEffect(()=>{load();api('GET','/employees').then(setEmps);},[selected]);
  async function save(){try{await api('POST','/hr-lifecycle/skills',{...form,employeeId:form.employeeId||selected});setModal(false);setForm({level:'intermediate'});load();}catch(e){alert(e.message);}}
  const lColor={beginner:'gray',intermediate:'blue',advanced:'purple',expert:'green'};
  const allSkills=[...new Set(skills.map(s=>s.skill))];
  return(<div>
    <div className="toolbar">
      <div className="form-group"><label>Filter Employee</label><select value={selected} onChange={e=>setSelected(e.target.value)} style={{width:180}}><option value="">All</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Skill</button>
    </div>
    {allSkills.length>0?<div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Skill</th>{selected?<th>Level</th>:<>{employees.slice(0,6).map(e=><th key={e.id} style={{fontSize:11}}>{e.name.split(' ')[0]}</th>)}</>}</tr></thead>
      <tbody>{allSkills.map(skill=><tr key={skill}>
        <td style={{fontWeight:500}}>{skill}</td>
        {selected?<td><span className={`badge badge-${lColor[skills.find(s=>s.skill===skill)?.level]||'gray'}`}>{skills.find(s=>s.skill===skill)?.level||'—'}</span></td>
        :<>{employees.slice(0,6).map(e=>{const s=skills.find(x=>x.skill===skill&&x.employeeId===e.id);return<td key={e.id}>{s?<span className={`badge badge-${lColor[s.level]||'gray'}`} title={s.level}>{s.level?.charAt(0)?.toUpperCase()||'—'}</span>:<span style={{color:'#e2e8f0',fontSize:18}}>·</span>}</td>;})}
        </>}
      </tr>)}</tbody>
    </table></div></div>:<div className="empty">No skills recorded yet</div>}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:380}}><h2>Add Skill</h2>
      <div className="form-grid">
        {!selected&&<div className="form-group"><label>Employee</label><select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}><option value="">Select...</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>}
        <div className="form-group"><label>Skill</label><input value={form.skill||''} onChange={e=>setForm({...form,skill:e.target.value})} placeholder="e.g. Excel, SAP, Arabic..."/></div>
        <div className="form-group"><label>Level</label><select value={form.level} onChange={e=>setForm({...form,level:e.target.value})}>{['beginner','intermediate','advanced','expert'].map(l=><option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}</select></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function OKRModule(){
  const [okrs,setOkrs]=useState([]);const [employees,setEmps]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({keyResults:[{title:'',target:100}]});const [filterEmp,setFilterEmp]=useState('');
  const load=()=>api('GET',`/hr-lifecycle/okrs${filterEmp?`?employeeId=${filterEmp}`:''}`).then(setOkrs).catch(()=>{});
  useEffect(()=>{load();api('GET','/employees').then(setEmps);},[filterEmp]);
  async function save(){try{await api('POST','/hr-lifecycle/okrs',form);setModal(false);setForm({keyResults:[{title:'',target:100}]});load();}catch(e){alert(e.message);}}
  async function updateProgress(id,progress,keyResults){try{await api('PATCH',`/hr-lifecycle/okrs/${id}/progress`,{progress,keyResults});load();}catch(e){console.error(e);}}
  return(<div>
    <div className="toolbar">
      <div className="form-group"><label>Filter</label><select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} style={{width:160}}><option value="">All</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New OKR</button>
    </div>
    {okrs.map(okr=><div key={okr.id} className="card" style={{marginBottom:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
        <div><div style={{fontWeight:700,color:'#1e293b',fontSize:14}}>{okr.title}</div><div style={{fontSize:12,color:'#64748b',marginTop:2}}>{okr.empName||'Company'} • {okr.quarter} {okr.year}</div></div>
        <div style={{textAlign:'center'}}><div style={{fontSize:22,fontWeight:700,color:okr.progress>=80?'#16a34a':okr.progress>=50?'#d97706':'#dc2626'}}>{okr.progress||0}%</div></div>
      </div>
      <div style={{height:6,background:'#f1f5f9',borderRadius:3,marginBottom:12}}><div style={{width:`${okr.progress||0}%`,height:'100%',background:okr.progress>=80?'#16a34a':okr.progress>=50?'#d97706':'#ef4444',borderRadius:3,transition:'.3s'}}/></div>
      {(okr.keyResults||[]).map((kr,i)=><div key={i} style={{padding:'6px 0',borderBottom:'1px solid #f8fafc',display:'flex',alignItems:'center',gap:8}}>
        <div style={{flex:1,fontSize:13}}>{kr.title}</div>
        <span style={{fontSize:12,color:'#64748b'}}>{kr.achieved||0}/{kr.target||100}</span>
        <input type="range" min="0" max={kr.target||100} value={kr.achieved||0} onChange={e=>{const krs=[...okr.keyResults];krs[i]={...krs[i],achieved:parseInt(e.target.value)};const avg=krs.reduce((s,k)=>s+(k.target?k.achieved/k.target*100:0),0)/krs.length;updateProgress(okr.id,Math.round(avg),krs);}} style={{width:80}}/>
      </div>)}
    </div>)}
    {okrs.length===0&&<div className="empty">No OKRs yet. Set goals for your team.</div>}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:520}}><h2>New OKR</h2>
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>Employee (blank = company)</label><select value={form.employeeId||''} onChange={e=>setForm({...form,employeeId:e.target.value})}><option value="">Company OKR</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
        <div className="form-group"><label>Objective</label><input value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/></div>
        <div className="form-group"><label>Quarter</label><select value={form.quarter||'Q1'} onChange={e=>setForm({...form,quarter:e.target.value})}>{['Q1','Q2','Q3','Q4'].map(q=><option key={q} value={q}>{q}</option>)}</select></div>
        <div className="form-group"><label>Year</label><select value={form.year||2026} onChange={e=>setForm({...form,year:parseInt(e.target.value)})}>{[2025,2026,2027].map(y=><option key={y} value={y}>{y}</option>)}</select></div>
      </div>
      <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Key Results</div>
      {form.keyResults.map((kr,i)=><div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
        <input placeholder="Key result..." value={kr.title||''} onChange={e=>{const krs=[...form.keyResults];krs[i]={...krs[i],title:e.target.value};setForm({...form,keyResults:krs});}} style={{flex:2}}/>
        <input type="number" placeholder="Target" value={kr.target||''} onChange={e=>{const krs=[...form.keyResults];krs[i]={...krs[i],target:e.target.value};setForm({...form,keyResults:krs});}} style={{width:80}}/>
      </div>)}
      <button className="btn btn-ghost btn-sm" onClick={()=>setForm({...form,keyResults:[...form.keyResults,{title:'',target:100}]})} style={{marginBottom:14}}>+ Key Result</button>
      <div style={{display:'flex',gap:8}}><button className="btn btn-primary" onClick={save}>Save OKR</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}

// ── CRM Lifecycle ─────────────────────────────────────────────────────────────
function CRMLifecycle(){
  const [tab,setTab]=useState('clv');
  const COMPS={clv:CustomerCLV,loyalty:LoyaltyModule,'web-leads':WebLeads};
  const Comp=COMPS[tab]||CustomerCLV;
  return(<div><div className="tabs">{[['clv','Customer LTV'],['loyalty','Loyalty Points'],['web-leads','Web Leads']].map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}</div><Comp/></div>);
}
function CustomerCLV(){
  const [rows,setRows]=useState([]);
  useEffect(()=>{api('GET','/crm-lifecycle/clv').then(setRows).catch(()=>{});},[]);
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  return(<div><div className="card" style={{padding:0}}><div className="table-wrap"><table>
    <thead><tr><th>Customer</th><th>City</th><th>Total Revenue</th><th>Invoices</th><th>Since</th><th>Monthly Avg</th><th>2-Year CLV</th><th>Tier</th></tr></thead>
    <tbody>{rows.map(r=>{const tier=r.clv>=100000?'Platinum':r.clv>=50000?'Gold':r.clv>=20000?'Silver':'Standard';const tc={Platinum:'purple',Gold:'yellow',Silver:'gray',Standard:'gray'};return<tr key={r.id}><td style={{fontWeight:500}}>{r.name}</td><td style={{fontSize:12}}>{r.city}</td><td style={{fontWeight:600,color:'#16a34a'}}>{aed(r.totalRevenue)}</td><td>{r.invoiceCount||0}</td><td style={{fontSize:12}}>{r.firstPurchase?new Date(r.firstPurchase).toLocaleDateString('en-AE'):'—'}</td><td>{aed(r.monthlyAvg)}</td><td style={{fontWeight:700,color:'#7c3aed'}}>{aed(r.clv)}</td><td><span className={`badge badge-${tc[tier]}`}>{tier}</span></td></tr>;})}
    </tbody>
  </table></div></div></div>);
}
function LoyaltyModule(){
  const [customers,setCusts]=useState([]);const [selected,setSelected]=useState('');const [data,setData]=useState(null);const [modal,setModal]=useState(false);const [form,setForm]=useState({type:'earned'});
  useEffect(()=>{api('GET','/customers').then(setCusts);},[]);
  useEffect(()=>{if(selected)api('GET',`/crm-lifecycle/loyalty/${selected}`).then(setData).catch(()=>{});else setData(null);},[selected]);
  async function addPoints(){try{await api('POST','/crm-lifecycle/loyalty',{...form,customerId:selected});setModal(false);setForm({type:'earned'});api('GET',`/crm-lifecycle/loyalty/${selected}`).then(setData);}catch(e){alert(e.message);}}
  return(<div>
    <div className="form-group" style={{marginBottom:16,maxWidth:280}}><label>Select Customer</label><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    {selected&&<><div style={{display:'flex',gap:16,marginBottom:16}}>
      <div className="stat" style={{flex:1}}><div className="label">Points Balance</div><div className="value" style={{color:'#7c3aed',fontSize:24}}>{data?.balance||0} pts</div><div style={{fontSize:12,color:'#64748b',marginTop:2}}>≈ AED {((data?.balance||0)*0.1).toFixed(2)} value</div></div>
      <div style={{display:'flex',alignItems:'center'}}><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add/Redeem Points</button></div>
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Type</th><th>Points</th><th>Description</th><th>Date</th></tr></thead>
      <tbody>{(data?.points||[]).map(p=><tr key={p.id}><td><span className={`badge badge-${p.type==='earned'?'green':'orange'}`}>{p.type}</span></td><td style={{fontWeight:700,color:p.type==='earned'?'#16a34a':'#c2410c'}}>{p.type==='earned'?'+':'-'}{p.points}</td><td style={{fontSize:12}}>{p.description||'—'}</td><td style={{fontSize:12}}>{new Date(p.createdAt).toLocaleDateString('en-AE')}</td></tr>)}
      {(data?.points||[]).length===0&&<tr><td colSpan={4} className="empty">No points history</td></tr>}
      </tbody>
    </table></div></div></>}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:380}}><h2>Points</h2>
      <div className="form-grid">
        <div className="form-group"><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="earned">Earn</option><option value="redeemed">Redeem</option></select></div>
        <div className="form-group"><label>Points</label><input type="number" value={form.points||''} onChange={e=>setForm({...form,points:parseInt(e.target.value)||0})}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
      </div>
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={addPoints}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}
function WebLeads(){
  const [leads,setLeads]=useState([]);
  const load=()=>api('GET','/crm-lifecycle/web-leads').then(setLeads).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function convert(id){try{await api('PATCH',`/crm-lifecycle/web-leads/${id}/convert`);alert('Moved to CRM!');load();}catch(e){alert(e.message);}}
  const sColor={new:'yellow',converted:'green',spam:'red'};
  return(<div>
    <div className="alert alert-blue">Integrate with your website: <code>POST /api/crm-lifecycle/web-leads/submit</code> with header <code>x-company-slug: demo-company</code></div>
    <div className="card" style={{padding:0,marginTop:16}}><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Message</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{leads.map(l=><tr key={l.id}><td style={{fontWeight:500}}>{l.name||'—'}</td><td>{l.company||'—'}</td><td style={{fontSize:12}}>{l.email||'—'}</td><td style={{fontSize:12}}>{l.phone||'—'}</td><td style={{fontSize:12,color:'#64748b',maxWidth:120}}>{l.message||'—'}</td><td style={{fontSize:12}}>{new Date(l.createdAt).toLocaleDateString('en-AE')}</td><td><span className={`badge badge-${sColor[l.status]||'gray'}`}>{l.status}</span></td><td>{l.status==='new'&&<button className="btn btn-sm btn-primary" onClick={()=>convert(l.id)}>→ CRM</button>}</td></tr>)}
      {leads.length===0&&<tr><td colSpan={8} className="empty">No web leads yet</td></tr>}
      </tbody>
    </table></div></div>
  </div>);
}

// ── Data Export ────────────────────────────────────────────────────────────────
function DataExport(){
  const [month,setMonth]=useState(`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}`);
  const [from,setFrom]=useState(`${new Date().getFullYear()}-01-01`);
  const [to,setTo]=useState(new Date().toISOString().split('T')[0]);
  const token=localStorage.getItem('erp_token');
  const BASE=window.location.port==='3000'?'http://localhost:5050':'';
  function download(url,filename){fetch(`${BASE}${url}`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.blob()).then(blob=>{const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=filename;a.click();URL.revokeObjectURL(u);});}
  const exports=[
    {label:'Invoices',     desc:'All invoices with VAT breakdown',  icon:'🧾',action:()=>download(`/api/export/invoices?from=${from}&to=${to}`,'invoices.csv')},
    {label:'Customers',    desc:'Full customer database',            icon:'👥',action:()=>download('/api/export/customers','customers.csv')},
    {label:'Products',     desc:'Inventory with prices & stock',     icon:'📦',action:()=>download('/api/export/products','products.csv')},
    {label:'Employees',    desc:'Staff list with document expiries', icon:'👤',action:()=>download('/api/export/employees','employees.csv')},
    {label:'Expenses',     desc:'All expenses by category',          icon:'💸',action:()=>download(`/api/export/expenses?from=${from}&to=${to}`,'expenses.csv')},
    {label:'Salary (WPS)', desc:'Payroll for selected month',        icon:'💳',action:()=>download(`/api/export/salary/${month}`,`salary_${month}.csv`)},
  ];
  return(<div>
    <div className="card"><h3>Export Settings</h3>
      <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
        <div className="form-group"><label>From Date</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>To Date</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{width:160}}/></div>
        <div className="form-group"><label>Salary Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
      </div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:14}}>
      {exports.map((e,i)=><div key={i} className="card" style={{cursor:'pointer',transition:'.15s'}} onClick={e.action} onMouseOver={ev=>ev.currentTarget.style.borderColor='#14B8A6'} onMouseOut={ev=>ev.currentTarget.style.borderColor='#e2e8f0'}>
        <div style={{fontSize:28,marginBottom:8}}>{e.icon}</div>
        <div style={{fontWeight:600,color:'#1e293b',marginBottom:4}}>{e.label}</div>
        <div style={{fontSize:12,color:'#64748b',marginBottom:12}}>{e.desc}</div>
        <div style={{fontSize:12,color:'#14B8A6',fontWeight:600}}>⬇ Download CSV</div>
      </div>)}
    </div>
    <div className="alert alert-blue" style={{marginTop:16}}>All exports open in Excel, Google Sheets or any spreadsheet app.</div>
  </div>);
}

// ── Org Chart ──────────────────────────────────────────────────────────────────
function OrgChart(){
  const [employees,setEmps]=useState([]);
  useEffect(()=>{api('GET','/employees').then(setEmps).catch(()=>{});},[]);
  const byDept={};
  employees.forEach(e=>{const d=e.department||'General';if(!byDept[d])byDept[d]=[];byDept[d].push(e);});
  return(<div>
    <div style={{overflowX:'auto',paddingBottom:16}}>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:20,padding:'20px 0',minWidth:600}}>
        <div style={{background:'linear-gradient(135deg,#14B8A6,#0d9488)',color:'#fff',borderRadius:10,padding:'14px 32px',fontWeight:700,fontSize:14,boxShadow:'0 4px 12px rgba(20,184,166,.3)',textAlign:'center'}}>
          DdotsMedia ERP<br/><span style={{fontSize:11,fontWeight:400,opacity:.8}}>{employees.length} Employees</span>
        </div>
        <div style={{width:2,height:24,background:'#cbd5e1'}}/>
        <div style={{display:'flex',gap:20,flexWrap:'wrap',justifyContent:'center',width:'100%'}}>
          {Object.entries(byDept).map(([dept,emps])=>(
            <div key={dept} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:0,minWidth:150}}>
              <div style={{background:'#f0fdf4',border:'2px solid #86efac',borderRadius:8,padding:'8px 16px',fontWeight:700,color:'#16a34a',fontSize:13,marginBottom:0,textAlign:'center'}}>{dept}<br/><span style={{fontSize:11,fontWeight:400,color:'#64748b'}}>{emps.length} staff</span></div>
              <div style={{width:2,height:12,background:'#cbd5e1'}}/>
              <div style={{width:'100%',borderTop:'2px solid #e2e8f0',paddingTop:12,display:'flex',flexDirection:'column',gap:6}}>
                {emps.map(e=><div key={e.id} style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:6,padding:'6px 10px',fontSize:12,textAlign:'center',boxShadow:'0 1px 2px rgba(0,0,0,.04)'}}>
                  <div style={{fontWeight:600,color:'#1e293b'}}>{e.name}</div>
                  <div style={{color:'#64748b',fontSize:11}}>{e.designation||'Staff'}</div>
                </div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>);
}

// ── Arabic Language Toggle ─────────────────────────────────────────────────────
function useLanguage(){
  const [lang,setLang]=useState(()=>localStorage.getItem('erp_lang')||'en');
  function toggle(){const next=lang==='en'?'ar':'en';setLang(next);localStorage.setItem('erp_lang',next);document.documentElement.dir=next==='ar'?'rtl':'ltr';document.documentElement.lang=next;}
  return{lang,toggle,isArabic:lang==='ar'};
}

// ── 360° Feedback ─────────────────────────────────────────────────────────────
function Feedback360(){
  const [employees,setEmps]=useState([]);const [reviews,setReviews]=useState([]);const [modal,setModal]=useState(false);const [form,setForm]=useState({rating:5,relationship:'peer'});const [filterEmp,setFilterEmp]=useState('');
  const load=()=>{if(filterEmp)api('GET',`/hr-perf/reviews?employeeId=${filterEmp}`).then(setReviews).catch(()=>{});};
  useEffect(()=>{api('GET','/employees').then(setEmps);},[]);
  useEffect(()=>{load();},[filterEmp]);
  async function save(){try{await api('POST','/hr-perf/reviews',{...form,employeeId:filterEmp,period:`360-${new Date().getFullYear()}`});setModal(false);setForm({rating:5,relationship:'peer'});load();}catch(e){alert(e.message);}}
  const stars=n=>'★'.repeat(Math.round(n||0))+'☆'.repeat(5-Math.round(n||0));
  return(<div>
    <div className="alert alert-blue">360° feedback collects reviews from peers, managers, and direct reports for a complete performance picture.</div>
    <div className="toolbar">
      <div className="form-group"><label>Employee Being Reviewed</label><select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} style={{width:220}}><option value="">Select employee...</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
      {filterEmp&&<button className="btn btn-primary" onClick={()=>setModal(true)}>+ Submit Feedback</button>}
    </div>
    {filterEmp&&reviews.length>0&&<>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        {[['Technical',reviews.reduce((s,r)=>s+r.technicalScore,0)/reviews.length],['Communication',reviews.reduce((s,r)=>s+r.communicationScore,0)/reviews.length],['Teamwork',reviews.reduce((s,r)=>s+r.teamworkScore,0)/reviews.length],['Leadership',reviews.reduce((s,r)=>s+r.leadershipScore,0)/reviews.length]].map(([l,v])=><div key={l} className="stat"><div className="label">{l}</div><div className="value" style={{color:v>=4?'#16a34a':v>=3?'#d97706':'#dc2626',fontSize:18}}>{(v||0).toFixed(1)}/5</div></div>)}
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Period</th><th>Overall</th><th>Strengths</th><th>Improvements</th></tr></thead>
        <tbody>{reviews.map(r=><tr key={r.id}><td style={{fontSize:12}}>{r.period}</td><td style={{color:r.overallRating>=4?'#16a34a':r.overallRating>=3?'#d97706':'#dc2626',fontWeight:700}}>{stars(r.overallRating)}</td><td style={{fontSize:12,maxWidth:160,color:'#64748b'}}>{r.strengths||'—'}</td><td style={{fontSize:12,maxWidth:160,color:'#64748b'}}>{r.improvements||'—'}</td></tr>)}
        </tbody>
      </table></div></div>
    </>}
    {filterEmp&&reviews.length===0&&<div className="empty">No feedback submitted for this employee yet.</div>}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal" style={{maxWidth:520}}><h2>Submit 360° Feedback</h2>
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>Your Relationship</label><select value={form.relationship} onChange={e=>setForm({...form,relationship:e.target.value})}>{['manager','peer','direct report','self'].map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}</select></div>
      </div>
      <div style={{background:'#f8fafc',borderRadius:8,padding:16,marginBottom:16}}>
        <div style={{fontSize:13,fontWeight:600,marginBottom:12}}>Ratings (1–5)</div>
        <div className="form-grid">
          {[['technicalScore','Technical Skills'],['communicationScore','Communication'],['teamworkScore','Teamwork'],['leadershipScore','Leadership']].map(([k,l])=><div key={k} className="form-group"><label>{l}</label><select value={form[k]||''} onChange={e=>setForm({...form,[k]:parseFloat(e.target.value)})}><option value="">Select...</option>{[1,2,3,4,5].map(v=><option key={v} value={v}>{v} / 5</option>)}</select></div>)}
        </div>
      </div>
      {[['strengths','Strengths'],['improvements','Areas for Improvement'],['goals','Suggested Goals']].map(([k,l])=><div key={k} className="form-group" style={{marginBottom:12}}><label>{l}</label><textarea value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})} style={{minHeight:50}}/></div>)}
      <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Submit Feedback</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
    </div></div>}
  </div>);
}

// ── Custom Report Builder ──────────────────────────────────────────────────────
function ReportBuilder(){
  const [source,setSource]=useState('invoices');
  const [fields,setFields]=useState([]);
  const [selectedFields,setSelectedFields]=useState([]);
  const [filters,setFilters]=useState([{field:'',operator:'=',value:''}]);
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(false);
  const SOURCES={
    invoices:{label:'Invoices',fields:['number','date','status','subtotal','vatAmount','total','paid'],joins:{customer:'customerName'}},
    customers:{label:'Customers',fields:['code','name','email','phone','city','type','balance']},
    products:{label:'Products',fields:['code','name','category','unit','costPrice','sellPrice','stock','minStock']},
    employees:{label:'Employees',fields:['empNo','name','designation','department','nationality','basicSalary']},
    expenses:{label:'Expenses',fields:['date','category','description','amount','vatAmount','payMethod']},
  };
  const src=SOURCES[source]||SOURCES.invoices;
  useEffect(()=>{setSelectedFields(src.fields.slice(0,4));setData(null);},[source]);
  function toggleField(f){setSelectedFields(s=>s.includes(f)?s.filter(x=>x!==f):[...s,f]);}
  async function runReport(){
    setLoading(true);setData(null);
    try{
      // Build query params
      const params=new URLSearchParams({source,fields:selectedFields.join(',')});
      filters.filter(f=>f.field&&f.value).forEach((f,i)=>{params.append(`filter_field_${i}`,f.field);params.append(`filter_op_${i}`,f.operator);params.append(`filter_val_${i}`,f.value);});
      const token=localStorage.getItem('erp_token');
      const BASE=window.location.port==='3000'?'http://localhost:5050':'';
      // Use existing export endpoints as data source
      const res=await fetch(`${BASE}/api/export/${source}`,{headers:{Authorization:`Bearer ${token}`}});
      const text=await res.text();
      // Parse CSV
      const lines=text.trim().split('\n');
      const headers=lines[0].split(',').map(h=>h.replace(/"/g,''));
      const rows=lines.slice(1).map(l=>{const vals=l.split(',').map(v=>v.replace(/"/g,''));const obj={};headers.forEach((h,i)=>obj[h]=vals[i]);return obj;});
      // Filter to selected fields
      const filtered=rows.map(r=>Object.fromEntries(selectedFields.filter(f=>r[f]!==undefined).map(f=>[f,r[f]])));
      setData({headers:selectedFields,rows:filtered});
    }catch(e){alert('Report failed: '+e.message);}
    setLoading(false);
  }
  function downloadCSV(){if(!data)return;const csv=[data.headers.join(','),...data.rows.map(r=>data.headers.map(h=>`"${r[h]||''}"`).join(','))].join('\n');const a=document.createElement('a');a.href='data:text/csv,'+encodeURIComponent(csv);a.download='custom_report.csv';a.click();}
  return(<div>
    <div className="card"><h3>Report Builder</h3>
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>Data Source</label><select value={source} onChange={e=>setSource(e.target.value)}>{Object.entries(SOURCES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></div>
      </div>
      <div style={{marginBottom:16}}><div style={{fontSize:12,color:'#64748b',marginBottom:8,fontWeight:600,textTransform:'uppercase',letterSpacing:.5}}>Select Fields to Include</div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          {src.fields.map(f=><button key={f} className={`btn btn-sm ${selectedFields.includes(f)?'btn-primary':'btn-ghost'}`} onClick={()=>toggleField(f)}>{f}</button>)}
        </div>
      </div>
      <div style={{display:'flex',gap:10}}>
        <button className="btn btn-primary" onClick={runReport} disabled={loading||selectedFields.length===0}>{loading?<><Spinner/> Running...</>:'Run Report'}</button>
        {data&&<button className="btn btn-ghost" onClick={downloadCSV}>⬇ Download CSV</button>}
      </div>
    </div>
    {data&&<div className="card" style={{padding:0}}>
      <div style={{padding:'12px 16px',borderBottom:'1px solid #f1f5f9',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{fontWeight:600,fontSize:13}}>{data.rows.length} rows</span>
        <button className="btn btn-ghost btn-sm" onClick={downloadCSV}>⬇ Download</button>
      </div>
      <div className="table-wrap"><table>
        <thead><tr>{data.headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{data.rows.slice(0,50).map((r,i)=><tr key={i}>{data.headers.map(h=><td key={h} style={{fontSize:12}}>{r[h]||'—'}</td>)}</tr>)}</tbody>
      </table></div>
      {data.rows.length>50&&<div style={{padding:'10px 16px',fontSize:12,color:'#64748b',borderTop:'1px solid #f1f5f9'}}>Showing first 50 rows. Download CSV for full data.</div>}
    </div>}
  </div>);
}

// ── Invoice OCR / AI Scanning ──────────────────────────────────────────────────
function InvoiceOCR(){
  const [text,setText]=useState('');
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  async function scan(){
    if(!text.trim())return;
    setLoading(true);setResult(null);
    try{
      const d=await api('POST','/ai/chat',{message:`Extract structured invoice data from this text and return JSON with fields: vendor, invoiceNumber, date, lineItems (array of {description, qty, unitPrice, vatRate, total}), subtotal, vatAmount, grandTotal, notes. Text:\n\n${text}`});
      // Try to parse JSON from response
      const match=(d.result||'').match(/\{[\s\S]*\}/);
      if(match){try{setResult(JSON.parse(match[0]));}catch{setResult({raw:d.result});}}
      else setResult({raw:d.result});
    }catch(e){alert(e.message);}
    setLoading(false);
  }
  const aed=n=>`AED ${(n||0).toFixed(2)}`;
  return(<div>
    <div className="alert alert-purple">✦ Paste invoice text from a PDF or image (after copying text) and AI will extract all fields automatically.</div>
    <div className="card"><h3>Paste Invoice Text</h3>
      <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Paste invoice content here — vendor name, items, totals, dates..." style={{width:'100%',minHeight:140,marginBottom:14}}/>
      <button className="btn btn-ai" onClick={scan} disabled={loading||!text.trim()}>{loading?<><Spinner/> Scanning...</>:'✦ Extract Invoice Data'}</button>
    </div>
    {result&&<div className="card">
      <h3>Extracted Data</h3>
      {result.raw?<pre style={{fontSize:12,color:'#475569',whiteSpace:'pre-wrap'}}>{result.raw}</pre>:<>
        <div className="form-grid" style={{marginBottom:16}}>
          {[['Vendor',result.vendor],['Invoice #',result.invoiceNumber],['Date',result.date],['Subtotal',aed(result.subtotal)],['VAT',aed(result.vatAmount)],['Total',aed(result.grandTotal)]].map(([l,v])=>v&&<div key={l} className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontWeight:600}}>{v}</span></div>)}
        </div>
        {result.lineItems?.length>0&&<><div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Line Items</div>
        <table><thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
        <tbody>{result.lineItems.map((it,i)=><tr key={i}><td>{it.description}</td><td>{it.qty}</td><td>{aed(it.unitPrice)}</td><td>{aed(it.total)}</td></tr>)}</tbody></table></>}
        <div style={{marginTop:14,display:'flex',gap:8}}><button className="btn btn-primary" onClick={()=>{window.alert('Use these extracted details to create a Bill in Purchasing → Bills');}}>→ Create Bill from this Data</button></div>
      </>}
    </div>}
  </div>);
}

// ── Workflow Automation ────────────────────────────────────────────────────────
function WorkflowAutomation(){
  const TEMPLATES=[
    {id:'low_stock',   title:'Low Stock Alert',     trigger:'When stock falls below minimum',    actions:['Send notification to manager','Add to purchase requisition'],       icon:'📦',active:true},
    {id:'overdue_inv', title:'Overdue Invoice',      trigger:'When invoice is 30+ days overdue',  actions:['Mark as overdue','Send reminder notification'],                    icon:'🧾',active:true},
    {id:'doc_expiry',  title:'Document Expiry',      trigger:'30 days before visa/passport expiry',actions:['Send alert notification','Add to HR task list'],                icon:'📋',active:true},
    {id:'leave_approval',title:'Leave Approval',     trigger:'When leave is submitted',           actions:['Notify manager','Auto-approve if balance available'],             icon:'📅',active:false},
    {id:'new_customer',title:'New Customer Welcome', trigger:'When customer is created',          actions:['Add welcome note','Assign account manager'],                      icon:'👥',active:false},
    {id:'pdc_due',     title:'PDC Cheque Due',        trigger:'7 days before cheque date',         actions:['Send payment reminder','Update PDC status'],                      icon:'🏦',active:false},
    {id:'salary_due',  title:'Salary Processing',    trigger:'25th of every month',               actions:['Generate salary for all employees','Send WPS notification'],       icon:'💳',active:false},
    {id:'vat_return',  title:'VAT Return Reminder',  trigger:'20 days before quarter end',        actions:['Notify accountant','Pre-calculate VAT amounts'],                  icon:'📑',active:false},
  ];
  const [automations,setAutomations]=useState(TEMPLATES);
  function toggle(id){setAutomations(a=>a.map(x=>x.id===id?{...x,active:!x.active}:x));}
  return(<div>
    <div className="alert alert-purple">✦ These automations run automatically in the background. The notification system already runs many of these. Toggle additional workflows on/off.</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
      {automations.map(w=><div key={w.id} className="card" style={{borderLeft:`4px solid ${w.active?'#14B8A6':'#e2e8f0'}`}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
          <div style={{display:'flex',gap:10,alignItems:'center'}}>
            <span style={{fontSize:22}}>{w.icon}</span>
            <div><div style={{fontWeight:700,fontSize:13,color:'#1e293b'}}>{w.title}</div><div style={{fontSize:12,color:'#64748b',marginTop:2}}>{w.trigger}</div></div>
          </div>
          <button onClick={()=>toggle(w.id)} style={{background:w.active?'#14B8A6':'#e2e8f0',border:'none',borderRadius:20,width:44,height:24,cursor:'pointer',transition:'.2s',position:'relative'}}>
            <span style={{position:'absolute',top:3,left:w.active?22:3,width:18,height:18,background:'#fff',borderRadius:'50%',transition:'.2s',display:'block'}}/>
          </button>
        </div>
        <div><div style={{fontSize:11,color:'#94a3b8',marginBottom:4,fontWeight:600,textTransform:'uppercase',letterSpacing:.5}}>Actions</div>
          {w.actions.map((a,i)=><div key={i} style={{fontSize:12,color:'#475569',padding:'3px 0',display:'flex',gap:6,alignItems:'center'}}><span style={{color:'#14B8A6'}}>→</span>{a}</div>)}
        </div>
        <div style={{marginTop:10,display:'flex',justifyContent:'flex-end'}}><span className={`badge badge-${w.active?'green':'gray'}`}>{w.active?'Active':'Inactive'}</span></div>
      </div>)}
    </div>
  </div>);
}


// ── Language Toggle Component ──────────────────────────────────────────────────
function LangToggle(){
  const [lang,setLang]=useState(()=>localStorage.getItem('erp_lang')||'en');
  function toggle(){
    const next=lang==='en'?'ar':'en';
    setLang(next);
    localStorage.setItem('erp_lang',next);
    document.documentElement.dir=next==='ar'?'rtl':'ltr';
    document.documentElement.lang=next;
    document.body.style.fontFamily=next==='ar'?'\'Segoe UI\',\'Arial Unicode MS\',sans-serif':'\'DM Sans\',sans-serif';
  }
  return(
    <button onClick={toggle} style={{background:'none',border:'1px solid #e2e8f0',borderRadius:6,padding:'4px 10px',cursor:'pointer',fontSize:13,color:'#475569',fontWeight:600,display:'flex',alignItems:'center',gap:4}}>
      {lang==='en'?<><span style={{fontSize:15}}>🇦🇪</span> عربي</>:<><span style={{fontSize:15}}>🇬🇧</span> EN</>}
    </button>
  );
}

// ── Data Import Module ─────────────────────────────────────────────────────────
function DataImport(){
  const [tab,setTab]=useState('customers');
  const [file,setFile]=useState(null);
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [dragOver,setDragOver]=useState(false);
  const token=localStorage.getItem('erp_token');
  const BASE=window.location.port==='3000'?'http://localhost:5050':'';

  const IMPORTERS={
    customers: {label:'Customers',    icon:'👥', desc:'Import customer list with contact details and TRN'},
    products:  {label:'Products',     icon:'📦', desc:'Import product catalog with prices and stock levels'},
    employees: {label:'Employees',    icon:'👤', desc:'Import employee records with document expiry dates'},
    suppliers: {label:'Suppliers',    icon:'🏭', desc:'Import supplier list with contact and TRN details'},
    expenses:  {label:'Expenses',     icon:'💸', desc:'Import expense records with categories and amounts'},
    invoices:  {label:'Invoices',     icon:'🧾', desc:'Import invoices (one row per line item, grouped by customer+date)'},
  };

  function downloadTemplate(type){
    const a=document.createElement('a');
    a.href=`${BASE}/api/import/template/${type}`;
    fetch(a.href,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.blob()).then(blob=>{
      const u=URL.createObjectURL(blob);const link=document.createElement('a');
      link.href=u;link.download=`import_${type}_template.xlsx`;link.click();URL.revokeObjectURL(u);
    });
  }

  async function doImport(){
    if(!file){alert('Please select a file first');return;}
    setLoading(true);setResult(null);
    try{
      const formData=new FormData();
      formData.append('file',file);
      const res=await fetch(`${BASE}/api/import/${tab}`,{
        method:'POST',
        headers:{Authorization:`Bearer ${token}`},
        body:formData
      });
      const d=await res.json();
      if(!res.ok)throw new Error(d.error||'Import failed');
      setResult(d);
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  function handleDrop(e){
    e.preventDefault();setDragOver(false);
    const f=e.dataTransfer.files[0];
    if(f)setFile(f);
  }

  return(<div>
    {/* Importer selector */}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12,marginBottom:24}}>
      {Object.entries(IMPORTERS).map(([key,imp])=>(
        <div key={key} onClick={()=>{setTab(key);setFile(null);setResult(null);}}
          className="card" style={{cursor:'pointer',textAlign:'center',padding:'14px 10px',borderColor:tab===key?'#14B8A6':'#e2e8f0',borderWidth:tab===key?2:1,background:tab===key?'#f0fdf4':'#fff'}}>
          <div style={{fontSize:28,marginBottom:6}}>{imp.icon}</div>
          <div style={{fontWeight:700,fontSize:13,color:tab===key?'#0f766e':'#1e293b'}}>{imp.label}</div>
        </div>
      ))}
    </div>

    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
      {/* Step 1: Download template */}
      <div className="card">
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
          <div style={{width:28,height:28,background:'#14B8A6',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:13}}>1</div>
          <h3 style={{margin:0}}>Download Template</h3>
        </div>
        <p style={{fontSize:13,color:'#64748b',marginBottom:16}}>{IMPORTERS[tab]?.desc}</p>
        <button className="btn btn-ghost" onClick={()=>downloadTemplate(tab)}>
          <span style={{fontSize:16}}>📥</span> Download {IMPORTERS[tab]?.label} Template (.xlsx)
        </button>
        <div style={{marginTop:14,padding:12,background:'#f8fafc',borderRadius:8}}>
          <div style={{fontSize:12,fontWeight:600,color:'#475569',marginBottom:6}}>Template includes:</div>
          <div style={{fontSize:12,color:'#64748b'}}>✓ All required column headers</div>
          <div style={{fontSize:12,color:'#64748b'}}>✓ Sample data row for reference</div>
          <div style={{fontSize:12,color:'#64748b'}}>✓ Instructions sheet</div>
          <div style={{fontSize:12,color:'#64748b'}}>✓ Compatible with Excel & Google Sheets</div>
        </div>
      </div>

      {/* Step 2: Upload file */}
      <div className="card">
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
          <div style={{width:28,height:28,background:'#14B8A6',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:13}}>2</div>
          <h3 style={{margin:0}}>Upload Your File</h3>
        </div>

        {/* Drop zone */}
        <div onDragOver={e=>{e.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={handleDrop}
          style={{border:`2px dashed ${dragOver?'#14B8A6':'#e2e8f0'}`,borderRadius:10,padding:'28px 20px',textAlign:'center',background:dragOver?'#f0fdf4':'#f8fafc',cursor:'pointer',marginBottom:14,transition:'.2s'}}
          onClick={()=>document.getElementById('file-input-'+tab).click()}>
          <div style={{fontSize:32,marginBottom:8}}>{file?'📄':'📂'}</div>
          {file?(
            <div>
              <div style={{fontWeight:600,color:'#16a34a',fontSize:14}}>{file.name}</div>
              <div style={{fontSize:12,color:'#64748b',marginTop:4}}>{(file.size/1024).toFixed(1)} KB — ready to import</div>
            </div>
          ):(
            <div>
              <div style={{fontWeight:600,color:'#475569',fontSize:13}}>Drop your file here</div>
              <div style={{fontSize:12,color:'#94a3b8',marginTop:4}}>or click to browse</div>
              <div style={{fontSize:11,color:'#cbd5e1',marginTop:4}}>Supports .xlsx, .xls, .csv</div>
            </div>
          )}
          <input id={'file-input-'+tab} type="file" accept=".xlsx,.xls,.csv" style={{display:'none'}} onChange={e=>setFile(e.target.files[0])}/>
        </div>

        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'10px'}} onClick={doImport} disabled={loading||!file}>
          {loading?<><Spinner/> Importing...</>:<><span style={{fontSize:16}}>⬆</span> Import {IMPORTERS[tab]?.label}</>}
        </button>
      </div>
    </div>

    {/* Result */}
    {result&&<div className="card" style={{borderColor:result.errors?.length>0?'#f59e0b':'#16a34a',borderWidth:2,marginTop:4}}>
      <h3 style={{marginBottom:14,color:result.errors?.length>0?'#d97706':'#16a34a'}}>
        {result.errors?.length>0?'Import completed with warnings':'Import Successful ✓'}
      </h3>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))',gap:12,marginBottom:16}}>
        {[
          {l:'Total Rows',    v:result.total||0,   c:'#2563eb'},
          {l:'Created',       v:result.created||0, c:'#16a34a'},
          {l:'Updated',       v:result.updated||0, c:'#7c3aed'},
          {l:'Errors',        v:result.errors?.length||0, c:'#dc2626'},
        ].map(s=><div key={s.l} style={{background:'#f8fafc',borderRadius:8,padding:'10px 14px'}}>
          <div style={{fontSize:11,color:'#64748b',marginBottom:2}}>{s.l}</div>
          <div style={{fontSize:20,fontWeight:700,color:s.c}}>{s.v}</div>
        </div>)}
      </div>
      {result.errors?.length>0&&<>
        <div style={{fontSize:13,fontWeight:600,color:'#dc2626',marginBottom:8}}>Errors ({result.errors.length}):</div>
        <div style={{background:'#fef2f2',borderRadius:8,padding:12,maxHeight:160,overflowY:'auto'}}>
          {result.errors.map((e,i)=><div key={i} style={{fontSize:12,color:'#dc2626',padding:'2px 0'}}>⚠ {e}</div>)}
        </div>
      </>}
      <div style={{marginTop:14,fontSize:13,color:'#64748b'}}>
        {result.created>0&&`${result.created} new records added. `}
        {result.updated>0&&`${result.updated} existing records updated. `}
      </div>
    </div>}

    {/* Tips */}
    <div className="card" style={{marginTop:4,background:'#f8fafc'}}>
      <h3 style={{marginBottom:10}}>💡 Import Tips</h3>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {[
          ['Download the template first','The template has the exact column names needed'],
          ['Delete the sample row','Remove the example row before adding your data'],
          ['Dates format: YYYY-MM-DD','e.g. 2026-04-15 — Excel date cells also work'],
          ['Existing records are updated','If code/empNo already exists, it will be updated'],
          ['Blank optional fields are OK','Only the required fields must be filled'],
          ['Max 10MB file size','Split large files into multiple imports if needed'],
        ].map(([t,d],i)=><div key={i} style={{display:'flex',gap:8}}>
          <span style={{color:'#14B8A6',flexShrink:0}}>✓</span>
          <div><div style={{fontSize:13,fontWeight:500,color:'#1e293b'}}>{t}</div><div style={{fontSize:12,color:'#64748b'}}>{d}</div></div>
        </div>)}
      </div>
    </div>
  </div>);
}



// ══════════════════════════════════════════════════════════════════════════════
// NEW FEATURES BATCH
// ══════════════════════════════════════════════════════════════════════════════

// ── Enhanced Dashboard ────────────────────────────────────────────────────────
function Dashboard(){
  const [data,setData]=useState(null);
  const [dark,setDark]=useState(()=>localStorage.getItem('erp_dark')==='1');
  const {result:ai,loading:aiL,run:runAI}=useAI('cash-flow-forecast');
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;

  useEffect(()=>{
    api('GET','/dashboard').then(setData).catch(()=>{});
  },[]);

  // Quick actions
  const quickActions=[
    {label:'New Invoice',    icon:'🧾', page:'invoices'},
    {label:'New Customer',   icon:'👥', page:'customers'},
    {label:'New Expense',    icon:'💸', page:'expenses'},
    {label:'Add Employee',   icon:'👤', page:'employees'},
    {label:'New Quotation',  icon:'📃', page:'quotations'},
    {label:'Stock Movement', icon:'🔄', page:'inventory'},
  ];

  if(!data)return <div className="empty">Loading dashboard...</div>;

  const topCustomers=data.topCustomers||[];
  const monthlyData=data.monthlyData||[];
  const maxRevenue=Math.max(...monthlyData.map(m=>m.revenue||0),1);
  const maxExpense=Math.max(...monthlyData.map(m=>m.expenses||0),1);

  return(<div>
    {/* Quick Actions */}
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>
      {quickActions.map(a=>(
        <button key={a.page} className="btn btn-ghost" style={{gap:6,fontSize:13}}
          onClick={()=>document.dispatchEvent(new CustomEvent('navigate',{detail:a.page}))}>
          <span>{a.icon}</span>{a.label}
        </button>
      ))}
      <button className="btn btn-ai btn-sm" style={{marginLeft:'auto'}} onClick={()=>runAI({})} disabled={aiL}>
        AI {aiL&&<Spinner/>}
      </button>
    </div>

    <AIBox text={ai} loading={aiL}/>

    {/* KPI Stats */}
    <div className="stat-grid" style={{marginTop:ai?16:0}}>
      {[
        {l:'Total Revenue',    v:aed(data.totalRevenue),    c:'#0f766e'},
        {l:'Outstanding',      v:aed(data.outstanding),     c:'#dc2626'},
        {l:'This Month',       v:aed(data.monthRevenue),    c:'#2563eb'},
        {l:'Customers',        v:data.customers,            c:'#2563eb'},
        {l:'Employees',        v:data.employees,            c:'#16a34a'},
        {l:'Products',         v:data.products,             c:'#0369a1'},
        {l:'Pending PDC',      v:data.pendingPDC,           c:'#7c3aed'},
        {l:'Monthly Expenses', v:aed(data.monthlyExpenses), c:'#c2410c'},
      ].map((s,i)=><div className="stat" key={i}>
        <div className="label">{s.l}</div>
        <div className="value" style={{color:s.c,fontSize:18}}>{s.v}</div>
      </div>)}
    </div>

    <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:16,marginTop:16}}>
      {/* Revenue vs Expenses Chart */}
      <div className="card">
        <h3 style={{marginBottom:16}}>Revenue vs Expenses (6 Months)</h3>
        {monthlyData.length>0?(
          <div style={{display:'flex',gap:8,alignItems:'flex-end',height:140}}>
            {monthlyData.slice(-6).map((m,i)=>(
              <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
                <div style={{width:'100%',display:'flex',gap:2,alignItems:'flex-end',height:100}}>
                  <div style={{flex:1,background:'#14B8A6',borderRadius:'3px 3px 0 0',height:`${(m.revenue||0)/maxRevenue*100}%`,minHeight:2,transition:'.3s'}} title={`Revenue: ${aed(m.revenue)}`}/>
                  <div style={{flex:1,background:'#ef4444',borderRadius:'3px 3px 0 0',height:`${(m.expenses||0)/maxExpense*100}%`,minHeight:2,transition:'.3s'}} title={`Expenses: ${aed(m.expenses)}`}/>
                </div>
                <div style={{fontSize:10,color:'#94a3b8',textAlign:'center'}}>{m.month}</div>
              </div>
            ))}
          </div>
        ):<div style={{color:'#94a3b8',fontSize:13,textAlign:'center',padding:'40px 0'}}>No data yet — add invoices and expenses to see chart</div>}
        <div style={{display:'flex',gap:16,marginTop:10,justifyContent:'center'}}>
          <div style={{display:'flex',alignItems:'center',gap:5,fontSize:12}}><div style={{width:10,height:10,background:'#14B8A6',borderRadius:2}}/><span style={{color:'#64748b'}}>Revenue</span></div>
          <div style={{display:'flex',alignItems:'center',gap:5,fontSize:12}}><div style={{width:10,height:10,background:'#ef4444',borderRadius:2}}/><span style={{color:'#64748b'}}>Expenses</span></div>
        </div>
      </div>

      {/* Top Customers */}
      <div className="card">
        <h3 style={{marginBottom:12}}>Top Customers</h3>
        {topCustomers.length>0?topCustomers.slice(0,5).map((c,i)=>(
          <div key={i} className="stat-mini">
            <div>
              <div style={{fontSize:13,fontWeight:500}}>{c.name}</div>
              <div style={{fontSize:11,color:'#94a3b8'}}>{c.invoiceCount||0} invoices</div>
            </div>
            <div style={{fontWeight:700,color:'#16a34a',fontSize:13}}>{aed(c.totalRevenue)}</div>
          </div>
        )):<div style={{color:'#94a3b8',fontSize:13}}>No invoices yet</div>}
      </div>
    </div>

    {/* Overdue + Expiring alerts */}
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginTop:16}}>
      <div className="card">
        <h3 style={{marginBottom:12,color:'#dc2626'}}>Overdue Invoices</h3>
        {(data.overdueInvoices||[]).slice(0,5).map(inv=>(
          <div key={inv.id} className="stat-mini">
            <div><div style={{fontSize:13,fontWeight:500}}>{inv.number}</div><div style={{fontSize:11,color:'#94a3b8'}}>{inv.customerName}</div></div>
            <div style={{fontWeight:700,color:'#dc2626'}}>{aed(inv.total-inv.paid)}</div>
          </div>
        ))}
        {!(data.overdueInvoices||[]).length&&<div style={{color:'#94a3b8',fontSize:13}}>No overdue invoices</div>}
      </div>
      <div className="card">
        <h3 style={{marginBottom:12,color:'#d97706'}}>Document Expiries (30 days)</h3>
        {(data.expiringDocs||[]).slice(0,5).map((e,i)=>(
          <div key={i} className="stat-mini">
            <div><div style={{fontSize:13,fontWeight:500}}>{e.name}</div><div style={{fontSize:11,color:'#94a3b8'}}>{e.docType}</div></div>
            <div style={{fontWeight:600,color:'#d97706',fontSize:12}}>{new Date(e.expiry).toLocaleDateString('en-AE')}</div>
          </div>
        ))}
        {!(data.expiringDocs||[]).length&&<div style={{color:'#94a3b8',fontSize:13}}>No documents expiring soon</div>}
      </div>
    </div>
  </div>);
}

// ── Invoice Print/PDF View ─────────────────────────────────────────────────────
function InvoicePrintView({invoice, items, customer, company, onClose}){
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  function print(){window.print();}
  return(
    <div className="modal-bg">
      <div style={{background:'#fff',width:'100%',maxWidth:750,maxHeight:'95vh',overflowY:'auto',borderRadius:12,padding:0}}>
        {/* Controls */}
        <div style={{display:'flex',gap:8,padding:'12px 16px',borderBottom:'1px solid #e2e8f0',background:'#f8fafc'}}>
          <button className="btn btn-primary btn-sm" onClick={print}>🖨 Print / Save PDF</button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
        {/* Invoice */}
        <div id="print-area" style={{padding:40}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:32}}>
            <div>
              <div style={{fontSize:22,fontWeight:800,color:'#14B8A6',marginBottom:4}}>{company?.companyName||'DdotsMedia ERP'}</div>
              <div style={{fontSize:12,color:'#64748b',lineHeight:1.6}}>{company?.address||''}<br/>{company?.phone||''}<br/>{company?.email||''}<br/>TRN: {company?.trn||'N/A'}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:28,fontWeight:800,color:'#1e293b'}}>INVOICE</div>
              <div style={{fontSize:14,color:'#14B8A6',fontWeight:700,marginTop:4}}>{invoice?.number}</div>
              <div style={{fontSize:12,color:'#64748b',marginTop:8}}>Date: {invoice?.date?new Date(invoice.date).toLocaleDateString('en-AE'):''}<br/>Due: {invoice?.dueDate?new Date(invoice.dueDate).toLocaleDateString('en-AE'):'—'}</div>
            </div>
          </div>
          <div style={{background:'#f8fafc',borderRadius:8,padding:'14px 16px',marginBottom:24}}>
            <div style={{fontSize:11,color:'#94a3b8',marginBottom:4,textTransform:'uppercase',letterSpacing:.5}}>Bill To</div>
            <div style={{fontWeight:700,fontSize:14}}>{customer?.name}</div>
            <div style={{fontSize:12,color:'#64748b'}}>{customer?.address||''} {customer?.city||''}</div>
            <div style={{fontSize:12,color:'#64748b'}}>TRN: {customer?.trn||'N/A'} | Tel: {customer?.phone||'—'}</div>
          </div>
          <table style={{width:'100%',borderCollapse:'collapse',marginBottom:24}}>
            <thead><tr style={{background:'#1e293b',color:'#fff'}}>
              <th style={{padding:'10px 12px',textAlign:'left',fontSize:12}}>Description</th>
              <th style={{padding:'10px 12px',textAlign:'right',fontSize:12}}>Qty</th>
              <th style={{padding:'10px 12px',textAlign:'right',fontSize:12}}>Unit Price</th>
              <th style={{padding:'10px 12px',textAlign:'right',fontSize:12}}>VAT%</th>
              <th style={{padding:'10px 12px',textAlign:'right',fontSize:12}}>Total</th>
            </tr></thead>
            <tbody>{(items||[]).map((it,i)=>(
              <tr key={i} style={{borderBottom:'1px solid #f1f5f9',background:i%2?'#f8fafc':'#fff'}}>
                <td style={{padding:'9px 12px',fontSize:13}}>{it.description}</td>
                <td style={{padding:'9px 12px',textAlign:'right',fontSize:13}}>{it.qty}</td>
                <td style={{padding:'9px 12px',textAlign:'right',fontSize:13}}>{aed(it.unitPrice)}</td>
                <td style={{padding:'9px 12px',textAlign:'right',fontSize:13}}>{it.vatRate}%</td>
                <td style={{padding:'9px 12px',textAlign:'right',fontWeight:600,fontSize:13}}>{aed(it.total)}</td>
              </tr>
            ))}</tbody>
          </table>
          <div style={{display:'flex',justifyContent:'flex-end'}}>
            <div style={{width:280}}>
              {[['Subtotal',invoice?.subtotal],['VAT Amount',invoice?.vatAmount]].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'5px 0',fontSize:13,borderBottom:'1px solid #f1f5f9'}}>
                  <span style={{color:'#64748b'}}>{l}</span><span>{aed(v)}</span>
                </div>
              ))}
              <div style={{display:'flex',justifyContent:'space-between',padding:'10px 0',fontWeight:800,fontSize:16,borderTop:'2px solid #1e293b',marginTop:4}}>
                <span>Total</span><span style={{color:'#14B8A6'}}>{aed(invoice?.total)}</span>
              </div>
              {invoice?.paid>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'5px 0',fontSize:13}}>
                <span style={{color:'#64748b'}}>Paid</span><span style={{color:'#16a34a'}}>{aed(invoice?.paid)}</span>
              </div>}
              {(invoice?.total-invoice?.paid)>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'5px 0',fontWeight:700,fontSize:14,color:'#dc2626'}}>
                <span>Balance Due</span><span>{aed(invoice?.total-invoice?.paid)}</span>
              </div>}
            </div>
          </div>
          {company?.invoiceTerms&&<div style={{marginTop:24,padding:14,background:'#f8fafc',borderRadius:8,fontSize:12,color:'#64748b'}}>
            <strong>Terms & Conditions:</strong> {company.invoiceTerms}
          </div>}
          {company?.invoiceFooter&&<div style={{marginTop:12,textAlign:'center',fontSize:12,color:'#94a3b8'}}>{company.invoiceFooter}</div>}
        </div>
        <style>{`@media print{.modal-bg{position:static!important}.btn{display:none!important}#print-area{padding:20px}}`}</style>
      </div>
    </div>
  );
}

// ── User Management ────────────────────────────────────────────────────────────
function UserManagement(){
  const [users,setUsers]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({role:'staff'});
  const [err,setErr]=useState('');
  const load=()=>api('GET','/auth/users').then(setUsers).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function save(){
    setErr('');
    try{await api('POST','/auth/users',form);setModal(false);setForm({role:'staff'});load();}
    catch(e){setErr(e.message);}
  }
  async function toggleUser(id,active){
    try{await api('PATCH',`/auth/users/${id}`,{active:active?0:1});load();}catch(e){alert(e.message);}
  }
  async function resetPassword(id){
    const pass=prompt('Enter new password (min 6 chars):');
    if(!pass||pass.length<6)return;
    try{await api('PATCH',`/auth/users/${id}/password`,{password:pass});alert('Password updated!');}catch(e){alert(e.message);}
  }
  const roleColor={admin:'purple',manager:'blue',accountant:'teal',staff:'gray',viewer:'gray'};
  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add User</button></div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{users.map(u=><tr key={u.id}>
        <td style={{fontWeight:500}}>{u.name}</td>
        <td style={{fontSize:12}}>{u.email}</td>
        <td><span className={`badge badge-${roleColor[u.role]||'gray'}`}>{u.role}</span></td>
        <td><span className={`badge badge-${u.active?'green':'red'}`}>{u.active?'Active':'Inactive'}</span></td>
        <td style={{display:'flex',gap:6}}>
          <button className="btn btn-sm btn-ghost" onClick={()=>resetPassword(u.id)}>Reset Password</button>
          <button className={`btn btn-sm ${u.active?'btn-danger':'btn-primary'}`} onClick={()=>toggleUser(u.id,u.active)}>{u.active?'Disable':'Enable'}</button>
        </td>
      </tr>)}
      {users.length===0&&<tr><td colSpan={5} className="empty">No users yet</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:420}}><h2>Add User</h2>
        {err&&<div className="alert alert-red">{err}</div>}
        <div className="form-grid">
          <div className="form-group"><label>Full Name</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
          <div className="form-group"><label>Email</label><input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})}/></div>
          <div className="form-group"><label>Password</label><input type="password" value={form.password||''} onChange={e=>setForm({...form,password:e.target.value})}/></div>
          <div className="form-group"><label>Role</label>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              {['admin','manager','accountant','staff','viewer'].map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
            </select>
          </div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={save}>Create User</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}
  </div>);
}

// ── WPS SIF Export ─────────────────────────────────────────────────────────────
function WPSExport(){
  const [month,setMonth]=useState(`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}`);
  const [salaries,setSalaries]=useState([]);
  const [settings,setSettings]=useState({});
  const load=()=>{
    api('GET',`/salary/${month}`).then(setSalaries).catch(()=>{});
    api('GET','/settings/company').then(setSettings).catch(()=>{});
  };
  useEffect(()=>{load();},[month]);

  function generateSIF(){
    if(!salaries.length){alert('No salary data for this month. Generate salaries first.');return;}
    const trn=settings.trn||'100000000000003';
    const bankCode=settings.bankCode||'033';
    const lines=[];
    // SIF Header
    lines.push(`EDB|${trn}|${bankCode}|${month.replace('-','')}|${salaries.length}|${salaries.reduce((s,r)=>s+(r.netSalary||0),0).toFixed(2)}`);
    // Employee records
    salaries.forEach(s=>{
      const empIban=s.employee?.iban||s.employee?.bankAccount||'AE000000000000000000000';
      lines.push(`EDR|${s.employee?.empNo||''}|${s.employee?.name||''}|${empIban}|${(s.netSalary||0).toFixed(2)}|AED|${month.replace('-','')}`);
    });
    lines.push(`EDF|${salaries.length}|${salaries.reduce((s,r)=>s+(r.netSalary||0),0).toFixed(2)}`);
    const blob=new Blob([lines.join('\n')],{type:'text/plain'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=`WPS_SIF_${month}.txt`;
    a.click();
  }

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  return(<div>
    <div className="alert alert-blue">WPS (Wage Protection System) SIF file format as per UAE Ministry of Human Resources requirements.</div>
    <div className="card">
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>Salary Month</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{width:160}}/></div>
      </div>
      <div style={{display:'flex',gap:8}}>
        <button className="btn btn-primary" onClick={generateSIF} disabled={!salaries.length}>Download WPS SIF File</button>
        <span style={{fontSize:12,color:'#64748b',alignSelf:'center'}}>{salaries.length} employees for {month}</span>
      </div>
    </div>
    {salaries.length>0&&<div className="card" style={{padding:0}}>
      <div style={{padding:'12px 16px',borderBottom:'1px solid #f1f5f9',fontWeight:600,fontSize:13}}>
        Salary Preview — {month}
        <span style={{marginLeft:16,color:'#16a34a'}}>{aed(salaries.reduce((s,r)=>s+(r.netSalary||0),0))} total</span>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Emp #</th><th>Name</th><th>Basic</th><th>Allowances</th><th>Net Salary</th><th>Status</th></tr></thead>
        <tbody>{salaries.map(s=><tr key={s.id}>
          <td style={{color:'#14B8A6'}}>{s.employee?.empNo}</td>
          <td style={{fontWeight:500}}>{s.employee?.name}</td>
          <td>{aed(s.basicSalary)}</td>
          <td style={{color:'#16a34a'}}>{aed((s.housing||0)+(s.transport||0)+(s.otherAllow||0))}</td>
          <td style={{fontWeight:700}}>{aed(s.netSalary)}</td>
          <td><span className={`badge badge-${s.status==='paid'?'green':s.status==='approved'?'teal':'yellow'}`}>{s.status}</span></td>
        </tr>)}</tbody>
      </table></div>
    </div>}
  </div>);
}

// ── Mobile Sidebar Toggle ──────────────────────────────────────────────────────
function useMobileSidebar(){
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    function onResize(){if(window.innerWidth>768)setOpen(false);}
    window.addEventListener('resize',onResize);
    return()=>window.removeEventListener('resize',onResize);
  },[]);
  return{open,setOpen,toggle:()=>setOpen(o=>!o)};
}

// ── Dark Mode Toggle ───────────────────────────────────────────────────────────
function DarkModeToggle(){
  const [dark,setDark]=useState(()=>localStorage.getItem('erp_dark')==='1');
  function toggle(){
    const next=!dark;
    setDark(next);
    localStorage.setItem('erp_dark',next?'1':'0');
    document.documentElement.setAttribute('data-theme',next?'dark':'light');
    // Apply dark styles
    if(next){
      document.body.style.background='#0f172a';
      document.body.style.color='#e2e8f0';
    } else {
      document.body.style.background='#f0f2f5';
      document.body.style.color='#1e293b';
    }
  }
  return(
    <button onClick={toggle} style={{background:'none',border:'1px solid #e2e8f0',borderRadius:6,padding:'4px 10px',cursor:'pointer',fontSize:13,color:'#475569'}}>
      {dark?'☀ Light':'🌙 Dark'}
    </button>
  );
}

// ── Password Change ────────────────────────────────────────────────────────────
function ChangePassword(){
  const [form,setForm]=useState({});
  const [msg,setMsg]=useState('');
  const [err,setErr]=useState('');
  async function save(){
    setMsg('');setErr('');
    if(form.newPassword!==form.confirmPassword){setErr('Passwords do not match');return;}
    if((form.newPassword||'').length<6){setErr('Password must be at least 6 characters');return;}
    try{
      await api('POST','/auth/change-password',{currentPassword:form.currentPassword,newPassword:form.newPassword});
      setMsg('Password changed successfully!');setForm({});
    }catch(e){setErr(e.message);}
  }
  return(<div>
    <div className="card" style={{maxWidth:420}}>
      <h3 style={{marginBottom:16}}>Change Password</h3>
      {err&&<div className="alert alert-red">{err}</div>}
      {msg&&<div className="alert alert-green">{msg}</div>}
      <div className="form-grid">
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Current Password</label><input type="password" value={form.currentPassword||''} onChange={e=>setForm({...form,currentPassword:e.target.value})}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>New Password</label><input type="password" value={form.newPassword||''} onChange={e=>setForm({...form,newPassword:e.target.value})}/></div>
        <div className="form-group" style={{gridColumn:'1/-1'}}><label>Confirm New Password</label><input type="password" value={form.confirmPassword||''} onChange={e=>setForm({...form,confirmPassword:e.target.value})}/></div>
      </div>
      <button className="btn btn-primary" style={{marginTop:16}} onClick={save}>Update Password</button>
    </div>
  </div>);
}

// ── Barcode Display ────────────────────────────────────────────────────────────
function BarcodeDisplay({value,label}){
  // Simple barcode using CSS bars representation
  if(!value)return null;
  const bars=value.split('').map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('');
  return(
    <div style={{textAlign:'center',padding:'8px',background:'#fff',border:'1px solid #e2e8f0',borderRadius:6,display:'inline-block'}}>
      <div style={{display:'flex',gap:1,height:40,alignItems:'stretch',marginBottom:4}}>
        {bars.slice(0,40).split('').map((b,i)=><div key={i} style={{width:2,background:b==='1'?'#000':'transparent'}}/>)}
      </div>
      <div style={{fontSize:11,fontFamily:'monospace',color:'#1e293b'}}>{value}</div>
      {label&&<div style={{fontSize:10,color:'#64748b'}}>{label}</div>}
    </div>
  );
}

// ── Cycle Count Module ─────────────────────────────────────────────────────────
function CycleCount(){
  const [products,setProds]=useState([]);
  const [counts,setCounts]=useState({});
  const [submitted,setSubmitted]=useState(false);
  const [loading,setLoading]=useState(false);
  useEffect(()=>{api('GET','/products').then(setProds).catch(()=>{});},[]);
  async function submit(){
    setLoading(true);
    try{
      const items=products.map(p=>({productId:p.id,name:p.name,currentQty:p.stock,newQty:parseFloat(counts[p.id]??p.stock)||0}));
      const diffs=items.filter(i=>i.newQty!==i.currentQty);
      if(!diffs.length){alert('No differences found — all stock matches.');setLoading(false);return;}
      await api('POST','/inventory/adjustments',{reason:'cycle count',items});
      setSubmitted(true);alert(`Cycle count complete. ${diffs.length} product(s) adjusted.`);
    }catch(e){alert(e.message);}
    setLoading(false);
  }
  return(<div>
    <div className="alert alert-blue">Count your physical stock and enter the actual quantities. Differences will be automatically recorded as stock adjustments.</div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={submit} disabled={loading||submitted}>{loading?<><Spinner/> Submitting...</>:'Submit Cycle Count'}</button>
      {submitted&&<button className="btn btn-ghost" onClick={()=>{setSubmitted(false);setCounts({});}}>New Count</button>}
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Code</th><th>Product</th><th>Category</th><th>System Qty</th><th>Actual Count</th><th>Difference</th></tr></thead>
      <tbody>{products.map(p=>{
        const actual=counts[p.id]!==undefined?parseFloat(counts[p.id])||0:p.stock;
        const diff=actual-p.stock;
        return<tr key={p.id}>
          <td style={{fontFamily:'monospace',color:'#14B8A6',fontSize:12}}>{p.code}</td>
          <td style={{fontWeight:500}}>{p.name}</td>
          <td style={{fontSize:12,color:'#64748b'}}>{p.category||'—'}</td>
          <td style={{color:'#64748b'}}>{p.stock} {p.unit}</td>
          <td><input type="number" defaultValue={p.stock} style={{width:90}} onChange={e=>setCounts({...counts,[p.id]:e.target.value})}/></td>
          <td style={{fontWeight:600,color:diff>0?'#16a34a':diff<0?'#dc2626':'#94a3b8'}}>{diff>0?'+':''}{diff!==0?diff:'—'}</td>
        </tr>;
      })}</tbody>
    </table></div></div>
  </div>);
}

// ── Recurring Expenses ─────────────────────────────────────────────────────────
function RecurringExpenses(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({frequency:'monthly',nextDate:new Date().toISOString().split('T')[0]});
  const load=()=>api('GET','/expenses/recurring').then(setRows).catch(()=>{setRows([]);});
  useEffect(()=>{load();},[]);
  async function save(){try{await api('POST','/expenses/recurring',form);setModal(false);load();}catch(e){alert(e.message);}}
  async function generate(id){try{await api('POST',`/expenses/recurring/${id}/generate`);alert('Expense generated!');load();}catch(e){alert(e.message);}}
  const aed=n=>`AED ${(n||0).toFixed(2)}`;
  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Recurring Expense</button></div>
    {rows.length===0&&<div className="alert alert-blue">Set up recurring expenses (rent, utilities, subscriptions) to auto-generate them each period.</div>}
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Description</th><th>Category</th><th>Amount</th><th>Frequency</th><th>Next Date</th><th>Action</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <td style={{fontWeight:500}}>{r.description}</td>
        <td>{r.category}</td>
        <td style={{fontWeight:600}}>{aed(r.amount)}</td>
        <td><span className="badge badge-blue">{r.frequency}</span></td>
        <td style={{fontSize:12}}>{r.nextDate?new Date(r.nextDate).toLocaleDateString('en-AE'):'—'}</td>
        <td><button className="btn btn-sm btn-primary" onClick={()=>generate(r.id)}>Generate Now</button></td>
      </tr>)}
      {rows.length===0&&<tr><td colSpan={6} className="empty">No recurring expenses set up</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:420}}><h2>Add Recurring Expense</h2>
        <div className="form-grid">
          {[['description','Description'],['category','Category'],['amount','Amount (AED)']].map(([k,l])=><div key={k} className="form-group"><label>{l}</label><input type={k==='amount'?'number':'text'} value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}
          <div className="form-group"><label>Frequency</label>
            <select value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}>
              {['weekly','monthly','quarterly','yearly'].map(f=><option key={f} value={f}>{f.charAt(0).toUpperCase()+f.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Next Due Date</label><input type="date" value={form.nextDate||''} onChange={e=>setForm({...form,nextDate:e.target.value})}/></div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button></div>
      </div>
    </div>}
  </div>);
}

// ── Profit by Customer ─────────────────────────────────────────────────────────
function ProfitByCustomer(){
  const [rows,setRows]=useState([]);
  useEffect(()=>{
    api('GET','/reports/profit-by-customer').then(setRows).catch(()=>{});
  },[]);
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  const max=Math.max(...rows.map(r=>r.revenue||0),1);
  return(<div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Customer</th><th>Invoices</th><th>Revenue</th><th>Paid</th><th>Outstanding</th><th>Share</th></tr></thead>
      <tbody>{rows.map(r=>(
        <tr key={r.id}>
          <td style={{fontWeight:500}}>{r.name}</td>
          <td style={{color:'#64748b'}}>{r.invoiceCount||0}</td>
          <td style={{fontWeight:600,color:'#16a34a'}}>{aed(r.revenue)}</td>
          <td style={{color:'#0f766e'}}>{aed(r.paid)}</td>
          <td style={{color:r.outstanding>0?'#dc2626':'#94a3b8'}}>{aed(r.outstanding)}</td>
          <td style={{minWidth:100}}>
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <div style={{flex:1,height:6,background:'#f1f5f9',borderRadius:3}}>
                <div style={{width:`${(r.revenue/max*100)||0}%`,height:'100%',background:'#14B8A6',borderRadius:3}}/>
              </div>
              <span style={{fontSize:11,color:'#64748b'}}>{((r.revenue/rows.reduce((s,x)=>s+(x.revenue||0),0))*100||0).toFixed(1)}%</span>
            </div>
          </td>
        </tr>
      ))}
      {rows.length===0&&<tr><td colSpan={6} className="empty">No data yet</td></tr>}
      </tbody>
    </table></div></div>
  </div>);
}


// ══════════════════════════════════════════════════════════════════════════════
// NEW FEATURES v5 — Contracts, Email, Docs, Settings, Kanban, Auto PO
// ══════════════════════════════════════════════════════════════════════════════

// ── Email Invoice Button (inline component) ───────────────────────────────────
function EmailButton({type, id, defaultEmail, onSent}){
  const [show,setShow]=useState(false);
  const [email,setEmail]=useState(defaultEmail||'');
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);

  async function send(){
    if(!email){alert('Enter email address');return;}
    setLoading(true);setResult(null);
    try{
      const d=await api('POST',`/email/${type}/${id}`,{email});
      setResult(d);
      if(d.ok&&onSent)onSent();
    }catch(e){setResult({error:e.message});}
    setLoading(false);
  }

  return(
    <div style={{position:'relative',display:'inline-block'}}>
      <button className="btn btn-ghost btn-sm" onClick={()=>setShow(!show)} style={{color:'#2563eb',borderColor:'#2563eb'}}>
        📧 Email
      </button>
      {show&&<div style={{position:'absolute',top:'100%',left:0,zIndex:500,marginTop:4,background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,.12)',padding:16,minWidth:280}}>
        <div style={{fontSize:13,fontWeight:700,marginBottom:10}}>Send by Email</div>
        <div className="form-group" style={{marginBottom:10}}>
          <label>Email Address</label>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="customer@email.com"/>
        </div>
        {result&&<div style={{fontSize:12,padding:'6px 10px',borderRadius:6,marginBottom:8,background:result.ok?'#f0fdf4':result.note?'#fffbeb':'#fef2f2',color:result.ok?'#16a34a':result.note?'#d97706':'#dc2626'}}>
          {result.ok?'Sent successfully!':result.note?`Note: ${result.note}`:result.error}
        </div>}
        <div style={{display:'flex',gap:6}}>
          <button className="btn btn-primary btn-sm" onClick={send} disabled={loading}>{loading?<><Spinner/> Sending...</>:'Send'}</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setShow(false)}>Cancel</button>
        </div>
      </div>}
      {show&&<div style={{position:'fixed',inset:0,zIndex:499}} onClick={()=>setShow(false)}/>}
    </div>
  );
}

// ── Contract Management ────────────────────────────────────────────────────────
function Contracts(){
  const [rows,setRows]=useState([]);
  const [customers,setCusts]=useState([]);
  const [suppliers,setSupps]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({type:'customer',renewalAlert:30});
  const [filter,setFilter]=useState('all');
  const {result:ai,loading:aiL,run:runAI}=useAI('chat');

  const load=()=>api('GET','/contracts').then(setRows).catch(()=>{});
  useEffect(()=>{load();api('GET','/customers').then(setCusts);api('GET','/suppliers').then(setSupps);},[]);

  async function save(){
    try{await api('POST','/contracts',form);setModal(false);setForm({type:'customer',renewalAlert:30});load();}
    catch(e){alert(e.message);}
  }
  async function terminate(id){
    if(!window.confirm('Terminate this contract?'))return;
    try{await api('DELETE',`/contracts/${id}`);load();}catch(e){alert(e.message);}
  }

  const filtered=filter==='all'?rows:filter==='expiring'?rows.filter(r=>r.daysLeft<=30&&r.daysLeft>=0):rows.filter(r=>r.status===filter);
  const expiring=rows.filter(r=>r.daysLeft<=30&&r.daysLeft>=0&&r.status==='active').length;
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;

  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
      <div className="stat"><div className="label">Total Contracts</div><div className="value" style={{color:'#2563eb'}}>{rows.length}</div></div>
      <div className="stat"><div className="label">Active</div><div className="value" style={{color:'#16a34a'}}>{rows.filter(r=>r.status==='active').length}</div></div>
      <div className="stat"><div className="label">Expiring Soon</div><div className="value" style={{color:'#dc2626'}}>{expiring}</div></div>
      <div className="stat"><div className="label">Total Value</div><div className="value" style={{color:'#7c3aed',fontSize:15}}>{aed(rows.reduce((s,r)=>s+(r.value||0),0))}</div></div>
    </div>
    {expiring>0&&<div className="alert alert-yellow">⚠ {expiring} contract(s) expiring within 30 days</div>}
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ New Contract</button>
      {['all','active','expiring','expired','terminated'].map(f=>(
        <button key={f} className={`btn btn-sm ${filter===f?'btn-primary':'btn-ghost'}`} onClick={()=>setFilter(f)}>
          {f.charAt(0).toUpperCase()+f.slice(1)}
          {f==='expiring'&&expiring>0&&<span style={{background:'#dc2626',color:'#fff',borderRadius:20,padding:'0 5px',fontSize:10,marginLeft:4}}>{expiring}</span>}
        </button>
      ))}
      <button className="btn btn-ai btn-sm" style={{marginLeft:'auto'}} onClick={()=>runAI({message:'What are key clauses to include in UAE business contracts? Include UAE law requirements.'})} disabled={aiL}>AI Tips {aiL&&<Spinner/>}</button>
    </div>
    <AIBox text={ai} loading={aiL}/>
    <div className="card" style={{padding:0,marginTop:ai?16:0}}><div className="table-wrap"><table>
      <thead><tr><th>Number</th><th>Title</th><th>Party</th><th>Type</th><th>Start</th><th>End</th><th>Value</th><th>Days Left</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{filtered.map(r=>(
        <tr key={r.id}>
          <td style={{fontFamily:'monospace',color:'#14B8A6',fontSize:12}}>{r.number}</td>
          <td style={{fontWeight:500}}>{r.title}</td>
          <td style={{fontSize:12}}>{r.customerName||r.supplierName||'—'}</td>
          <td><span className={`badge badge-${r.type==='customer'?'blue':'orange'}`}>{r.type}</span></td>
          <td style={{fontSize:12}}>{r.startDate?new Date(r.startDate).toLocaleDateString('en-AE'):'—'}</td>
          <td style={{fontSize:12}}>{r.endDate?new Date(r.endDate).toLocaleDateString('en-AE'):'—'}</td>
          <td style={{fontWeight:500}}>{aed(r.value)}</td>
          <td style={{color:r.daysLeft<=0?'#dc2626':r.daysLeft<=30?'#d97706':'#16a34a',fontWeight:600}}>
            {r.daysLeft<0?'Expired':r.daysLeft===null?'—':`${r.daysLeft}d`}
          </td>
          <td><span className={`badge badge-${r.status==='active'?'green':r.status==='terminated'?'red':'gray'}`}>{r.status}</span></td>
          <td style={{display:'flex',gap:4}}>
            {r.status==='active'&&<button className="btn btn-sm btn-danger" onClick={()=>terminate(r.id)}>Terminate</button>}
          </td>
        </tr>
      ))}
      {filtered.length===0&&<tr><td colSpan={10} className="empty">No contracts found</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:580}}><h2>New Contract</h2>
        <div className="form-grid">
          <div className="form-group"><label>Contract Type</label>
            <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
              <option value="customer">Customer Contract</option>
              <option value="supplier">Supplier Contract</option>
              <option value="employment">Employment Contract</option>
              <option value="rental">Rental/Lease</option>
              <option value="service">Service Agreement</option>
            </select>
          </div>
          <div className="form-group"><label>Title</label><input value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/></div>
          {form.type==='customer'&&<div className="form-group"><label>Customer</label>
            <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
              <option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>}
          {(form.type==='supplier'||form.type==='service')&&<div className="form-group"><label>Supplier</label>
            <select value={form.supplierId||''} onChange={e=>setForm({...form,supplierId:e.target.value})}>
              <option value="">Select...</option>{suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>}
          <div className="form-group"><label>Contract Value (AED)</label><input type="number" value={form.value||''} onChange={e=>setForm({...form,value:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>Start Date</label><input type="date" value={form.startDate||''} onChange={e=>setForm({...form,startDate:e.target.value})}/></div>
          <div className="form-group"><label>End Date</label><input type="date" value={form.endDate||''} onChange={e=>setForm({...form,endDate:e.target.value})}/></div>
          <div className="form-group"><label>Renewal Alert (days before)</label><input type="number" value={form.renewalAlert||30} onChange={e=>setForm({...form,renewalAlert:parseInt(e.target.value)||30})}/></div>
          <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description / Key Terms</label><textarea value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} style={{minHeight:70}}/></div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={save}>Save Contract</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}
  </div>);
}

// ── Employee Document Upload ───────────────────────────────────────────────────
function EmployeeDocuments({employeeId, employeeName}){
  const [docs,setDocs]=useState([]);
  const [uploading,setUploading]=useState(false);
  const [docType,setDocType]=useState('passport');
  const load=()=>api('GET',`/emp-docs/${employeeId}`).then(setDocs).catch(()=>{});
  useEffect(()=>{if(employeeId)load();},[employeeId]);

  const token=localStorage.getItem('erp_token');
  const BASE=window.location.port==='3000'?'http://localhost:5050':'';

  async function handleUpload(e){
    const file=e.target.files[0];
    if(!file)return;
    setUploading(true);
    try{
      const fd=new FormData();fd.append('file',file);fd.append('docType',docType);
      const res=await fetch(`${BASE}/api/emp-docs/${employeeId}`,{
        method:'POST',headers:{Authorization:`Bearer ${token}`},body:fd
      });
      const d=await res.json();
      if(!res.ok)throw new Error(d.error||'Upload failed');
      load();
    }catch(ex){alert(ex.message);}
    setUploading(false);e.target.value='';
  }

  function download(docId,originalName){
    const a=document.createElement('a');
    a.href=`${BASE}/api/emp-docs/${employeeId}/download/${docId}`;
    // Use fetch with auth
    fetch(a.href,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.blob()).then(blob=>{
      const u=URL.createObjectURL(blob);const link=document.createElement('a');
      link.href=u;link.download=originalName;link.click();URL.revokeObjectURL(u);
    });
  }

  async function deleteDoc(docId){
    if(!window.confirm('Delete this document?'))return;
    try{await api('DELETE',`/emp-docs/${employeeId}/${docId}`);load();}catch(e){alert(e.message);}
  }

  const DOC_TYPES=['passport','visa','emirates_id','labour_card','contract','degree','insurance','noc','other'];
  const docColor={passport:'blue',visa:'green',emirates_id:'purple',labour_card:'orange',contract:'teal',other:'gray'};

  return(<div>
    <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap',alignItems:'flex-end'}}>
      <div className="form-group">
        <label>Document Type</label>
        <select value={docType} onChange={e=>setDocType(e.target.value)} style={{width:160}}>
          {DOC_TYPES.map(t=><option key={t} value={t}>{t.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
        </select>
      </div>
      <label style={{display:'flex',alignItems:'center',gap:6,background:'#14B8A6',color:'#fff',padding:'8px 14px',borderRadius:7,cursor:'pointer',fontSize:13,fontWeight:600}}>
        {uploading?<><Spinner/> Uploading...</>:<>📎 Upload Document</>}
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style={{display:'none'}} onChange={handleUpload} disabled={uploading}/>
      </label>
    </div>
    {docs.length===0&&<div className="empty">No documents uploaded yet</div>}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:12}}>
      {docs.map(d=>(
        <div key={d.id} className="card" style={{padding:14}}>
          <div style={{fontSize:24,marginBottom:8}}>
            {d.originalName?.endsWith('.pdf')?'📄':d.originalName?.match(/\.(jpg|jpeg|png)$/i)?'🖼':'📎'}
          </div>
          <span className={`badge badge-${docColor[d.docType]||'gray'}`} style={{marginBottom:6,display:'inline-block'}}>
            {d.docType?.replace(/_/g,' ')}
          </span>
          <div style={{fontSize:12,color:'#64748b',marginBottom:8,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{d.originalName}</div>
          <div style={{fontSize:11,color:'#94a3b8',marginBottom:10}}>{new Date(d.uploadedAt).toLocaleDateString('en-AE')}</div>
          <div style={{display:'flex',gap:6}}>
            <button className="btn btn-sm btn-primary" onClick={()=>download(d.id,d.originalName)}>Download</button>
            <button className="btn btn-sm btn-danger" onClick={()=>deleteDoc(d.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  </div>);
}

// ── Enhanced Settings ──────────────────────────────────────────────────────────
function CompanySettings(){
  const [tab,setTab]=useState('company');
  const TABS=[['company','Company'],['invoice','Invoice'],['email','Email / SMTP'],['bank','Bank / WPS'],['logo','Logo']];
  const COMPS={company:CompanyInfoSettings,invoice:InvoiceSettings,email:EmailSettings,bank:BankSettings,logo:LogoSettings};
  const Comp=COMPS[tab]||CompanyInfoSettings;
  return(<div>
    <div className="tabs" style={{flexWrap:'wrap'}}>
      {TABS.map(([t,l])=><div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>)}
    </div>
    <Comp/>
  </div>);
}

function useSettings(){
  const [settings,setSettings]=useState({});
  const [loading,setLoading]=useState(false);
  const [saved,setSaved]=useState(false);
  useEffect(()=>{api('GET','/settings/company').then(setSettings).catch(()=>{});},[]);
  async function save(data){
    setLoading(true);setSaved(false);
    try{await api('POST','/settings/company',{...settings,...data});setSaved(true);setSettings(s=>({...s,...data}));setTimeout(()=>setSaved(false),3000);}
    catch(e){alert(e.message);}
    setLoading(false);
  }
  return{settings,setSettings,save,loading,saved};
}

function CompanyInfoSettings(){
  const {settings,setSettings,save,loading,saved}=useSettings();
  return(<div className="card" style={{maxWidth:600}}>
    <h3 style={{marginBottom:16}}>Company Information</h3>
    {saved&&<div className="alert alert-green">Settings saved!</div>}
    <div className="form-grid">
      {[['companyName','Company Name'],['address','Address'],['phone','Phone'],['email','Email'],['website','Website'],['trn','TRN (VAT Number)'],['currency','Currency'],['vatRate','VAT Rate (%)'],['financialYearStart','Financial Year Start (MM-DD)']].map(([k,l])=>(
        <div key={k} className="form-group"><label>{l}</label>
          <input value={settings[k]||''} onChange={e=>setSettings({...settings,[k]:e.target.value})}/>
        </div>
      ))}
    </div>
    <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>save(settings)} disabled={loading}>{loading?'Saving...':'Save Settings'}</button>
  </div>);
}

function InvoiceSettings(){
  const {settings,setSettings,save,loading,saved}=useSettings();
  return(<div className="card" style={{maxWidth:600}}>
    <h3 style={{marginBottom:16}}>Invoice Settings</h3>
    {saved&&<div className="alert alert-green">Settings saved!</div>}
    <div className="form-grid">
      {[['invoicePrefix','Invoice Prefix (e.g. INV)'],['invoiceTerms','Payment Terms'],['invoiceFooter','Invoice Footer Note']].map(([k,l])=>(
        <div key={k} className="form-group" style={{gridColumn:'1/-1'}}><label>{l}</label>
          <input value={settings[k]||''} onChange={e=>setSettings({...settings,[k]:e.target.value})}/>
        </div>
      ))}
    </div>
    <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>save(settings)} disabled={loading}>{loading?'Saving...':'Save'}</button>
  </div>);
}

function EmailSettings(){
  const {settings,setSettings,save,loading,saved}=useSettings();
  const [testing,setTesting]=useState(false);
  const [testResult,setTestResult]=useState(null);
  async function testEmail(){
    setTesting(true);setTestResult(null);
    try{const r=await api('POST','/settings/test-email',{testEmail:settings.email});setTestResult(r);}
    catch(e){setTestResult({error:e.message});}
    setTesting(false);
  }
  return(<div className="card" style={{maxWidth:600}}>
    <h3 style={{marginBottom:16}}>Email / SMTP Settings</h3>
    {saved&&<div className="alert alert-green">Settings saved!</div>}
    <div className="alert alert-blue">Configure SMTP to send invoices and notifications by email. Use Gmail, Outlook, or your hosting SMTP.</div>
    <div className="form-grid">
      {[['smtpHost','SMTP Host (e.g. smtp.gmail.com)'],['smtpPort','SMTP Port (587 or 465)'],['smtpUser','SMTP Username / Email'],['smtpPass','SMTP Password / App Password']].map(([k,l])=>(
        <div key={k} className="form-group"><label>{l}</label>
          <input type={k==='smtpPass'?'password':'text'} value={settings[k]||''} onChange={e=>setSettings({...settings,[k]:e.target.value})}/>
        </div>
      ))}
    </div>
    {testResult&&<div className={`alert alert-${testResult.ok?'green':testResult.note?'yellow':'red'}`} style={{marginTop:12}}>
      {testResult.ok?'Test email sent!':testResult.note||testResult.error}
    </div>}
    <div style={{display:'flex',gap:8,marginTop:16}}>
      <button className="btn btn-primary" onClick={()=>save(settings)} disabled={loading}>{loading?'Saving...':'Save'}</button>
      <button className="btn btn-ghost" onClick={testEmail} disabled={testing}>{testing?'Sending...':'Send Test Email'}</button>
    </div>
    <div style={{marginTop:16,padding:12,background:'#f8fafc',borderRadius:8,fontSize:12,color:'#64748b'}}>
      <strong>Gmail tip:</strong> Use an App Password (not your regular password). Go to Google Account → Security → 2-Step Verification → App passwords.
    </div>
  </div>);
}

function BankSettings(){
  const {settings,setSettings,save,loading,saved}=useSettings();
  return(<div className="card" style={{maxWidth:600}}>
    <h3 style={{marginBottom:16}}>Bank & WPS Settings</h3>
    {saved&&<div className="alert alert-green">Settings saved!</div>}
    <div className="alert alert-blue">Bank details are used for WPS SIF file generation and invoice payment instructions.</div>
    <div className="form-grid">
      {[['bankName','Bank Name'],['bankAccount','Account Number'],['iban','IBAN'],['bankCode','Bank Code (for WPS SIF)']].map(([k,l])=>(
        <div key={k} className="form-group"><label>{l}</label>
          <input value={settings[k]||''} onChange={e=>setSettings({...settings,[k]:e.target.value})}/>
        </div>
      ))}
    </div>
    <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>save(settings)} disabled={loading}>{loading?'Saving...':'Save'}</button>
  </div>);
}

function LogoSettings(){
  const {settings,save,loading,saved}=useSettings();
  const [uploading,setUploading]=useState(false);
  const [preview,setPreview]=useState(settings.logoUrl||null);
  const token=localStorage.getItem('erp_token');
  const BASE=window.location.port==='3000'?'http://localhost:5050':'';

  async function uploadLogo(e){
    const file=e.target.files[0];if(!file)return;
    setUploading(true);
    try{
      const fd=new FormData();fd.append('logo',file);
      const res=await fetch(`${BASE}/api/settings/logo`,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:fd});
      const d=await res.json();
      if(!res.ok)throw new Error(d.error);
      setPreview(`${BASE}${d.logoUrl}`);
      alert('Logo uploaded successfully!');
    }catch(ex){alert(ex.message);}
    setUploading(false);
  }

  return(<div className="card" style={{maxWidth:500}}>
    <h3 style={{marginBottom:16}}>Company Logo</h3>
    {(preview||settings.logoUrl)&&<div style={{marginBottom:16,padding:16,background:'#f8fafc',borderRadius:8,textAlign:'center'}}>
      <img src={preview||`${BASE}${settings.logoUrl}`} alt="Company Logo" style={{maxHeight:80,maxWidth:200,objectFit:'contain'}}/>
      <div style={{fontSize:11,color:'#94a3b8',marginTop:6}}>Current logo</div>
    </div>}
    <label style={{display:'flex',alignItems:'center',gap:8,padding:'12px 16px',border:'2px dashed #e2e8f0',borderRadius:8,cursor:'pointer',justifyContent:'center',background:'#f8fafc'}}>
      {uploading?<><Spinner/> Uploading...</>:<><span style={{fontSize:20}}>🖼</span> Upload Logo (PNG/JPG, max 2MB)</>}
      <input type="file" accept=".png,.jpg,.jpeg,.svg" style={{display:'none'}} onChange={uploadLogo} disabled={uploading}/>
    </label>
    <div style={{marginTop:12,fontSize:12,color:'#64748b'}}>Logo will appear on invoices, quotations, and reports.</div>
  </div>);
}

// ── CRM Kanban Pipeline ────────────────────────────────────────────────────────
function CRMKanban(){
  const [leads,setLeads]=useState([]);
  const [dragging,setDragging]=useState(null);
  const STAGES=['new','contacted','qualified','proposal','won','lost'];
  const stageColor={new:'gray',contacted:'blue',qualified:'purple',proposal:'yellow',won:'green',lost:'red'};
  const stageLabel={new:'New',contacted:'Contacted',qualified:'Qualified',proposal:'Proposal Sent',won:'Won',lost:'Lost'};
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;

  const load=()=>api('GET','/crm/leads').then(setLeads).catch(()=>{});
  useEffect(()=>{load();},[]);

  async function moveLead(leadId, newStatus){
    try{await api('PATCH',`/crm/leads/${leadId}`,{status:newStatus});load();}catch(e){console.error(e);}
  }

  function onDragStart(e, leadId){ setDragging(leadId); e.dataTransfer.effectAllowed='move'; }
  function onDrop(e, stage){ e.preventDefault(); if(dragging)moveLead(dragging,stage); setDragging(null); }
  function onDragOver(e){ e.preventDefault(); e.dataTransfer.dropEffect='move'; }

  const totalWon=leads.filter(l=>l.status==='won').reduce((s,l)=>s+(l.estimatedValue||0),0);
  const pipeline=leads.filter(l=>!['won','lost'].includes(l.status)).reduce((s,l)=>s+(l.estimatedValue||0),0);

  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:16}}>
      <div className="stat"><div className="label">Total Leads</div><div className="value" style={{color:'#2563eb'}}>{leads.length}</div></div>
      <div className="stat"><div className="label">Pipeline Value</div><div className="value" style={{color:'#7c3aed',fontSize:15}}>{aed(pipeline)}</div></div>
      <div className="stat"><div className="label">Won Value</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(totalWon)}</div></div>
      <div className="stat"><div className="label">Win Rate</div><div className="value" style={{color:'#0f766e'}}>{leads.length>0?((leads.filter(l=>l.status==='won').length/leads.length)*100).toFixed(0):0}%</div></div>
    </div>
    <div style={{display:'flex',gap:12,overflowX:'auto',paddingBottom:8}}>
      {STAGES.map(stage=>{
        const stageLeads=leads.filter(l=>l.status===stage);
        const stageValue=stageLeads.reduce((s,l)=>s+(l.estimatedValue||0),0);
        return(
          <div key={stage} style={{minWidth:200,flex:'0 0 200px'}}
            onDragOver={onDragOver} onDrop={e=>onDrop(e,stage)}>
            <div style={{background:'#f8fafc',borderRadius:'8px 8px 0 0',padding:'8px 12px',border:'1px solid #e2e8f0',borderBottom:'none'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span className={`badge badge-${stageColor[stage]}`}>{stageLabel[stage]}</span>
                <span style={{fontSize:12,color:'#64748b'}}>{stageLeads.length}</span>
              </div>
              {stageValue>0&&<div style={{fontSize:11,color:'#94a3b8',marginTop:3}}>{aed(stageValue)}</div>}
            </div>
            <div style={{minHeight:300,background:'#f8fafc',borderRadius:'0 0 8px 8px',border:'1px solid #e2e8f0',padding:8,display:'flex',flexDirection:'column',gap:8}}>
              {stageLeads.map(l=>(
                <div key={l.id} draggable onDragStart={e=>onDragStart(e,l.id)}
                  style={{background:'#fff',borderRadius:8,padding:12,border:'1px solid #e2e8f0',cursor:'grab',boxShadow:'0 1px 3px rgba(0,0,0,.06)',transition:'.15s'}}
                  onMouseOver={e=>e.currentTarget.style.boxShadow='0 3px 10px rgba(0,0,0,.1)'}
                  onMouseOut={e=>e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,.06)'}>
                  <div style={{fontWeight:600,fontSize:13,color:'#1e293b',marginBottom:3}}>{l.name}</div>
                  <div style={{fontSize:11,color:'#64748b',marginBottom:4}}>{l.company||'—'}</div>
                  {l.estimatedValue>0&&<div style={{fontSize:12,fontWeight:700,color:'#16a34a'}}>{aed(l.estimatedValue)}</div>}
                  {l.followUpDate&&<div style={{fontSize:11,color:new Date(l.followUpDate)<new Date()?'#dc2626':'#94a3b8',marginTop:4}}>
                    📅 {new Date(l.followUpDate).toLocaleDateString('en-AE')}
                  </div>}
                </div>
              ))}
              {stageLeads.length===0&&<div style={{textAlign:'center',color:'#cbd5e1',fontSize:12,padding:'20px 0'}}>Drop here</div>}
            </div>
          </div>
        );
      })}
    </div>
    <div style={{marginTop:12,fontSize:12,color:'#94a3b8'}}>💡 Drag and drop leads between stages to update their status</div>
  </div>);
}

// ── Auto Purchase Order from Low Stock ────────────────────────────────────────
function AutoPurchaseOrder(){
  const [lowStock,setLowStock]=useState([]);
  const [suppliers,setSupps]=useState([]);
  const [selected,setSelected]=useState({});
  const [suppMap,setSuppMap]=useState({});
  const [loading,setLoading]=useState(false);

  useEffect(()=>{
    api('GET','/inventory/summary').then(d=>setLowStock(d.lowStockItems||[])).catch(()=>{});
    api('GET','/suppliers').then(setSupps);
  },[]);

  async function createPO(){
    const items=lowStock.filter(p=>selected[p.id]);
    if(!items.length){alert('Select at least one product');return;}
    setLoading(true);
    try{
      for(const item of items){
        const supp=suppMap[item.id]||'';
        const supplierName=suppliers.find(s=>s.id===supp)?.name||'TBD';
        const reorderQty=Math.max((item.minStock||0)*2-item.stock,1);
        await api('POST','/lpo',{
          supplier: supplierName,
          items:[{description:item.name,qty:reorderQty,unitPrice:item.costPrice||0,vatRate:item.vatRate||5}],
          subtotal:reorderQty*(item.costPrice||0),
          total:reorderQty*(item.costPrice||0)*1.05,
          notes:`Auto-generated from low stock alert. Current stock: ${item.stock} ${item.unit}`
        });
      }
      alert(`${items.length} Purchase Order(s) created!`);
      setSelected({});
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  const aed=n=>`AED ${(n||0).toFixed(2)}`;
  return(<div>
    <div className="alert alert-yellow">⚠ These products are at or below minimum stock level. Select items to auto-create Purchase Orders.</div>
    {lowStock.length===0&&<div className="empty">All stock levels are OK — no items below minimum</div>}
    {lowStock.length>0&&<>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={createPO} disabled={loading||!Object.values(selected).some(Boolean)}>
          {loading?<><Spinner/> Creating...</>:`Create PO for ${Object.values(selected).filter(Boolean).length} selected`}
        </button>
        <button className="btn btn-ghost" onClick={()=>setSelected(Object.fromEntries(lowStock.map(p=>[p.id,true])))}>Select All</button>
        <button className="btn btn-ghost" onClick={()=>setSelected({})}>Clear</button>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th><input type="checkbox" onChange={e=>setSelected(Object.fromEntries(lowStock.map(p=>[p.id,e.target.checked])))}/></th><th>Product</th><th>Category</th><th>Current Stock</th><th>Min Stock</th><th>Order Qty</th><th>Est. Cost</th><th>Supplier</th></tr></thead>
        <tbody>{lowStock.map(p=>{
          const reorderQty=Math.max((p.minStock||0)*2-p.stock,1);
          return<tr key={p.id}>
            <td><input type="checkbox" checked={!!selected[p.id]} onChange={e=>setSelected({...selected,[p.id]:e.target.checked})}/></td>
            <td style={{fontWeight:500}}>{p.name}</td>
            <td style={{fontSize:12,color:'#64748b'}}>{p.category||'—'}</td>
            <td style={{color:'#dc2626',fontWeight:600}}>{p.stock} {p.unit}</td>
            <td style={{color:'#64748b'}}>{p.minStock}</td>
            <td style={{color:'#2563eb',fontWeight:600}}>{reorderQty}</td>
            <td>{aed(reorderQty*(p.costPrice||0))}</td>
            <td><select value={suppMap[p.id]||''} onChange={e=>setSuppMap({...suppMap,[p.id]:e.target.value})} style={{fontSize:12,width:150}}>
              <option value="">Select supplier...</option>
              {suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select></td>
          </tr>;
        })}</tbody>
      </table></div></div>
    </>}
  </div>);
}

// ── Recurring Invoices ─────────────────────────────────────────────────────────
function RecurringInvoices(){
  const [rows,setRows]=useState([]);
  const [customers,setCusts]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({frequency:'monthly',items:[{description:'',qty:1,unitPrice:0,vatRate:5}]});

  const load=()=>api('GET','/invoices/recurring').then(setRows).catch(()=>{setRows([]);});
  useEffect(()=>{load();api('GET','/customers').then(setCusts);},[]);

  async function save(){try{await api('POST','/invoices/recurring',form);setModal(false);load();}catch(e){alert(e.message);}}
  async function generate(id){try{const r=await api('POST',`/invoices/recurring/${id}/generate`);alert(`Invoice ${r.number} created!`);load();}catch(e){alert(e.message);}}
  async function toggle(id,active){try{await api('PATCH',`/invoices/recurring/${id}`,{active:active?0:1});load();}catch(e){alert(e.message);}}

  function updateItem(i,k,v){const items=[...form.items];items[i]={...items[i],[k]:v};setForm({...form,items});}
  const aed=n=>`AED ${(n||0).toFixed(2)}`;

  return(<div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Recurring Invoice</button></div>
    {rows.length===0&&<div className="alert alert-blue">Set up recurring invoices for retainer clients, monthly subscriptions, or regular services.</div>}
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Customer</th><th>Description</th><th>Amount</th><th>Frequency</th><th>Next Date</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <td style={{fontWeight:500}}>{r.customerName||'—'}</td>
        <td style={{fontSize:12}}>{r.description||'—'}</td>
        <td style={{fontWeight:600}}>{aed(r.total)}</td>
        <td><span className="badge badge-blue">{r.frequency}</span></td>
        <td style={{fontSize:12}}>{r.nextDate?new Date(r.nextDate).toLocaleDateString('en-AE'):'—'}</td>
        <td><span className={`badge badge-${r.active?'green':'gray'}`}>{r.active?'Active':'Paused'}</span></td>
        <td style={{display:'flex',gap:4}}>
          <button className="btn btn-sm btn-primary" onClick={()=>generate(r.id)}>Generate</button>
          <button className={`btn btn-sm ${r.active?'btn-ghost':'btn-primary'}`} onClick={()=>toggle(r.id,r.active)}>{r.active?'Pause':'Resume'}</button>
        </td>
      </tr>)}
      {rows.length===0&&<tr><td colSpan={7} className="empty">No recurring invoices set up</td></tr>}
      </tbody>
    </table></div></div>
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:600}}><h2>Add Recurring Invoice</h2>
        <div className="form-grid" style={{marginBottom:16}}>
          <div className="form-group"><label>Customer</label>
            <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})}>
              <option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Frequency</label>
            <select value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}>
              {['weekly','monthly','quarterly','yearly'].map(f=><option key={f} value={f}>{f.charAt(0).toUpperCase()+f.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group"><label>First Invoice Date</label><input type="date" value={form.nextDate||''} onChange={e=>setForm({...form,nextDate:e.target.value})}/></div>
          <div className="form-group"><label>Payment Terms (days)</label><input type="number" value={form.paymentDays||30} onChange={e=>setForm({...form,paymentDays:parseInt(e.target.value)||30})}/></div>
        </div>
        {form.items.map((it,i)=><div key={i} style={{display:'flex',gap:8,marginBottom:8,alignItems:'flex-end'}}>
          <div className="form-group" style={{flex:2}}>{i===0&&<label>Description</label>}<input value={it.description||''} onChange={e=>updateItem(i,'description',e.target.value)}/></div>
          <div className="form-group" style={{width:70}}>{i===0&&<label>Qty</label>}<input type="number" value={it.qty||1} onChange={e=>updateItem(i,'qty',parseFloat(e.target.value)||1)}/></div>
          <div className="form-group" style={{width:100}}>{i===0&&<label>Unit Price</label>}<input type="number" value={it.unitPrice||''} onChange={e=>updateItem(i,'unitPrice',parseFloat(e.target.value)||0)}/></div>
          <div className="form-group" style={{width:70}}>{i===0&&<label>VAT%</label>}<input type="number" value={it.vatRate||5} onChange={e=>updateItem(i,'vatRate',parseFloat(e.target.value)||5)}/></div>
        </div>)}
        <button className="btn btn-ghost btn-sm" onClick={()=>setForm({...form,items:[...form.items,{description:'',qty:1,unitPrice:0,vatRate:5}]})} style={{marginBottom:14}}>+ Add Line</button>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-primary" onClick={save}>Save</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}
  </div>);
}


// ══════════════════════════════════════════════════════════════════════════════
// v6 NEW FEATURES — More Power for Each Module
// ══════════════════════════════════════════════════════════════════════════════

// ── Calendar View (Cross-module - shows invoices, follow-ups, contracts, salaries) ──
function CalendarView(){
  const [events,setEvents]=useState([]);
  const [month,setMonth]=useState(new Date());
  const [selected,setSelected]=useState(null);

  useEffect(()=>{
    const all=[];
    Promise.all([
      api('GET','/invoices').catch(()=>[]),
      api('GET','/crm/leads').catch(()=>[]),
      api('GET','/contracts').catch(()=>[]),
      api('GET','/pdc').catch(()=>[]),
      api('GET','/employees').catch(()=>[]),
    ]).then(([invs,leads,contracts,cheques,emps])=>{
      invs.forEach(i=>{
        if(i.dueDate)all.push({date:i.dueDate,type:'invoice',title:`Invoice ${i.number} due`,color:'#dc2626',data:i});
      });
      leads.forEach(l=>{
        if(l.followUpDate)all.push({date:l.followUpDate,type:'followup',title:`Follow-up: ${l.name}`,color:'#2563eb',data:l});
      });
      contracts.forEach(c=>{
        if(c.endDate)all.push({date:c.endDate,type:'contract',title:`Contract ends: ${c.title}`,color:'#7c3aed',data:c});
      });
      cheques.forEach(p=>{
        if(p.chequeDate&&p.status==='pending')all.push({date:p.chequeDate,type:'cheque',title:`PDC ${p.chequeNo} (${p.party})`,color:'#d97706',data:p});
      });
      emps.forEach(e=>{
        ['passportExpiry','visaExpiry','emiratesExpiry'].forEach(field=>{
          if(e[field]){
            all.push({date:e[field],type:'doc',title:`${e.name} — ${field.replace('Expiry','')}`,color:'#16a34a',data:e});
          }
        });
      });
      setEvents(all);
    });
  },[]);

  const year=month.getFullYear(),m=month.getMonth();
  const firstDay=new Date(year,m,1).getDay();
  const daysInMonth=new Date(year,m+1,0).getDate();
  const today=new Date();today.setHours(0,0,0,0);

  const days=[];
  for(let i=0;i<firstDay;i++)days.push(null);
  for(let d=1;d<=daysInMonth;d++)days.push(d);

  function getEvents(day){
    if(!day)return[];
    const dateStr=`${year}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    return events.filter(e=>e.date&&e.date.startsWith(dateStr));
  }

  return(<div>
    <div className="toolbar">
      <button className="btn btn-ghost btn-sm" onClick={()=>setMonth(new Date(year,m-1,1))}>← Previous</button>
      <h3 style={{margin:0}}>{month.toLocaleDateString('en-AE',{month:'long',year:'numeric'})}</h3>
      <button className="btn btn-ghost btn-sm" onClick={()=>setMonth(new Date(year,m+1,1))}>Next →</button>
      <button className="btn btn-primary btn-sm" onClick={()=>setMonth(new Date())}>Today</button>
      <span style={{marginLeft:'auto',fontSize:12,color:'#64748b'}}>{events.length} events this month</span>
    </div>
    <div className="card" style={{padding:0}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',background:'#f8fafc',borderBottom:'1px solid #e2e8f0'}}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} style={{padding:'10px',textAlign:'center',fontSize:11,fontWeight:700,color:'#64748b',textTransform:'uppercase'}}>{d}</div>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)'}}>
        {days.map((d,i)=>{
          const dEvents=getEvents(d);
          const isToday=d&&new Date(year,m,d).getTime()===today.getTime();
          return(
            <div key={i} style={{minHeight:90,padding:6,borderBottom:'1px solid #f1f5f9',borderRight:'1px solid #f1f5f9',background:isToday?'#f0fdf4':'#fff',position:'relative'}}>
              {d&&<>
                <div style={{fontSize:12,fontWeight:isToday?700:500,color:isToday?'#14B8A6':'#475569',marginBottom:4}}>{d}</div>
                {dEvents.slice(0,3).map((e,j)=>(
                  <div key={j} onClick={()=>setSelected(e)}
                    style={{fontSize:10,padding:'2px 5px',marginBottom:2,borderRadius:3,background:e.color+'20',color:e.color,cursor:'pointer',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                    {e.title}
                  </div>
                ))}
                {dEvents.length>3&&<div style={{fontSize:10,color:'#94a3b8',textAlign:'center'}}>+{dEvents.length-3} more</div>}
              </>}
            </div>
          );
        })}
      </div>
    </div>
    {selected&&<div className="modal-bg" onClick={()=>setSelected(null)}>
      <div className="modal" style={{maxWidth:420}}>
        <h2 style={{color:selected.color}}>{selected.title}</h2>
        <div style={{fontSize:13,color:'#64748b',marginBottom:14}}>Date: {new Date(selected.date).toLocaleDateString('en-AE')}</div>
        <span className="badge badge-blue">{selected.type}</span>
      </div>
    </div>}
  </div>);
}

// ── Quick Actions Bar (Floating Action Button) ─────────────────────────────────
function QuickActions({onNavigate}){
  const [open,setOpen]=useState(false);
  const actions=[
    {label:'New Invoice',     icon:'🧾',color:'#14B8A6',page:'invoices'},
    {label:'New Customer',    icon:'👥',color:'#2563eb',page:'customers'},
    {label:'New Expense',     icon:'💸',color:'#dc2626',page:'expenses'},
    {label:'New Lead',        icon:'🎯',color:'#7c3aed',page:'crm'},
    {label:'New Quotation',   icon:'📃',color:'#0f766e',page:'quotations'},
  ];
  return(
    <div style={{position:'fixed',bottom:20,right:20,zIndex:900}}>
      {open&&actions.map((a,i)=>(
        <div key={a.page} style={{position:'absolute',bottom:60+i*50,right:0,animation:'slideUp .2s'}}>
          <div onClick={()=>{onNavigate&&onNavigate(a.page);setOpen(false);}}
            style={{display:'flex',alignItems:'center',gap:10,background:'#fff',padding:'8px 14px',borderRadius:24,boxShadow:'0 3px 12px rgba(0,0,0,.15)',cursor:'pointer',whiteSpace:'nowrap'}}>
            <span style={{fontSize:16}}>{a.icon}</span>
            <span style={{fontSize:13,fontWeight:600,color:a.color}}>{a.label}</span>
          </div>
        </div>
      ))}
      <button onClick={()=>setOpen(!open)} style={{width:54,height:54,borderRadius:'50%',background:'#14B8A6',color:'#fff',border:'none',cursor:'pointer',fontSize:24,boxShadow:'0 3px 12px rgba(20,184,166,.4)',transform:open?'rotate(45deg)':'none',transition:'.2s'}}>+</button>
    </div>
  );
}

// ── Bank Reconciliation ────────────────────────────────────────────────────────
function BankReconciliation(){
  const [bankBalance,setBankBalance]=useState('');
  const [transactions,setTransactions]=useState([]);
  const [matched,setMatched]=useState({});
  const [loading,setLoading]=useState(false);

  function handleCSV(e){
    const file=e.target.files[0];
    if(!file)return;
    setLoading(true);
    const reader=new FileReader();
    reader.onload=()=>{
      const text=reader.result;
      const lines=text.split('\n').filter(l=>l.trim());
      const rows=lines.slice(1).map((line,i)=>{
        const cols=line.split(',').map(c=>c.replace(/"/g,'').trim());
        return{
          id:i,
          date:cols[0]||'',
          description:cols[1]||cols[2]||'',
          amount:parseFloat(cols[2]||cols[3]||0)||0,
          type:parseFloat(cols[2]||cols[3]||0)>=0?'credit':'debit',
        };
      });
      setTransactions(rows);
      setLoading(false);
    };
    reader.readAsText(file);
  }
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const totalCredit=transactions.filter(t=>t.amount>0).reduce((s,t)=>s+t.amount,0);
  const totalDebit=Math.abs(transactions.filter(t=>t.amount<0).reduce((s,t)=>s+t.amount,0));
  return(<div>
    <div className="alert alert-blue">Upload bank statement CSV file (Date, Description, Amount columns) to reconcile with your books.</div>
    <div className="card">
      <div className="form-grid" style={{marginBottom:16}}>
        <div className="form-group"><label>Statement Bank Balance</label><input type="number" value={bankBalance} onChange={e=>setBankBalance(e.target.value)} placeholder="0.00"/></div>
        <div className="form-group">
          <label>Upload Bank Statement (CSV)</label>
          <label style={{display:'inline-block',padding:'6px 14px',background:'#14B8A6',color:'#fff',borderRadius:7,cursor:'pointer',fontSize:13,fontWeight:600}}>
            {loading?<><Spinner/> Loading...</>:'📂 Choose CSV File'}
            <input type="file" accept=".csv" style={{display:'none'}} onChange={handleCSV}/>
          </label>
        </div>
      </div>
    </div>
    {transactions.length>0&&<>
      <div className="stat-grid">
        <div className="stat"><div className="label">Total Transactions</div><div className="value" style={{color:'#2563eb'}}>{transactions.length}</div></div>
        <div className="stat"><div className="label">Credits (Money In)</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(totalCredit)}</div></div>
        <div className="stat"><div className="label">Debits (Money Out)</div><div className="value" style={{color:'#dc2626',fontSize:15}}>{aed(totalDebit)}</div></div>
        <div className="stat"><div className="label">Net Movement</div><div className="value" style={{color:totalCredit>totalDebit?'#16a34a':'#dc2626',fontSize:15}}>{aed(totalCredit-totalDebit)}</div></div>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th><th>Reconciled</th></tr></thead>
        <tbody>{transactions.map(t=>(
          <tr key={t.id}>
            <td style={{fontSize:12}}>{t.date}</td>
            <td style={{fontSize:13}}>{t.description}</td>
            <td><span className={`badge badge-${t.amount>=0?'green':'red'}`}>{t.amount>=0?'Credit':'Debit'}</span></td>
            <td style={{fontWeight:600,color:t.amount>=0?'#16a34a':'#dc2626'}}>{aed(Math.abs(t.amount))}</td>
            <td><input type="checkbox" checked={!!matched[t.id]} onChange={e=>setMatched({...matched,[t.id]:e.target.checked})}/></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      <div className="card" style={{marginTop:14}}>
        <div style={{fontSize:13}}>Reconciled: <strong style={{color:'#16a34a'}}>{Object.values(matched).filter(Boolean).length} / {transactions.length}</strong> transactions</div>
      </div>
    </>}
  </div>);
}

// ── Sales Pipeline Forecast ────────────────────────────────────────────────────
function SalesForecast(){
  const [leads,setLeads]=useState([]);
  const [period,setPeriod]=useState('monthly');
  useEffect(()=>{api('GET','/crm/leads').then(setLeads).catch(()=>{});},[]);
  const STAGES=[
    {key:'new',label:'New',          probability:0.10,color:'#94a3b8'},
    {key:'contacted',label:'Contacted',probability:0.25,color:'#2563eb'},
    {key:'qualified',label:'Qualified',probability:0.50,color:'#7c3aed'},
    {key:'proposal',label:'Proposal',  probability:0.75,color:'#d97706'},
    {key:'won',label:'Won',           probability:1.00,color:'#16a34a'},
  ];
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;

  const stats=STAGES.map(s=>{
    const stageLeads=leads.filter(l=>l.status===s.key);
    const value=stageLeads.reduce((sum,l)=>sum+(l.estimatedValue||0),0);
    return{...s,count:stageLeads.length,value,weighted:value*s.probability};
  });

  const totalForecast=stats.reduce((s,r)=>s+r.weighted,0);
  const totalPipeline=stats.filter(s=>!['won','lost'].includes(s.key)).reduce((s,r)=>s+r.value,0);
  const wonRevenue=stats.find(s=>s.key==='won')?.value||0;

  return(<div>
    <div className="stat-grid">
      <div className="stat"><div className="label">Pipeline Value</div><div className="value" style={{color:'#7c3aed',fontSize:16}}>{aed(totalPipeline)}</div></div>
      <div className="stat"><div className="label">Weighted Forecast</div><div className="value" style={{color:'#0f766e',fontSize:16}}>{aed(totalForecast)}</div></div>
      <div className="stat"><div className="label">Closed Won</div><div className="value" style={{color:'#16a34a',fontSize:16}}>{aed(wonRevenue)}</div></div>
      <div className="stat"><div className="label">Win Rate</div><div className="value" style={{color:'#2563eb'}}>{leads.length?((leads.filter(l=>l.status==='won').length/leads.length)*100).toFixed(0):0}%</div></div>
    </div>
    <div className="card">
      <h3>Pipeline by Stage (Weighted Forecast)</h3>
      {stats.map(s=>(
        <div key={s.key} style={{marginBottom:14}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
            <div><span style={{display:'inline-block',width:10,height:10,background:s.color,borderRadius:'50%',marginRight:6}}/><strong>{s.label}</strong> <span style={{color:'#94a3b8',fontSize:12}}>({s.count} leads, {(s.probability*100)}% probability)</span></div>
            <div style={{display:'flex',gap:14,fontSize:13}}>
              <span style={{color:'#64748b'}}>{aed(s.value)}</span>
              <span style={{fontWeight:700,color:s.color,minWidth:100,textAlign:'right'}}>{aed(s.weighted)}</span>
            </div>
          </div>
          <div style={{height:8,background:'#f1f5f9',borderRadius:4}}>
            <div style={{width:`${Math.min((s.weighted/totalForecast*100)||0,100)}%`,height:'100%',background:s.color,borderRadius:4,transition:'.3s'}}/>
          </div>
        </div>
      ))}
    </div>
    <div className="alert alert-blue">💡 Weighted forecast multiplies each lead value by stage probability. This gives realistic revenue expectations based on where leads are in your pipeline.</div>
  </div>);
}

// ── Aging Reports (Receivables & Payables) ─────────────────────────────────────
function AgingReports(){
  const [type,setType]=useState('receivables');
  const [data,setData]=useState([]);
  useEffect(()=>{
    api('GET',type==='receivables'?'/invoices':'/bills').then(setData).catch(()=>{});
  },[type]);

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const today=new Date();today.setHours(0,0,0,0);
  function getBucket(dueDate){
    if(!dueDate)return'current';
    const due=new Date(dueDate);
    const diff=Math.ceil((today-due)/86400000);
    if(diff<=0)return'current';
    if(diff<=30)return'1_30';
    if(diff<=60)return'31_60';
    if(diff<=90)return'61_90';
    return'over_90';
  }

  const open=data.filter(r=>(r.total||0)-(r.paid||0)>0);
  const grouped={current:[],'1_30':[],'31_60':[],'61_90':[],'over_90':[]};
  open.forEach(r=>grouped[getBucket(r.dueDate)].push(r));

  const totals={
    current:grouped.current.reduce((s,r)=>s+(r.total-r.paid),0),
    '1_30':grouped['1_30'].reduce((s,r)=>s+(r.total-r.paid),0),
    '31_60':grouped['31_60'].reduce((s,r)=>s+(r.total-r.paid),0),
    '61_90':grouped['61_90'].reduce((s,r)=>s+(r.total-r.paid),0),
    over_90:grouped.over_90.reduce((s,r)=>s+(r.total-r.paid),0),
  };
  const grandTotal=Object.values(totals).reduce((s,n)=>s+n,0);

  return(<div>
    <div className="toolbar">
      <button className={`btn btn-sm ${type==='receivables'?'btn-primary':'btn-ghost'}`} onClick={()=>setType('receivables')}>Receivables (Customer Invoices)</button>
      <button className={`btn btn-sm ${type==='payables'?'btn-primary':'btn-ghost'}`} onClick={()=>setType('payables')}>Payables (Supplier Bills)</button>
    </div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(5,1fr)'}}>
      {[
        {l:'Current',     v:totals.current,   c:'#16a34a'},
        {l:'1-30 days',   v:totals['1_30'],   c:'#0369a1'},
        {l:'31-60 days',  v:totals['31_60'],  c:'#d97706'},
        {l:'61-90 days',  v:totals['61_90'],  c:'#dc2626'},
        {l:'Over 90 days',v:totals.over_90,   c:'#991b1b'},
      ].map(s=><div className="stat" key={s.l}>
        <div className="label">{s.l}</div>
        <div className="value" style={{color:s.c,fontSize:14}}>{aed(s.v)}</div>
      </div>)}
    </div>
    <div className="card" style={{padding:'16px 20px',background:'#f0fdf4'}}>
      <div style={{fontSize:13,color:'#16a34a',fontWeight:600}}>Total Outstanding: <span style={{fontSize:18}}>{aed(grandTotal)}</span></div>
      <div style={{fontSize:12,color:'#64748b',marginTop:4}}>{open.length} open {type==='receivables'?'invoices':'bills'}</div>
    </div>
    {Object.entries(grouped).map(([bucket,items])=>(
      items.length>0&&<div key={bucket} className="card" style={{padding:0,marginTop:14}}>
        <div style={{padding:'10px 16px',background:'#f8fafc',fontWeight:700,fontSize:13,borderBottom:'1px solid #e2e8f0',display:'flex',justifyContent:'space-between'}}>
          <span>{bucket==='current'?'Current (Not yet due)':bucket==='over_90'?'Over 90 days':bucket.replace('_','-')+' days'}</span>
          <span style={{color:'#dc2626'}}>{aed(totals[bucket])}</span>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Number</th><th>{type==='receivables'?'Customer':'Supplier'}</th><th>Date</th><th>Due Date</th><th>Total</th><th>Outstanding</th></tr></thead>
          <tbody>{items.map(r=><tr key={r.id}>
            <td style={{color:'#14B8A6',fontFamily:'monospace',fontSize:12}}>{r.number}</td>
            <td>{r.customerName||r.supplierName||'—'}</td>
            <td style={{fontSize:12}}>{r.date?new Date(r.date).toLocaleDateString('en-AE'):'—'}</td>
            <td style={{fontSize:12}}>{r.dueDate?new Date(r.dueDate).toLocaleDateString('en-AE'):'—'}</td>
            <td>{aed(r.total)}</td>
            <td style={{fontWeight:600,color:'#dc2626'}}>{aed(r.total-r.paid)}</td>
          </tr>)}</tbody>
        </table></div>
      </div>
    ))}
  </div>);
}

// ── Activity Feed (Recent activity across all modules) ─────────────────────────
function ActivityFeed(){
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    Promise.all([
      api('GET','/invoices').catch(()=>[]),
      api('GET','/customers').catch(()=>[]),
      api('GET','/expenses').catch(()=>[]),
      api('GET','/employees').catch(()=>[]),
      api('GET','/payments').catch(()=>[]),
    ]).then(([invs,custs,exps,emps,pays])=>{
      const all=[];
      invs.slice(0,15).forEach(i=>all.push({date:i.createdAt||i.date,type:'invoice',title:`Invoice ${i.number}`,subtitle:i.customerName,color:'#0f766e',icon:'🧾',amount:i.total}));
      custs.slice(0,15).forEach(c=>all.push({date:c.createdAt,type:'customer',title:`New Customer: ${c.name}`,subtitle:c.city,color:'#2563eb',icon:'👥'}));
      exps.slice(0,15).forEach(e=>all.push({date:e.createdAt||e.date,type:'expense',title:`Expense: ${e.description}`,subtitle:e.category,color:'#dc2626',icon:'💸',amount:e.amount}));
      emps.slice(0,10).forEach(e=>all.push({date:e.createdAt,type:'employee',title:`New Employee: ${e.name}`,subtitle:e.designation,color:'#7c3aed',icon:'👤'}));
      pays.slice(0,15).forEach(p=>all.push({date:p.createdAt||p.date,type:'payment',title:`Payment received`,subtitle:p.method,color:'#16a34a',icon:'💰',amount:p.amount}));
      all.sort((a,b)=>new Date(b.date)-new Date(a.date));
      setItems(all.slice(0,30));
      setLoading(false);
    });
  },[]);
  const aed=n=>n?`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`:'';
  return(<div>
    {loading&&<div className="empty"><Spinner/> Loading activity...</div>}
    {!loading&&items.length===0&&<div className="empty">No recent activity</div>}
    {items.map((it,i)=>(
      <div key={i} className="card" style={{padding:'14px 18px',marginBottom:8,display:'flex',gap:14,alignItems:'center'}}>
        <div style={{width:40,height:40,borderRadius:10,background:it.color+'15',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>{it.icon}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:600,fontSize:13,color:'#1e293b'}}>{it.title}</div>
          <div style={{fontSize:11,color:'#94a3b8',marginTop:2}}>{it.subtitle} • {it.date?new Date(it.date).toLocaleDateString('en-AE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}</div>
        </div>
        {it.amount&&<div style={{fontWeight:700,color:it.color,fontSize:13}}>{aed(it.amount)}</div>}
      </div>
    ))}
  </div>);
}

// ── Bulk Actions on Invoices ───────────────────────────────────────────────────
function BulkInvoiceActions(){
  const [invoices,setInvoices]=useState([]);
  const [selected,setSelected]=useState({});
  const [loading,setLoading]=useState(false);

  useEffect(()=>{api('GET','/invoices').then(setInvoices).catch(()=>{});},[]);

  async function bulkUpdate(status){
    const ids=Object.keys(selected).filter(id=>selected[id]);
    if(!ids.length){alert('Select at least one invoice');return;}
    setLoading(true);
    try{
      for(const id of ids)await api('PATCH',`/invoices/${id}`,{status});
      alert(`Updated ${ids.length} invoices to ${status}`);
      api('GET','/invoices').then(setInvoices);
      setSelected({});
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  async function bulkSendEmail(){
    const ids=Object.keys(selected).filter(id=>selected[id]);
    if(!ids.length)return;
    setLoading(true);
    let success=0,fail=0;
    for(const id of ids){
      try{await api('POST',`/email/invoice/${id}`,{});success++;}
      catch{fail++;}
    }
    alert(`Sent: ${success}, Failed: ${fail}`);
    setLoading(false);
  }

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const selectedCount=Object.values(selected).filter(Boolean).length;

  return(<div>
    <div className="toolbar">
      <span style={{fontWeight:600}}>{selectedCount} selected</span>
      <button className="btn btn-sm btn-primary" onClick={()=>bulkUpdate('sent')} disabled={!selectedCount||loading}>Mark as Sent</button>
      <button className="btn btn-sm btn-primary" onClick={()=>bulkUpdate('paid')} disabled={!selectedCount||loading}>Mark as Paid</button>
      <button className="btn btn-sm btn-blue" onClick={bulkSendEmail} disabled={!selectedCount||loading}>📧 Email All</button>
      <button className="btn btn-sm btn-danger" onClick={()=>bulkUpdate('cancelled')} disabled={!selectedCount||loading}>Cancel Selected</button>
      <button className="btn btn-sm btn-ghost" onClick={()=>setSelected(Object.fromEntries(invoices.map(i=>[i.id,true])))}>Select All</button>
      <button className="btn btn-sm btn-ghost" onClick={()=>setSelected({})}>Clear</button>
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th><input type="checkbox" onChange={e=>setSelected(e.target.checked?Object.fromEntries(invoices.map(i=>[i.id,true])):{})}/></th><th>Number</th><th>Customer</th><th>Date</th><th>Due</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>{invoices.map(i=>(
        <tr key={i.id}>
          <td><input type="checkbox" checked={!!selected[i.id]} onChange={e=>setSelected({...selected,[i.id]:e.target.checked})}/></td>
          <td style={{color:'#14B8A6',fontFamily:'monospace',fontSize:12}}>{i.number}</td>
          <td>{i.customerName}</td>
          <td style={{fontSize:12}}>{i.date?new Date(i.date).toLocaleDateString('en-AE'):''}</td>
          <td style={{fontSize:12}}>{i.dueDate?new Date(i.dueDate).toLocaleDateString('en-AE'):''}</td>
          <td>{aed(i.total)}</td>
          <td><span className={`badge badge-${i.status==='paid'?'green':i.status==='cancelled'?'red':i.status==='sent'?'blue':'gray'}`}>{i.status}</span></td>
        </tr>
      ))}</tbody>
    </table></div></div>
  </div>);
}

// ── Tax / VAT Detailed Report ──────────────────────────────────────────────────
function TaxReport(){
  const [period,setPeriod]=useState({from:new Date(new Date().getFullYear(),new Date().getMonth()-2,1).toISOString().split('T')[0],to:new Date().toISOString().split('T')[0]});
  const [data,setData]=useState({sales:0,purchases:0,salesVat:0,purchaseVat:0,netVat:0,salesByRate:{},details:[]});
  const [loading,setLoading]=useState(false);

  async function generate(){
    setLoading(true);
    try{
      const [invs,bills]=await Promise.all([
        api('GET','/invoices'),
        api('GET','/bills').catch(()=>[]),
      ]);
      const filtered=arr=>arr.filter(r=>{
        const d=r.date?new Date(r.date):null;
        if(!d)return false;
        return d>=new Date(period.from)&&d<=new Date(period.to)&&r.status!=='cancelled';
      });
      const fSales=filtered(invs);
      const fPurchases=filtered(bills);
      const sales=fSales.reduce((s,i)=>s+(i.subtotal||0),0);
      const salesVat=fSales.reduce((s,i)=>s+(i.vatAmount||0),0);
      const purchases=fPurchases.reduce((s,b)=>s+(b.subtotal||0),0);
      const purchaseVat=fPurchases.reduce((s,b)=>s+(b.vatAmount||0),0);
      setData({sales,purchases,salesVat,purchaseVat,netVat:salesVat-purchaseVat,fSales,fPurchases});
    }catch(e){alert(e.message);}
    setLoading(false);
  }

  useEffect(()=>{generate();},[]);
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;

  return(<div>
    <div className="toolbar">
      <div className="form-group" style={{flex:'0 0 auto'}}><label>From</label><input type="date" value={period.from} onChange={e=>setPeriod({...period,from:e.target.value})}/></div>
      <div className="form-group" style={{flex:'0 0 auto'}}><label>To</label><input type="date" value={period.to} onChange={e=>setPeriod({...period,to:e.target.value})}/></div>
      <button className="btn btn-primary" onClick={generate} disabled={loading}>{loading?<><Spinner/></>:'Generate Report'}</button>
      <button className="btn btn-ghost btn-sm" onClick={()=>window.print()}>🖨 Print</button>
    </div>
    <div className="stat-grid">
      <div className="stat"><div className="label">Total Sales (Net)</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(data.sales)}</div></div>
      <div className="stat"><div className="label">Output VAT (Sales)</div><div className="value" style={{color:'#0f766e',fontSize:15}}>{aed(data.salesVat)}</div></div>
      <div className="stat"><div className="label">Total Purchases (Net)</div><div className="value" style={{color:'#dc2626',fontSize:15}}>{aed(data.purchases)}</div></div>
      <div className="stat"><div className="label">Input VAT (Purchases)</div><div className="value" style={{color:'#7c3aed',fontSize:15}}>{aed(data.purchaseVat)}</div></div>
    </div>
    <div className="card" style={{background:data.netVat>=0?'#fef2f2':'#f0fdf4',border:`2px solid ${data.netVat>=0?'#dc2626':'#16a34a'}`}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <div style={{fontSize:12,color:'#64748b',textTransform:'uppercase',fontWeight:700}}>{data.netVat>=0?'VAT PAYABLE TO FTA':'VAT REFUNDABLE'}</div>
          <div style={{fontSize:11,color:'#64748b',marginTop:4}}>For period: {period.from} to {period.to}</div>
        </div>
        <div style={{fontSize:28,fontWeight:800,color:data.netVat>=0?'#dc2626':'#16a34a'}}>{aed(Math.abs(data.netVat))}</div>
      </div>
    </div>
    <div className="alert alert-blue">📋 Calculation: Output VAT (Sales) - Input VAT (Purchases) = Net VAT to remit to FTA. Submit this to your VAT return on the FTA portal.</div>
  </div>);
}


// ══════════════════════════════════════════════════════════════════════════════
// PURCHASING & INVENTORY — Enhanced Modules
// ══════════════════════════════════════════════════════════════════════════════

// ── Enhanced Products with Edit, Price History, Stock History ─────────────────
function ProductsEnhanced(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [editModal,setEditModal]=useState(false);
  const [detailModal,setDetailModal]=useState(false);
  const [form,setForm]=useState({vatRate:5,unit:'pcs'});
  const [selected,setSelected]=useState(null);
  const [movements,setMovements]=useState([]);
  const [search,setSearch]=useState('');
  const [catFilter,setCatFilter]=useState('all');
  const [categories,setCategories]=useState([]);
  const {result:ai,loading:aiL,run:runAI}=useAI('pricing-advice');

  const load=()=>{
    api('GET','/products').then(setRows).catch(()=>{});
    api('GET','/products/meta/categories').then(setCategories).catch(()=>{});
  };
  useEffect(()=>{load();},[]);

  async function save(){
    try{await api('POST','/products',form);setModal(false);setForm({vatRate:5,unit:'pcs'});load();}
    catch(e){alert(e.message);}
  }
  async function saveEdit(){
    try{await api('PUT',`/products/${form.id}`,form);setEditModal(false);load();}
    catch(e){alert(e.message);}
  }
  async function deleteProduct(id,name){
    if(!window.confirm(`Deactivate "${name}"?`))return;
    try{await api('DELETE',`/products/${id}`);load();}catch(e){alert(e.message);}
  }
  async function openDetail(prod){
    setSelected(prod);setDetailModal(true);
    api('GET',`/products/${prod.id}/movements`).then(setMovements).catch(()=>setMovements([]));
  }

  const filtered=rows.filter(r=>{
    const ms=!search||r.name.toLowerCase().includes(search.toLowerCase())||r.code.toLowerCase().includes(search.toLowerCase());
    const mc=catFilter==='all'||r.category===catFilter;
    return ms&&mc;
  });

  const lowStock=rows.filter(r=>r.stock<=r.minStock);
  const totalCostValue=rows.reduce((s,r)=>s+(r.stock||0)*(r.costPrice||0),0);
  const totalSellValue=rows.reduce((s,r)=>s+(r.stock||0)*(r.sellPrice||0),0);
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  const UNITS=['pcs','kg','ltr','box','ream','set','pair','mtr','ton','bag','roll','sqm'];

  return(<div>
    {lowStock.length>0&&<div className="alert alert-yellow">⚠ {lowStock.length} product(s) at or below minimum stock level</div>}
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))'}}>
      <div className="stat"><div className="label">Total Products</div><div className="value">{rows.length}</div></div>
      <div className="stat"><div className="label">Low Stock</div><div className="value" style={{color:'#dc2626'}}>{lowStock.length}</div></div>
      <div className="stat"><div className="label">Categories</div><div className="value" style={{color:'#7c3aed'}}>{categories.length}</div></div>
      <div className="stat"><div className="label">Cost Value</div><div className="value" style={{color:'#0f766e',fontSize:14}}>{aed(totalCostValue)}</div></div>
      <div className="stat"><div className="label">Sell Value</div><div className="value" style={{color:'#16a34a',fontSize:14}}>{aed(totalSellValue)}</div></div>
      <div className="stat"><div className="label">Potential Profit</div><div className="value" style={{color:'#2563eb',fontSize:14}}>{aed(totalSellValue-totalCostValue)}</div></div>
    </div>

    <div className="toolbar" style={{flexWrap:'wrap'}}>
      <button className="btn btn-primary" onClick={()=>{setForm({vatRate:5,unit:'pcs'});setModal(true);}}>+ Add Product</button>
      <ImportButton type="products" label="Products" onDone={()=>load()}/>
      <input placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:200}}/>
      <select value={catFilter} onChange={e=>setCatFilter(e.target.value)} style={{width:150}}>
        <option value="all">All Categories</option>
        {categories.map(c=><option key={c} value={c}>{c}</option>)}
      </select>
      <button className="btn btn-ai btn-sm" style={{marginLeft:'auto'}} onClick={()=>runAI({products:rows.length,lowStock:lowStock.length})} disabled={aiL}>AI Analysis {aiL&&<Spinner/>}</button>
    </div>
    <AIBox text={ai} loading={aiL}/>

    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Cost</th><th>Sell Price</th><th>Margin</th><th>VAT</th><th>Stock</th><th>Min</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{filtered.map(r=>{
        const margin=r.sellPrice>0?((r.sellPrice-r.costPrice)/r.sellPrice*100).toFixed(1):0;
        return<tr key={r.id}>
          <td style={{color:'#14B8A6',fontFamily:'monospace',fontSize:12}}>{r.code}</td>
          <td style={{fontWeight:600,cursor:'pointer'}} onClick={()=>openDetail(r)}>{r.name}</td>
          <td style={{fontSize:12,color:'#64748b'}}>{r.category||'—'}</td>
          <td>{aed(r.costPrice)}</td>
          <td style={{fontWeight:600}}>{aed(r.sellPrice)}</td>
          <td style={{color:margin>30?'#16a34a':margin>15?'#d97706':'#dc2626',fontWeight:600}}>{margin}%</td>
          <td style={{fontSize:12}}>{r.vatRate}%</td>
          <td style={{color:r.stock<=r.minStock?'#dc2626':'#16a34a',fontWeight:700}}>{r.stock} {r.unit}</td>
          <td style={{fontSize:12,color:'#64748b'}}>{r.minStock}</td>
          <td>{r.stock<=r.minStock?<span className="badge badge-red">Low</span>:<span className="badge badge-green">OK</span>}</td>
          <td>
            <div style={{display:'flex',gap:4}}>
              <button className="btn btn-sm btn-ghost" onClick={()=>openDetail(r)}>History</button>
              <button className="btn btn-sm btn-ghost" onClick={()=>{setForm({...r});setEditModal(true);}}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={()=>deleteProduct(r.id,r.name)}>Del</button>
            </div>
          </td>
        </tr>;
      })}
      {filtered.length===0&&<tr><td colSpan={11} className="empty">No products found</td></tr>}
      </tbody>
    </table></div></div>

    {/* Add Modal */}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:580}}><h2>Add Product</h2>
        <div className="form-grid">
          <div className="form-group"><label>Product Name *</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
          <div className="form-group"><label>Code (auto if blank)</label><input value={form.code||''} onChange={e=>setForm({...form,code:e.target.value})}/></div>
          <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
          <div className="form-group"><label>Category</label>
            <input list="cats" value={form.category||''} onChange={e=>setForm({...form,category:e.target.value})}/>
            <datalist id="cats">{categories.map(c=><option key={c} value={c}/>)}</datalist>
          </div>
          <div className="form-group"><label>Unit</label>
            <select value={form.unit||'pcs'} onChange={e=>setForm({...form,unit:e.target.value})}>
              {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Cost Price (AED)</label><input type="number" value={form.costPrice||''} onChange={e=>setForm({...form,costPrice:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>Sell Price (AED)</label><input type="number" value={form.sellPrice||''} onChange={e=>setForm({...form,sellPrice:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>VAT %</label><input type="number" value={form.vatRate||5} onChange={e=>setForm({...form,vatRate:parseFloat(e.target.value)||5})}/></div>
          <div className="form-group"><label>Opening Stock</label><input type="number" value={form.stock||''} onChange={e=>setForm({...form,stock:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>Min Stock Level</label><input type="number" value={form.minStock||''} onChange={e=>setForm({...form,minStock:parseFloat(e.target.value)||0})}/></div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={save}>Save Product</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* Edit Modal */}
    {editModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setEditModal(false)}>
      <div className="modal" style={{maxWidth:580}}><h2>Edit Product</h2>
        <div className="form-grid">
          <div className="form-group"><label>Product Name *</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
          <div className="form-group"><label>Code</label><input value={form.code||''} disabled style={{background:'#f8fafc'}}/></div>
          <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><input value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></div>
          <div className="form-group"><label>Category</label>
            <input list="cats2" value={form.category||''} onChange={e=>setForm({...form,category:e.target.value})}/>
            <datalist id="cats2">{categories.map(c=><option key={c} value={c}/>)}</datalist>
          </div>
          <div className="form-group"><label>Unit</label>
            <select value={form.unit||'pcs'} onChange={e=>setForm({...form,unit:e.target.value})}>
              {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Cost Price (AED)</label><input type="number" value={form.costPrice||''} onChange={e=>setForm({...form,costPrice:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>Sell Price (AED)</label><input type="number" value={form.sellPrice||''} onChange={e=>setForm({...form,sellPrice:parseFloat(e.target.value)||0})}/></div>
          <div className="form-group"><label>VAT %</label><input type="number" value={form.vatRate||5} onChange={e=>setForm({...form,vatRate:parseFloat(e.target.value)||5})}/></div>
          <div className="form-group"><label>Min Stock Level</label><input type="number" value={form.minStock||''} onChange={e=>setForm({...form,minStock:parseFloat(e.target.value)||0})}/></div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
          <button className="btn btn-ghost" onClick={()=>setEditModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* Detail / Movement History Modal */}
    {detailModal&&selected&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setDetailModal(false)}>
      <div className="modal" style={{maxWidth:620}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <div>
            <h2 style={{marginBottom:4}}>{selected.name}</h2>
            <div style={{fontSize:12,color:'#64748b'}}>{selected.code} · {selected.category} · {selected.unit}</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:20,fontWeight:700,color:selected.stock<=selected.minStock?'#dc2626':'#16a34a'}}>{selected.stock} {selected.unit}</div>
            <div style={{fontSize:11,color:'#94a3b8'}}>Current Stock</div>
          </div>
        </div>
        <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:16}}>
          <div className="stat"><div className="label">Cost</div><div className="value" style={{fontSize:14}}>{aed(selected.costPrice)}</div></div>
          <div className="stat"><div className="label">Sell Price</div><div className="value" style={{fontSize:14}}>{aed(selected.sellPrice)}</div></div>
          <div className="stat"><div className="label">Margin</div><div className="value" style={{fontSize:14,color:'#16a34a'}}>{selected.sellPrice>0?((selected.sellPrice-selected.costPrice)/selected.sellPrice*100).toFixed(1):0}%</div></div>
          <div className="stat"><div className="label">Stock Value</div><div className="value" style={{fontSize:13}}>{aed(selected.stock*selected.costPrice)}</div></div>
        </div>
        <h3 style={{marginBottom:10}}>Stock Movement History</h3>
        {movements.length===0?<div style={{color:'#94a3b8',fontSize:13,padding:'16px 0'}}>No movements recorded yet</div>:
        <div style={{maxHeight:240,overflowY:'auto'}}><table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'#f8fafc'}}>
            <th style={{padding:'8px 10px',fontSize:11,color:'#94a3b8',textAlign:'left'}}>Date</th>
            <th style={{padding:'8px 10px',fontSize:11,color:'#94a3b8',textAlign:'left'}}>Type</th>
            <th style={{padding:'8px 10px',fontSize:11,color:'#94a3b8',textAlign:'right'}}>Qty</th>
            <th style={{padding:'8px 10px',fontSize:11,color:'#94a3b8',textAlign:'right'}}>Balance</th>
            <th style={{padding:'8px 10px',fontSize:11,color:'#94a3b8',textAlign:'left'}}>Reference</th>
          </tr></thead>
          <tbody>{movements.map(m=>(
            <tr key={m.id} style={{borderBottom:'1px solid #f1f5f9'}}>
              <td style={{padding:'7px 10px',fontSize:12}}>{new Date(m.createdAt).toLocaleDateString('en-AE')}</td>
              <td style={{padding:'7px 10px'}}><span className={`badge badge-${m.type==='in'||m.type==='grn'?'green':m.type==='out'?'red':'blue'}`} style={{fontSize:10}}>{m.type}</span></td>
              <td style={{padding:'7px 10px',textAlign:'right',fontWeight:600,color:m.qty>=0?'#16a34a':'#dc2626'}}>{m.qty>=0?'+':''}{m.qty}</td>
              <td style={{padding:'7px 10px',textAlign:'right',fontFamily:'monospace',fontSize:12}}>{m.balance}</td>
              <td style={{padding:'7px 10px',fontSize:11,color:'#64748b'}}>{m.reference||'—'}</td>
            </tr>
          ))}</tbody>
        </table></div>}
        <button className="btn btn-ghost" style={{marginTop:16}} onClick={()=>setDetailModal(false)}>Close</button>
      </div>
    </div>}
  </div>);
}

// ── Enhanced Suppliers with Edit, Performance, Price Comparison ───────────────
function SuppliersEnhanced(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [editModal,setEditModal]=useState(false);
  const [perfModal,setPerfModal]=useState(false);
  const [compareModal,setCompareModal]=useState(false);
  const [form,setForm]=useState({});
  const [perf,setPerf]=useState(null);
  const [compareItems,setCompareItems]=useState([{item:'',suppPrices:[]}]);
  const {result:ai,loading:aiL,run:runAI}=useAI('supplier-analysis');

  const load=()=>api('GET','/suppliers').then(setRows).catch(()=>{});
  useEffect(()=>{load();},[]);

  async function save(){
    try{await api('POST','/suppliers',form);setModal(false);setForm({});load();}
    catch(e){alert(e.message);}
  }
  async function saveEdit(){
    try{await api('PUT',`/suppliers/${form.id}`,form);setEditModal(false);load();}
    catch(e){alert(e.message);}
  }
  async function deleteSupp(id,name){
    if(!window.confirm(`Deactivate "${name}"?`))return;
    try{await api('DELETE',`/suppliers/${id}`);load();}catch(e){alert(e.message);}
  }
  async function openPerf(supp){
    setPerf(null);setPerfModal(true);
    api('GET',`/suppliers/${supp.id}/performance`).then(setPerf).catch(()=>{});
  }

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const totalBalance=rows.reduce((s,r)=>s+(r.balance||0),0);

  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
      <div className="stat"><div className="label">Total Suppliers</div><div className="value">{rows.length}</div></div>
      <div className="stat"><div className="label">Active</div><div className="value" style={{color:'#16a34a'}}>{rows.filter(r=>r.active).length}</div></div>
      <div className="stat"><div className="label">Total Payable</div><div className="value" style={{color:'#dc2626',fontSize:14}}>{aed(totalBalance)}</div></div>
      <div className="stat"><div className="label">UAE Suppliers</div><div className="value" style={{color:'#2563eb'}}>{rows.filter(r=>r.country==='UAE').length}</div></div>
    </div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>{setForm({});setModal(true);}}>+ Add Supplier</button>
      <ImportButton type="suppliers" label="Suppliers" onDone={()=>load()}/>
      <button className="btn btn-ghost" onClick={()=>setCompareModal(true)}>📊 Price Comparison</button>
      <button className="btn btn-ai btn-sm" style={{marginLeft:'auto'}} onClick={()=>runAI({suppliers:rows.length})} disabled={aiL}>AI Analysis {aiL&&<Spinner/>}</button>
    </div>
    <AIBox text={ai} loading={aiL}/>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>Email</th><th>City</th><th>TRN</th><th>Balance</th><th>Actions</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <td style={{color:'#14B8A6',fontFamily:'monospace',fontSize:12}}>{r.code}</td>
        <td style={{fontWeight:600}}>{r.name}</td>
        <td style={{fontSize:12}}>{r.phone||'—'}</td>
        <td style={{fontSize:12,color:'#64748b'}}>{r.email||'—'}</td>
        <td style={{fontSize:12}}>{r.city||'—'}</td>
        <td style={{fontSize:11,color:'#64748b'}}>{r.trn||'—'}</td>
        <td style={{fontWeight:600,color:r.balance>0?'#dc2626':'#94a3b8'}}>{aed(r.balance)}</td>
        <td>
          <div style={{display:'flex',gap:4}}>
            <button className="btn btn-sm btn-ghost" onClick={()=>openPerf(r)}>Performance</button>
            <button className="btn btn-sm btn-ghost" onClick={()=>{setForm({...r});setEditModal(true);}}>Edit</button>
            <button className="btn btn-sm btn-danger" onClick={()=>deleteSupp(r.id,r.name)}>Del</button>
          </div>
        </td>
      </tr>)}
      {rows.length===0&&<tr><td colSpan={8} className="empty">No suppliers yet</td></tr>}
      </tbody>
    </table></div></div>

    {/* Add Modal */}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:520}}><h2>Add Supplier</h2>
        <div className="form-grid">
          {[['name','Supplier Name *'],['phone','Phone'],['email','Email'],['address','Address'],['city','City'],['country','Country'],['trn','TRN / VAT Number'],['notes','Notes']].map(([k,l])=>(
            <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
          ))}
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={save}>Save</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* Edit Modal */}
    {editModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setEditModal(false)}>
      <div className="modal" style={{maxWidth:520}}><h2>Edit Supplier</h2>
        <div className="form-grid">
          {[['name','Supplier Name *'],['phone','Phone'],['email','Email'],['address','Address'],['city','City'],['country','Country'],['trn','TRN / VAT Number'],['notes','Notes']].map(([k,l])=>(
            <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
          ))}
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
          <button className="btn btn-ghost" onClick={()=>setEditModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* Performance Modal */}
    {perfModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setPerfModal(false)}>
      <div className="modal" style={{maxWidth:620}}>
        {!perf?<div className="empty"><Spinner/> Loading...</div>:<>
          <h2 style={{marginBottom:4}}>{perf.supplier?.name}</h2>
          <div style={{fontSize:12,color:'#64748b',marginBottom:16}}>{perf.supplier?.city} · {perf.supplier?.phone}</div>
          <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)',marginBottom:16}}>
            <div className="stat"><div className="label">Total Billed</div><div className="value" style={{color:'#2563eb',fontSize:14}}>{aed(perf.totalBilled)}</div></div>
            <div className="stat"><div className="label">Total Paid</div><div className="value" style={{color:'#16a34a',fontSize:14}}>{aed(perf.totalPaid)}</div></div>
            <div className="stat"><div className="label">Outstanding</div><div className="value" style={{color:'#dc2626',fontSize:14}}>{aed(perf.outstanding)}</div></div>
          </div>
          <h3 style={{marginBottom:8}}>Recent Bills</h3>
          {perf.bills.length===0?<div style={{color:'#94a3b8',fontSize:13}}>No bills yet</div>:
          <div className="table-wrap"><table>
            <thead><tr><th>Number</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
            <tbody>{perf.bills.map(b=><tr key={b.id}>
              <td style={{color:'#14B8A6',fontSize:12}}>{b.number}</td>
              <td style={{fontSize:12}}>{b.date?new Date(b.date).toLocaleDateString('en-AE'):''}</td>
              <td>{aed(b.total)}</td>
              <td style={{color:'#16a34a'}}>{aed(b.paid)}</td>
              <td><span className={`badge badge-${b.status==='paid'?'green':b.status==='partial'?'yellow':'red'}`}>{b.status}</span></td>
            </tr>)}</tbody>
          </table></div>}
        </>}
        <button className="btn btn-ghost" style={{marginTop:16}} onClick={()=>setPerfModal(false)}>Close</button>
      </div>
    </div>}

    {/* Price Comparison Modal */}
    {compareModal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setCompareModal(false)}>
      <div className="modal" style={{maxWidth:700}}>
        <h2>Supplier Price Comparison</h2>
        <div className="alert alert-blue">Compare prices from different suppliers for the same item to find the best deal.</div>
        {compareItems.map((item,i)=>(
          <div key={i} style={{border:'1px solid #e2e8f0',borderRadius:8,padding:14,marginBottom:12}}>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:10}}>
              <input placeholder="Item/Product name" value={item.item} style={{flex:1}}
                onChange={e=>{const n=[...compareItems];n[i]={...n[i],item:e.target.value};setCompareItems(n);}}/>
              {compareItems.length>1&&<button className="btn btn-sm btn-danger" onClick={()=>setCompareItems(compareItems.filter((_,j)=>j!==i))}>×</button>}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:8}}>
              {rows.slice(0,6).map(supp=>(
                <div key={supp.id} style={{display:'flex',gap:6,alignItems:'center'}}>
                  <span style={{fontSize:12,color:'#475569',flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{supp.name}</span>
                  <input type="number" placeholder="Price" style={{width:80,fontSize:12,padding:'4px 8px'}}
                    onChange={e=>{
                      const n=[...compareItems];
                      const prices=n[i].suppPrices||[];
                      const idx=prices.findIndex(p=>p.suppId===supp.id);
                      if(idx>=0)prices[idx].price=parseFloat(e.target.value)||0;
                      else prices.push({suppId:supp.id,suppName:supp.name,price:parseFloat(e.target.value)||0});
                      n[i]={...n[i],suppPrices:prices};setCompareItems(n);
                    }}/>
                </div>
              ))}
            </div>
            {item.suppPrices&&item.suppPrices.length>1&&(()=>{
              const sorted=[...item.suppPrices].filter(p=>p.price>0).sort((a,b)=>a.price-b.price);
              const best=sorted[0];
              if(!best)return null;
              return<div style={{marginTop:10,padding:'8px 12px',background:'#f0fdf4',borderRadius:6,fontSize:13}}>
                🏆 Best price: <strong>{best.suppName}</strong> at <strong style={{color:'#16a34a'}}>AED {best.price}</strong>
                {sorted[1]&&<span style={{color:'#64748b'}}> — saves AED {(sorted[1].price-best.price).toFixed(2)} vs next cheapest</span>}
              </div>;
            })()}
          </div>
        ))}
        <div style={{display:'flex',gap:8,marginTop:4}}>
          <button className="btn btn-ghost" onClick={()=>setCompareItems([...compareItems,{item:'',suppPrices:[]}])}>+ Add Item</button>
          <button className="btn btn-ghost" onClick={()=>setCompareModal(false)}>Close</button>
        </div>
      </div>
    </div>}
  </div>);
}

// ── Enhanced LPO / Purchase Orders ────────────────────────────────────────────
function LPOEnhanced(){
  const [rows,setRows]=useState([]);
  const [modal,setModal]=useState(false);
  const [viewModal,setViewModal]=useState(false);
  const [selected,setSelected]=useState(null);
  const [suppliers,setSuppliers]=useState([]);
  const [products,setProducts]=useState([]);
  const [form,setForm]=useState({items:[{description:'',qty:1,unitPrice:0,vatRate:5}],status:'draft'});

  const load=()=>{
    api('GET','/lpo').then(setRows).catch(()=>{});
    api('GET','/suppliers').then(setSuppliers).catch(()=>{});
    api('GET','/products').then(setProducts).catch(()=>{});
  };
  useEffect(()=>{load();},[]);

  function calcTotals(items){
    const subtotal=items.reduce((s,i)=>s+(i.qty||0)*(i.unitPrice||0),0);
    const vatAmount=items.reduce((s,i)=>s+(i.qty||0)*(i.unitPrice||0)*(i.vatRate||5)/100,0);
    return{subtotal,vatAmount,total:subtotal+vatAmount};
  }
  function updateItem(i,k,v){
    const items=[...form.items];items[i]={...items[i],[k]:v};
    const totals=calcTotals(items);
    setForm({...form,items,...totals});
  }
  function addItem(){setForm({...form,items:[...form.items,{description:'',qty:1,unitPrice:0,vatRate:5}]});}
  function removeItem(i){const items=form.items.filter((_,j)=>j!==i);setForm({...form,items,...calcTotals(items)});}

  async function save(){
    try{
      const totals=calcTotals(form.items);
      await api('POST','/lpo',{...form,...totals});
      setModal(false);setForm({items:[{description:'',qty:1,unitPrice:0,vatRate:5}],status:'draft'});load();
    }catch(e){alert(e.message);}
  }
  async function approve(id){
    try{await api('PATCH',`/lpo/${id}/approve`);load();alert('LPO Approved!');}
    catch(e){alert(e.message);}
  }
  async function receive(id){
    if(!window.confirm('Mark as received? This will update stock levels.'))return;
    try{await api('POST',`/lpo/${id}/receive`);load();alert('Goods received and stock updated!');}
    catch(e){alert(e.message);}
  }

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2})}`;
  const statusColor={draft:'gray',approved:'blue',sent:'yellow',partial:'orange',received:'green',cancelled:'red'};

  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
      <div className="stat"><div className="label">Total LPOs</div><div className="value">{rows.length}</div></div>
      <div className="stat"><div className="label">Pending Approval</div><div className="value" style={{color:'#d97706'}}>{rows.filter(r=>r.status==='draft').length}</div></div>
      <div className="stat"><div className="label">Approved</div><div className="value" style={{color:'#2563eb'}}>{rows.filter(r=>r.status==='approved').length}</div></div>
      <div className="stat"><div className="label">Received</div><div className="value" style={{color:'#16a34a'}}>{rows.filter(r=>r.status==='received').length}</div></div>
    </div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>{setForm({items:[{description:'',qty:1,unitPrice:0,vatRate:5}],status:'draft'});setModal(true);}}>+ New Purchase Order</button>
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>LPO Number</th><th>Supplier</th><th>Date</th><th>Delivery</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{rows.map(r=>(
        <tr key={r.id}>
          <td style={{color:'#14B8A6',fontFamily:'monospace',fontSize:12}}>{r.number}</td>
          <td style={{fontWeight:500}}>{r.supplier||'—'}</td>
          <td style={{fontSize:12}}>{r.date?new Date(r.date).toLocaleDateString('en-AE'):''}</td>
          <td style={{fontSize:12,color:r.deliveryDate&&new Date(r.deliveryDate)<new Date()?'#dc2626':'#64748b'}}>{r.deliveryDate?new Date(r.deliveryDate).toLocaleDateString('en-AE'):'—'}</td>
          <td style={{fontWeight:600}}>{aed(r.total)}</td>
          <td><span className={`badge badge-${statusColor[r.status]||'gray'}`}>{r.status}</span></td>
          <td>
            <div style={{display:'flex',gap:4}}>
              <button className="btn btn-sm btn-ghost" onClick={()=>{setSelected(r);setViewModal(true);}}>View</button>
              {r.status==='draft'&&<button className="btn btn-sm btn-primary" onClick={()=>approve(r.id)}>Approve</button>}
              {r.status==='approved'&&<button className="btn btn-sm btn-primary" onClick={()=>receive(r.id)}>Receive Goods</button>}
            </div>
          </td>
        </tr>
      ))}
      {rows.length===0&&<tr><td colSpan={7} className="empty">No purchase orders yet</td></tr>}
      </tbody>
    </table></div></div>

    {/* New LPO Modal */}
    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal" style={{maxWidth:700}}>
        <h2>New Purchase Order</h2>
        <div className="form-grid" style={{marginBottom:16}}>
          <div className="form-group"><label>Supplier</label>
            <select value={form.supplier||''} onChange={e=>setForm({...form,supplier:e.target.value})}>
              <option value="">Select supplier...</option>
              {suppliers.map(s=><option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Expected Delivery</label><input type="date" value={form.deliveryDate||''} onChange={e=>setForm({...form,deliveryDate:e.target.value})}/></div>
          <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label><input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
        </div>

        {/* Line items */}
        <div style={{marginBottom:8}}>
          {form.items.map((item,i)=>(
            <div key={i} style={{display:'flex',gap:6,marginBottom:6,alignItems:'flex-end'}}>
              <div className="form-group" style={{flex:2}}>
                {i===0&&<label>Description / Product</label>}
                <input list={`prods${i}`} value={item.description||''} onChange={e=>updateItem(i,'description',e.target.value)} placeholder="Item description"/>
                <datalist id={`prods${i}`}>{products.map(p=><option key={p.id} value={p.name}/>)}</datalist>
              </div>
              <div className="form-group" style={{width:70}}>
                {i===0&&<label>Qty</label>}
                <input type="number" value={item.qty||1} onChange={e=>updateItem(i,'qty',parseFloat(e.target.value)||0)}/>
              </div>
              <div className="form-group" style={{width:110}}>
                {i===0&&<label>Unit Price</label>}
                <input type="number" value={item.unitPrice||''} onChange={e=>updateItem(i,'unitPrice',parseFloat(e.target.value)||0)} placeholder="0.00"/>
              </div>
              <div className="form-group" style={{width:65}}>
                {i===0&&<label>VAT%</label>}
                <input type="number" value={item.vatRate||5} onChange={e=>updateItem(i,'vatRate',parseFloat(e.target.value)||0)}/>
              </div>
              <div style={{width:80,textAlign:'right',paddingBottom:4,fontSize:13,fontWeight:600,color:'#16a34a'}}>
                {aed((item.qty||0)*(item.unitPrice||0))}
              </div>
              {form.items.length>1&&<button className="btn btn-sm btn-danger" style={{flexShrink:0}} onClick={()=>removeItem(i)}>×</button>}
            </div>
          ))}
          <button className="btn btn-ghost btn-sm" onClick={addItem}>+ Add Line</button>
        </div>

        <div style={{display:'flex',justifyContent:'flex-end',padding:'12px 0',borderTop:'1px solid #f1f5f9'}}>
          <div style={{width:260}}>
            <div style={{display:'flex',justifyContent:'space-between',padding:'4px 0',fontSize:13}}><span style={{color:'#64748b'}}>Subtotal</span><span>{aed(form.subtotal||0)}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',padding:'4px 0',fontSize:13}}><span style={{color:'#64748b'}}>VAT</span><span>{aed(form.vatAmount||0)}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',fontWeight:700,fontSize:15,borderTop:'2px solid #1e293b',marginTop:4}}><span>Total</span><span style={{color:'#14B8A6'}}>{aed(form.total||0)}</span></div>
          </div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-primary" onClick={save}>Create PO</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* View LPO Modal */}
    {viewModal&&selected&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setViewModal(false)}>
      <div className="modal" style={{maxWidth:620}}>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}>
          <div><h2 style={{marginBottom:4}}>Purchase Order</h2><div style={{color:'#14B8A6',fontWeight:700}}>{selected.number}</div></div>
          <span className={`badge badge-${statusColor[selected.status]||'gray'}`} style={{fontSize:13,padding:'6px 12px'}}>{selected.status}</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:16}}>
          <div><div style={{fontSize:11,color:'#94a3b8',marginBottom:2}}>Supplier</div><div style={{fontWeight:600}}>{selected.supplier||'—'}</div></div>
          <div><div style={{fontSize:11,color:'#94a3b8',marginBottom:2}}>Expected Delivery</div><div>{selected.deliveryDate?new Date(selected.deliveryDate).toLocaleDateString('en-AE'):'—'}</div></div>
        </div>
        <table style={{width:'100%',borderCollapse:'collapse',marginBottom:16}}>
          <thead><tr style={{background:'#f8fafc'}}><th style={{padding:'8px 12px',textAlign:'left',fontSize:12}}>Item</th><th style={{padding:'8px 12px',textAlign:'right',fontSize:12}}>Qty</th><th style={{padding:'8px 12px',textAlign:'right',fontSize:12}}>Price</th><th style={{padding:'8px 12px',textAlign:'right',fontSize:12}}>Total</th></tr></thead>
          <tbody>{(JSON.parse(selected.items||'[]')).map((it,i)=>(
            <tr key={i} style={{borderBottom:'1px solid #f1f5f9'}}>
              <td style={{padding:'8px 12px',fontSize:13}}>{it.description}</td>
              <td style={{padding:'8px 12px',textAlign:'right',fontSize:13}}>{it.qty}</td>
              <td style={{padding:'8px 12px',textAlign:'right',fontSize:13}}>{aed(it.unitPrice)}</td>
              <td style={{padding:'8px 12px',textAlign:'right',fontWeight:600,fontSize:13}}>{aed(it.qty*it.unitPrice)}</td>
            </tr>
          ))}</tbody>
        </table>
        <div style={{display:'flex',justifyContent:'flex-end'}}>
          <div style={{width:240}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,padding:'4px 0'}}><span style={{color:'#64748b'}}>Subtotal</span><span>{aed(selected.subtotal)}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,padding:'4px 0'}}><span style={{color:'#64748b'}}>VAT</span><span>{aed(selected.vatAmount)}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:15,borderTop:'2px solid #1e293b',padding:'8px 0',marginTop:4}}><span>Total</span><span style={{color:'#14B8A6'}}>{aed(selected.total)}</span></div>
          </div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:8}}>
          {selected.status==='draft'&&<button className="btn btn-primary" onClick={()=>{approve(selected.id);setViewModal(false);}}>Approve PO</button>}
          {selected.status==='approved'&&<button className="btn btn-primary" onClick={()=>{receive(selected.id);setViewModal(false);}}>Receive Goods</button>}
          <button className="btn btn-ghost" onClick={()=>window.print()}>🖨 Print</button>
          <button className="btn btn-ghost" onClick={()=>setViewModal(false)}>Close</button>
        </div>
      </div>
    </div>}
  </div>);
}

// ── Inventory Dashboard ────────────────────────────────────────────────────────
function InventoryDashboard(){
  const [products,setProducts]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{api('GET','/products').then(p=>{setProducts(p);setLoading(false);}).catch(()=>setLoading(false));},[]);

  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  const lowStock=products.filter(p=>p.stock<=p.minStock&&p.stock>0);
  const outOfStock=products.filter(p=>p.stock===0);
  const overstock=products.filter(p=>p.minStock>0&&p.stock>=p.minStock*3);
  const categories=[...new Set(products.map(p=>p.category).filter(Boolean))];

  const byCategory=categories.map(cat=>{
    const prods=products.filter(p=>p.category===cat);
    return{cat,count:prods.length,value:prods.reduce((s,p)=>s+(p.stock||0)*(p.costPrice||0),0)};
  }).sort((a,b)=>b.value-a.value);
  const maxCatVal=Math.max(...byCategory.map(c=>c.value),1);

  if(loading)return<div className="empty"><Spinner/> Loading...</div>;

  return(<div>
    <div className="stat-grid" style={{gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))'}}>
      <div className="stat"><div className="label">Total Products</div><div className="value">{products.length}</div></div>
      <div className="stat"><div className="label">Out of Stock</div><div className="value" style={{color:'#dc2626'}}>{outOfStock.length}</div></div>
      <div className="stat"><div className="label">Low Stock</div><div className="value" style={{color:'#d97706'}}>{lowStock.length}</div></div>
      <div className="stat"><div className="label">Overstock</div><div className="value" style={{color:'#7c3aed'}}>{overstock.length}</div></div>
      <div className="stat"><div className="label">Total Cost Value</div><div className="value" style={{color:'#0f766e',fontSize:13}}>{aed(products.reduce((s,p)=>s+(p.stock||0)*(p.costPrice||0),0))}</div></div>
      <div className="stat"><div className="label">Total Sell Value</div><div className="value" style={{color:'#16a34a',fontSize:13}}>{aed(products.reduce((s,p)=>s+(p.stock||0)*(p.sellPrice||0),0))}</div></div>
    </div>

    {outOfStock.length>0&&<div className="alert alert-red">🚨 {outOfStock.length} product(s) OUT OF STOCK: {outOfStock.slice(0,5).map(p=>p.name).join(', ')}{outOfStock.length>5?` +${outOfStock.length-5} more`:''}</div>}
    {lowStock.length>0&&<div className="alert alert-yellow">⚠ {lowStock.length} product(s) LOW STOCK — consider reordering</div>}

    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <div className="card">
        <h3>Stock by Category</h3>
        {byCategory.slice(0,8).map(c=>(
          <div key={c.cat} style={{marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:3}}>
              <span style={{fontWeight:500}}>{c.cat}</span>
              <span style={{color:'#64748b'}}>{c.count} products · {aed(c.value)}</span>
            </div>
            <div style={{height:6,background:'#f1f5f9',borderRadius:3}}>
              <div style={{width:`${(c.value/maxCatVal)*100}%`,height:'100%',background:'#14B8A6',borderRadius:3}}/>
            </div>
          </div>
        ))}
        {byCategory.length===0&&<div style={{color:'#94a3b8',fontSize:13}}>No categories set</div>}
      </div>

      <div className="card">
        <h3>Critical Stock Alerts</h3>
        {[...outOfStock,...lowStock].slice(0,8).map(p=>(
          <div key={p.id} className="stat-mini">
            <div>
              <div style={{fontSize:13,fontWeight:500}}>{p.name}</div>
              <div style={{fontSize:11,color:'#94a3b8'}}>{p.category||'—'} · Min: {p.minStock} {p.unit}</div>
            </div>
            <span className={`badge badge-${p.stock===0?'red':'yellow'}`}>{p.stock===0?'Out':p.stock+' '+p.unit}</span>
          </div>
        ))}
        {outOfStock.length===0&&lowStock.length===0&&<div style={{color:'#16a34a',fontSize:13}}>✅ All stock levels are OK</div>}
      </div>
    </div>
  </div>);
}

const NAV=[
  {section:'Main'},
  {id:'dashboard',      label:'Dashboard',           icon:'📊',C:Dashboard},
  {id:'calendar',       label:'Calendar',            icon:'📅',C:CalendarView},
  {id:'activity',       label:'Activity Feed',       icon:'⚡',C:ActivityFeed},
  {id:'ai-chat',        label:'AI Assistant',        icon:'AI', C:()=><div className="card"><AIChat/></div>},
  {id:'workflows',      label:'Automation',          icon:'AUTO',C:WorkflowAutomation},
  {section:'CRM & Sales'},
  {id:'crm',            label:'CRM / Leads',         icon:'🎯',C:CRM},
  {id:'crm-kanban',     label:'Pipeline (Kanban)',   icon:'📋',C:CRMKanban},
  {id:'sales-forecast', label:'Sales Forecast',      icon:'📈',C:SalesForecast},
  {id:'customers',      label:'Customers',           icon:'👥',C:Customers},
  {id:'quotations',     label:'Quotations',          icon:'📃',C:Quotations},
  {id:'invoices',       label:'Invoices',            icon:'🧾',C:Invoices},
  {id:'bulk-invoices',  label:'Bulk Invoice Actions',icon:'📦',C:BulkInvoiceActions},
  {id:'recurring-inv',  label:'Recurring Invoices',  icon:'🔁',C:RecurringInvoices},
  {id:'contracts',      label:'Contracts',           icon:'📜',C:Contracts},
  {id:'crm-advanced',   label:'Campaigns & Support', icon:'📢',C:CRMAdvanced},
  {id:'crm-lifecycle',  label:'CLV & Loyalty',       icon:'💎',C:CRMLifecycle},
  {section:'Purchasing'},
  {id:'suppliers',      label:'Suppliers',           icon:'🏭',C:SuppliersEnhanced},
  {id:'lpo',            label:'Purchase Orders',     icon:'📋',C:LPOEnhanced},
  {id:'auto-po',        label:'Auto Purchase Order', icon:'🛒',C:AutoPurchaseOrder},
  {id:'finance-adv',    label:'Finance Advanced',    icon:'💱',C:FinanceAdvanced},
  {id:'invoice-ocr',    label:'Invoice OCR (AI)',    icon:'🔍',C:InvoiceOCR},
  {id:'recurring',      label:'Recurring Expenses',  icon:'🔁',C:RecurringExpenses},
  {section:'Inventory'},
  {id:'inv-dashboard',  label:'Inventory Overview',  icon:'📊',C:InventoryDashboard},
  {id:'products',       label:'Products',            icon:'📦',C:ProductsEnhanced},
  {id:'inventory',      label:'Inventory Mgmt',      icon:'🔄',C:InventoryModule},
  {id:'inv-advanced',   label:'Advanced Inventory',  icon:'🔬',C:InventoryAdvanced},
  {id:'cycle-count',    label:'Cycle Count',         icon:'📋',C:CycleCount},
  {id:'warehouse',      label:'Warehouse',           icon:'WH',C:WarehouseModule},
  {section:'Finance'},
  {id:'accounts',       label:'Accounts',            icon:'📒',C:Accounts},
  {id:'expenses',       label:'Expenses',            icon:'💸',C:Expenses},
  {id:'pdc',            label:'PDC Cheques',         icon:'🏦',C:PDC},
  {id:'petty-cash',     label:'Petty Cash',          icon:'💰',C:PettyCash},
  {id:'vat',            label:'VAT Returns',         icon:'📑',C:VAT},
  {id:'tax-report',     label:'Tax Report (Detail)', icon:'📊',C:TaxReport},
  {id:'aging',          label:'Aging Analysis',      icon:'⏰',C:AgingReports},
  {id:'bank-recon',     label:'Bank Reconciliation', icon:'🏛',C:BankReconciliation},
  {section:'HR'},
  {id:'employees',      label:'Employees',           icon:'👤',C:Employees},
  {id:'hr',             label:'HR Management',       icon:'HR',C:HRModule},
  {id:'salary',         label:'Salary / WPS',        icon:'💳',C:Salary},
  {id:'wps-export',     label:'WPS SIF Export',      icon:'🏛',C:WPSExport},
  {id:'performance',    label:'Performance',         icon:'🏆',C:PerformanceModule},
  {id:'feedback-360',   label:'360 Feedback',        icon:'🔄',C:Feedback360},
  {id:'hr-lifecycle',   label:'Recruitment & OKRs',  icon:'🚀',C:HRLifecycle},
  {id:'org-chart',      label:'Org Chart',           icon:'🌳',C:OrgChart},
  {section:'Reports'},
  {id:'reports',        label:'Reports',             icon:'📈',C:Reports},
  {id:'profit-customer',label:'Profit by Customer',  icon:'💹',C:ProfitByCustomer},
  {id:'report-builder', label:'Report Builder',      icon:'RB',C:ReportBuilder},
  {id:'export',         label:'Data Export',         icon:'📤',C:DataExport},
  {id:'import',         label:'Data Import',         icon:'📥',C:DataImport},
  {id:'audit',          label:'Audit Log',           icon:'🔍',C:AuditLog},
  {section:'System'},
  {id:'users',          label:'User Management',     icon:'👥',C:UserManagement},
  {id:'change-password',label:'Change Password',     icon:'🔑',C:ChangePassword},
  {id:'settings',       label:'Settings',            icon:'SYS',C:CompanySettings},
];
export default function App(){
  const [sidebarOpen,setSidebarOpen]=useState(false);
  // Validate stored token on startup
  useEffect(()=>{
    const token=localStorage.getItem('erp_token');
    if(token){
      try{
        const payload=JSON.parse(atob(token.split('.')[1]));
        if(payload.exp&&payload.exp*1000<Date.now()){
          // Token expired - clear everything
          localStorage.removeItem('erp_token');
          localStorage.removeItem('erp_company');
          localStorage.removeItem('erp_modules');
          window.location.reload();
        }
      }catch(e){
        localStorage.removeItem('erp_token');
        localStorage.removeItem('erp_company');
        localStorage.removeItem('erp_modules');
      }
    }
  },[]);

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
            <div className="name">{user.name}</div>
            <div className="role">{user.role}</div>
            <button className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center',background:'rgba(255,255,255,.08)',color:'#fff',border:'1px solid rgba(255,255,255,.15)'}} onClick={logout}>Sign Out</button>
          </div>
        </div>
        <div className="main">
          <div className="topbar">
            <button onClick={()=>setSidebarOpen(o=>!o)} style={{background:'none',border:'none',cursor:'pointer',fontSize:20,padding:'4px 8px',display:'none'}} className="mobile-menu-btn">☰</button>
            <h1>{pageTitle}</h1>
            <NLQBar/>
            <div style={{fontSize:12,color:'#64748b'}}>{new Date().toLocaleDateString('en-AE',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</div>
            <NotificationBell/>
            <DarkModeToggle/>
            <LangToggle/>
          </div>
          <LicenseBar/>
          <div className="content"><PageComp/></div>
        </div>
      </div>
    </>
  );
}
