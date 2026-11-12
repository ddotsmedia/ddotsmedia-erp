import { useState, useEffect } from 'react';

const API = window.location.port === '5051' ? '' : (window.location.port === '3001' ? 'http://localhost:5051' : '');
const ERP_URL = window.location.protocol + '//' + window.location.hostname.replace('admin.','') ;

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'DM Sans',sans-serif;background:#f0f2f5;color:#1e293b;font-size:14px;}
.app{display:flex;height:100vh;overflow:hidden;}
.sidebar{width:220px;background:#1a2332;display:flex;flex-direction:column;flex-shrink:0;}
.sidebar-logo{padding:20px 16px 16px;border-bottom:1px solid rgba(255,255,255,.08);}
.logo-text{font-size:15px;font-weight:700;color:#fff;}
.logo-sub{font-size:11px;color:rgba(255,255,255,.4);margin-top:2px;}
.nav{flex:1;padding:8px 0;overflow-y:auto;}
.nav-section{padding:16px 16px 5px;font-size:10px;color:rgba(255,255,255,.35);text-transform:uppercase;letter-spacing:1.2px;font-weight:600;}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 16px;cursor:pointer;color:rgba(255,255,255,.6);font-size:13px;font-weight:500;border-left:3px solid transparent;transition:.15s;}
.nav-item:hover{background:rgba(255,255,255,.06);color:#fff;}
.nav-item.active{background:rgba(20,184,166,.15);color:#14B8A6;border-left-color:#14B8A6;}
.sidebar-footer{padding:14px 16px;border-top:1px solid rgba(255,255,255,.08);}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.topbar{padding:0 24px;height:52px;background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.topbar h1{font-size:16px;font-weight:700;color:#1e293b;flex:1;}
.content{flex:1;overflow-y:auto;padding:24px;background:#f0f2f5;}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.card h3{font-size:14px;font-weight:600;color:#1e293b;margin-bottom:16px;}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;margin-bottom:20px;}
.stat{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.stat .label{font-size:11px;color:#94a3b8;margin-bottom:6px;text-transform:uppercase;letter-spacing:.6px;font-weight:600;}
.stat .value{font-size:22px;font-weight:700;color:#1e293b;}
table{width:100%;border-collapse:collapse;}
th,td{padding:10px 14px;text-align:left;border-bottom:1px solid #f1f5f9;}
th{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;background:#f8fafc;font-weight:600;}
tr:hover td{background:#f8fafc;}
.table-wrap{overflow-x:auto;}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 16px;border-radius:7px;border:none;cursor:pointer;font-size:13px;font-weight:600;transition:.15s;white-space:nowrap;font-family:inherit;}
.btn:disabled{opacity:.5;cursor:not-allowed;}
.btn-primary{background:#14B8A6;color:#fff;}.btn-primary:hover:not(:disabled){background:#0d9488;}
.btn-ghost{background:#fff;color:#475569;border:1px solid #e2e8f0;}.btn-ghost:hover{background:#f8fafc;}
.btn-danger{background:#ef4444;color:#fff;}.btn-danger:hover{background:#dc2626;}
.btn-blue{background:#2563eb;color:#fff;}.btn-blue:hover{background:#1d4ed8;}
.btn-sm{padding:4px 10px;font-size:12px;}
.form-group{display:flex;flex-direction:column;gap:5px;}
.form-group label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;font-weight:600;}
.form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;}
input,select,textarea{background:#fff;border:1px solid #e2e8f0;color:#1e293b;padding:8px 12px;border-radius:7px;font-size:13px;width:100%;font-family:inherit;}
input:focus,select:focus,textarea:focus{outline:none;border-color:#14B8A6;box-shadow:0 0 0 3px rgba(20,184,166,.1);}
.badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:600;}
.badge-green{background:#dcfce7;color:#16a34a;}.badge-red{background:#fee2e2;color:#dc2626;}
.badge-yellow{background:#fef9c3;color:#ca8a04;}.badge-blue{background:#dbeafe;color:#2563eb;}
.badge-purple{background:#ede9fe;color:#7c3aed;}.badge-gray{background:#f1f5f9;color:#64748b;}
.badge-orange{background:#ffedd5;color:#c2410c;}.badge-teal{background:#ccfbf1;color:#0f766e;}
.alert{padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;border-left:4px solid;}
.alert-red{background:#fef2f2;border-color:#ef4444;color:#dc2626;}
.alert-yellow{background:#fffbeb;border-color:#f59e0b;color:#b45309;}
.alert-green{background:#f0fdf4;border-color:#22c55e;color:#15803d;}
.alert-blue{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8;}
.modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;}
.modal{background:#fff;border-radius:14px;padding:28px;width:100%;max-width:700px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.15);}
.modal h2{font-size:17px;font-weight:700;margin-bottom:20px;}
.tabs{display:flex;gap:2px;background:#f1f5f9;border-radius:9px;padding:3px;margin-bottom:20px;flex-wrap:wrap;}
.tab{padding:7px 16px;border-radius:7px;cursor:pointer;font-size:13px;color:#64748b;font-weight:500;transition:.15s;}
.tab.active{background:#fff;color:#1e293b;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.1);}
.toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
.search-input{background:#fff;border:1px solid #e2e8f0;color:#1e293b;padding:8px 12px;border-radius:7px;font-size:13px;width:220px;}
.empty{text-align:center;padding:48px;color:#94a3b8;font-size:13px;}
.stat-mini{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;}
.stat-mini:last-child{border-bottom:none;}
.login-page{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f0f2f5;}
.login-box{width:400px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:40px;box-shadow:0 4px 24px rgba(0,0,0,.08);}
@keyframes spin{to{transform:rotate(360deg)}}
`;

const PLAN_CONFIG = {
  starter:      { label:'Starter',      color:'gray',   price:'AED 199/mo', users:3   },
  business:     { label:'Business',     color:'blue',   price:'AED 499/mo', users:10  },
  professional: { label:'Professional', color:'purple', price:'AED 999/mo', users:25  },
  enterprise:   { label:'Enterprise',   color:'teal',   price:'AED 1999/mo',users:9999},
};

const ALL_MODULES = [
  {id:'dashboard',       label:'Dashboard',           group:'core'},
  {id:'ai-chat',         label:'AI Assistant',        group:'ai'},
  {id:'workflows',       label:'Automation',          group:'ai'},
  {id:'crm',             label:'CRM / Leads',         group:'crm'},
  {id:'crm-kanban',      label:'Pipeline Kanban',     group:'crm'},
  {id:'customers',       label:'Customers',           group:'crm'},
  {id:'quotations',      label:'Quotations',          group:'crm'},
  {id:'contracts',       label:'Contracts',           group:'crm'},
  {id:'crm-advanced',    label:'Campaigns & Support', group:'crm'},
  {id:'crm-lifecycle',   label:'CLV & Loyalty',       group:'crm'},
  {id:'invoices',        label:'Invoices',            group:'finance'},
  {id:'recurring-inv',   label:'Recurring Invoices',  group:'finance'},
  {id:'accounts',        label:'Accounts',            group:'finance'},
  {id:'expenses',        label:'Expenses',            group:'finance'},
  {id:'pdc',             label:'PDC Cheques',         group:'finance'},
  {id:'petty-cash',      label:'Petty Cash',          group:'finance'},
  {id:'vat',             label:'VAT Returns',         group:'finance'},
  {id:'finance-adv',     label:'Finance Advanced',    group:'finance'},
  {id:'invoice-ocr',     label:'Invoice OCR',         group:'finance'},
  {id:'suppliers',       label:'Suppliers',           group:'purchasing'},
  {id:'auto-po',         label:'Auto Purchase Order', group:'purchasing'},
  {id:'recurring',       label:'Recurring Expenses',  group:'purchasing'},
  {id:'products',        label:'Products',            group:'inventory'},
  {id:'inventory',       label:'Inventory Mgmt',      group:'inventory'},
  {id:'inv-advanced',    label:'Advanced Inventory',  group:'inventory'},
  {id:'cycle-count',     label:'Cycle Count',         group:'inventory'},
  {id:'warehouse',       label:'Warehouse',           group:'inventory'},
  {id:'employees',       label:'Employees',           group:'hr'},
  {id:'hr',              label:'HR Management',       group:'hr'},
  {id:'salary',          label:'Salary / WPS',        group:'hr'},
  {id:'wps-export',      label:'WPS SIF Export',      group:'hr'},
  {id:'performance',     label:'Performance',         group:'hr'},
  {id:'feedback-360',    label:'360 Feedback',        group:'hr'},
  {id:'hr-lifecycle',    label:'Recruitment & OKRs',  group:'hr'},
  {id:'org-chart',       label:'Org Chart',           group:'hr'},
  {id:'reports',         label:'Reports',             group:'reports'},
  {id:'profit-customer', label:'Profit by Customer',  group:'reports'},
  {id:'report-builder',  label:'Report Builder',      group:'reports'},
  {id:'export',          label:'Data Export',         group:'reports'},
  {id:'import',          label:'Data Import',         group:'reports'},
  {id:'audit',           label:'Audit Log',           group:'reports'},
  {id:'users',           label:'User Management',     group:'system'},
  {id:'settings',        label:'Settings',            group:'system'},
];

const GROUP_LABELS = {
  core:'Core', crm:'CRM & Sales', finance:'Finance', purchasing:'Purchasing',
  inventory:'Inventory', hr:'HR', reports:'Reports', system:'System', ai:'AI'
};

const PLAN_MODULES = {
  starter:      ALL_MODULES.filter(m=>['core','crm','finance'].includes(m.group)).map(m=>m.id).slice(0,12),
  business:     ALL_MODULES.filter(m=>m.group!=='ai').map(m=>m.id),
  professional: ALL_MODULES.map(m=>m.id),
  enterprise:   ['*'],
};

const ROLE_PRESETS = {
  admin:      ALL_MODULES.map(m=>m.id),
  manager:    ALL_MODULES.filter(m=>m.group!=='system').map(m=>m.id),
  accountant: ALL_MODULES.filter(m=>['core','finance','reports'].includes(m.group)).map(m=>m.id),
  hr_officer: ALL_MODULES.filter(m=>['core','hr','reports'].includes(m.group)).map(m=>m.id),
  sales:      ALL_MODULES.filter(m=>['core','crm','finance'].includes(m.group)).map(m=>m.id),
  staff:      ['dashboard','invoices','expenses','customers'],
};

function apiCall(method, path, body) {
  const token = localStorage.getItem('admin_token');
  return fetch(`${API}/api/companies${path}`, {
    method,
    headers: { 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async r => {
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Request failed');
    return d;
  });
}

function Spinner() {
  return <span style={{display:'inline-block',width:12,height:12,border:'2px solid rgba(0,0,0,.15)',borderTopColor:'#14B8A6',borderRadius:'50%',animation:'spin .6s linear infinite'}}/>;
}

export default function App() {
  const [admin, setAdmin] = useState(() => {
    try {
      const t = localStorage.getItem('admin_token');
      const a = localStorage.getItem('admin_info');
      if (t && a) return JSON.parse(a);
    } catch {}
    return null;
  });
  const [page, setPage] = useState('dashboard');

  useEffect(() => {
    const s = document.createElement('style');
    s.textContent = css;
    s.setAttribute('data-admin-erp','1');
    if (!document.head.querySelector('[data-admin-erp]')) document.head.appendChild(s);
  }, []);

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_info');
    setAdmin(null);
  }

  if (!admin) return <Login onLogin={a => setAdmin(a)} />;

  const NAV = [
    { section:'Overview' },
    { id:'dashboard',     label:'Dashboard',     icon:'📊' },
    { section:'Companies' },
    { id:'companies',     label:'All Companies', icon:'🏢' },
    { id:'new-company',   label:'Add Company',   icon:'➕' },
    { id:'subscriptions', label:'Plans',         icon:'💳' },
    { section:'System' },
    { id:'settings',      label:'Settings',      icon:'SYS' },
  ];

  const pageTitle = {
    dashboard:'Dashboard', companies:'All Companies', 'new-company':'Add Company',
    subscriptions:'Subscription Plans', settings:'Settings',
  }[page] || (page.startsWith('company:') ? 'Company Detail' : page);

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-text">DdotsMedia</div>
          <div className="logo-sub">Super Admin Portal</div>
        </div>
        <div className="nav">
          {NAV.map((item,i) => item.section
            ? <div key={i} className="nav-section">{item.section}</div>
            : <div key={item.id} className={`nav-item${page===item.id?' active':''}`} onClick={()=>setPage(item.id)}>
                <span style={{fontSize:14}}>{item.icon}</span>{item.label}
              </div>
          )}
          <div style={{margin:'12px 0',borderTop:'1px solid rgba(255,255,255,.08)'}}/>
          <div className="nav-item" onClick={()=>window.open(ERP_URL,'_blank')}>
            <span>🔗</span>Open ERP
          </div>
        </div>
        <div className="sidebar-footer">
          <div style={{fontWeight:600,color:'#fff',fontSize:13}}>{admin.name}</div>
          <div style={{fontSize:11,color:'rgba(255,255,255,.4)',margin:'2px 0 10px'}}>Super Admin</div>
          <button onClick={logout} style={{width:'100%',background:'rgba(255,255,255,.08)',border:'1px solid rgba(255,255,255,.15)',color:'#fff',padding:'6px',borderRadius:6,cursor:'pointer',fontSize:12,fontWeight:600}}>Sign Out</button>
        </div>
      </div>
      <div className="main">
        <div className="topbar">
          <h1>{pageTitle}</h1>
          <div style={{fontSize:12,color:'#64748b'}}>{new Date().toLocaleDateString('en-AE',{weekday:'short',day:'numeric',month:'short'})}</div>
        </div>
        <div className="content">
          {page==='dashboard'    && <AdminDashboard onNavigate={setPage}/>}
          {page==='companies'    && <CompaniesList onNavigate={setPage}/>}
          {page==='new-company'  && <CompanyForm onSaved={()=>setPage('companies')}/>}
          {page==='subscriptions'&& <SubscriptionPlans/>}
          {page==='settings'     && <SuperSettings/>}
          {page.startsWith('company:') && <CompanyDetail slug={page.replace('company:','')} onBack={()=>setPage('companies')}/>}
        </div>
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [email,setEmail]=useState('');
  const [pass,setPass]=useState('');
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const res = await fetch(`${API}/api/companies/superadmin/login`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ email, password: pass })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error||'Login failed');
      localStorage.setItem('admin_token', d.token);
      localStorage.setItem('admin_info', JSON.stringify(d.admin));
      onLogin(d.admin);
    } catch(e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div style={{textAlign:'center',marginBottom:28}}>
          <div style={{fontSize:36,marginBottom:8}}>🏢</div>
          <div style={{fontSize:20,fontWeight:700}}>Super Admin Portal</div>
          <div style={{fontSize:12,color:'#94a3b8',marginTop:4}}>DdotsMedia ERP — Company Management</div>
        </div>
        {err&&<div className="alert alert-red">{err}</div>}
        <form onSubmit={submit}>
          <div className="form-group" style={{marginBottom:12}}><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
          <div className="form-group" style={{marginBottom:20}}><label>Password</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} required/></div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:10}} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
        </form>
        <div style={{marginTop:16,padding:12,background:'#f8fafc',borderRadius:8,fontSize:12,color:'#64748b'}}>
          Default: superadmin@ddotsmedia.com / SuperAdmin@123
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ onNavigate }) {
  const [stats,setStats]=useState(null);
  const [companies,setCompanies]=useState([]);
  useEffect(()=>{
    apiCall('GET','/stats/overview').then(setStats).catch(()=>{});
    apiCall('GET','').then(setCompanies).catch(()=>{});
  },[]);
  const aed = n => `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  const expiring = companies.filter(c=>{
    if(!c.expiryDate)return false;
    return (new Date(c.expiryDate)-new Date())/86400000<=30;
  });
  return(
    <div>
      <div className="stat-grid">
        {[
          {l:'Total Companies',v:stats?.total||0,    c:'#2563eb'},
          {l:'Active',         v:stats?.active||0,   c:'#16a34a'},
          {l:'Suspended',      v:stats?.suspended||0,c:'#dc2626'},
          {l:'Expiring Soon',  v:expiring.length,    c:'#d97706'},
        ].map((s,i)=><div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c}}>{s.v}</div></div>)}
      </div>
      {expiring.length>0&&<div className="alert alert-yellow">⚠ {expiring.map(c=>c.name).join(', ')} — subscriptions expiring within 30 days</div>}
      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:16}}>
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}>
            <h3 style={{margin:0}}>Companies</h3>
            <button className="btn btn-ghost btn-sm" onClick={()=>onNavigate('companies')}>View All</button>
          </div>
          {companies.slice(0,6).map(c=>(
            <div key={c.id} className="stat-mini" style={{cursor:'pointer'}} onClick={()=>onNavigate(`company:${c.slug}`)}>
              <div>
                <div style={{fontWeight:600,fontSize:13,color:'#14B8A6'}}>{c.name}</div>
                <div style={{fontSize:11,color:'#94a3b8'}}>{c.userCount||0} users • {c.city||'—'}</div>
              </div>
              <div style={{display:'flex',gap:6,alignItems:'center'}}>
                <span className={`badge badge-${PLAN_CONFIG[c.plan]?.color||'gray'}`}>{c.plan}</span>
                <span className={`badge badge-${c.active?'green':'red'}`}>{c.active?'Active':'Suspended'}</span>
              </div>
            </div>
          ))}
          {companies.length===0&&<div className="empty">No companies yet</div>}
        </div>
        <div className="card">
          <h3>By Plan</h3>
          {Object.entries(stats?.byPlan||{}).map(([plan,count])=>(
            <div key={plan} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:4}}>
                <span className={`badge badge-${PLAN_CONFIG[plan]?.color||'gray'}`}>{plan}</span>
                <span style={{fontWeight:600}}>{count}</span>
              </div>
              <div style={{height:6,background:'#f1f5f9',borderRadius:3}}>
                <div style={{width:`${(count/(stats?.total||1))*100}%`,height:'100%',background:'#14B8A6',borderRadius:3}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompaniesList({ onNavigate }) {
  const [companies,setCompanies]=useState([]);
  const [loading,setLoading]=useState(true);
  const [search,setSearch]=useState('');

  const load=()=>{ setLoading(true); apiCall('GET','').then(d=>{setCompanies(d);setLoading(false);}).catch(()=>setLoading(false)); };
  useEffect(()=>load(),[]);

  async function suspend(id,active){
    if(!window.confirm(active?'Suspend this company?':'Activate this company?'))return;
    try{await apiCall('PATCH',`/${id}/status`,{active:active?0:1});load();}catch(e){alert(e.message);}
  }
  async function softDelete(id,name){
    if(!window.confirm(`Deactivate "${name}"?`))return;
    try{await apiCall('DELETE',`/${id}`);load();}catch(e){alert(e.message);}
  }
  async function hardDelete(id,name){
    const confirm=window.prompt(`Type "${name}" to permanently delete ALL data:`);
    if(confirm!==name){alert('Name did not match.');return;}
    try{await apiCall('DELETE',`/${id}/permanent`);load();}catch(e){alert(e.message);}
  }
  async function loginAs(slug){
    try{
      const d=await apiCall('POST',`/${slug}/login-as`);
      window.open(`${ERP_URL}?impersonate=${d.token}&company=${d.company.slug}`,'_blank');
    }catch(e){alert(e.message);}
  }

  const filtered=companies.filter(c=>!search||c.name.toLowerCase().includes(search.toLowerCase())||c.slug.includes(search.toLowerCase()));
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;

  return(
    <div>
      <div className="toolbar">
        <input className="search-input" placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <button className="btn btn-primary" onClick={()=>onNavigate('new-company')}>+ Add Company</button>
        <span style={{marginLeft:'auto',fontSize:12,color:'#64748b'}}>{filtered.length} companies</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Plan</th><th>Users</th><th>Revenue</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {loading&&<tr><td colSpan={7} className="empty"><Spinner/> Loading...</td></tr>}
          {!loading&&filtered.map(c=>{
            const days=c.expiryDate?Math.ceil((new Date(c.expiryDate)-new Date())/86400000):null;
            return<tr key={c.id}>
              <td>
                <div style={{fontWeight:600,cursor:'pointer',color:'#14B8A6'}} onClick={()=>onNavigate(`company:${c.slug}`)}>{c.name}</div>
                <div style={{fontSize:11,color:'#94a3b8'}}>{c.slug}</div>
              </td>
              <td><span className={`badge badge-${PLAN_CONFIG[c.plan]?.color||'gray'}`}>{c.plan}</span></td>
              <td style={{color:'#2563eb',fontWeight:500}}>{c.userCount||0}</td>
              <td style={{color:'#16a34a'}}>{aed(c.totalRevenue)}</td>
              <td style={{fontSize:12,color:days!==null&&days<=30?'#dc2626':'#64748b'}}>
                {c.expiryDate?new Date(c.expiryDate).toLocaleDateString('en-AE'):'No expiry'}
                {days!==null&&<span style={{marginLeft:4}}>({days}d)</span>}
              </td>
              <td><span className={`badge badge-${c.active?'green':'red'}`}>{c.active?'Active':'Suspended'}</span></td>
              <td>
                <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                  <button className="btn btn-sm btn-blue" onClick={()=>loginAs(c.slug)}>Login As</button>
                  <button className="btn btn-sm btn-ghost" onClick={()=>onNavigate(`company:${c.slug}`)}>Edit</button>
                  <button className="btn btn-sm btn-ghost" style={{color:c.active?'#d97706':'#16a34a',borderColor:c.active?'#d97706':'#16a34a'}} onClick={()=>suspend(c.id,c.active)}>{c.active?'Suspend':'Activate'}</button>
                  <button className="btn btn-sm btn-danger" onClick={()=>softDelete(c.id,c.name)}>Delete</button>
                  <button className="btn btn-sm" style={{background:'#fff',border:'1px solid #dc2626',color:'#dc2626',fontSize:11}} onClick={()=>hardDelete(c.id,c.name)}>Permanent Delete</button>
                </div>
              </td>
            </tr>;
          })}
          {!loading&&filtered.length===0&&<tr><td colSpan={7} className="empty">No companies found</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  );
}

function ModulePicker({ modules, onChange }) {
  const groups = [...new Set(ALL_MODULES.map(m=>m.group))];
  function toggle(id){
    onChange(modules.includes(id)?modules.filter(m=>m!==id):[...modules,id]);
  }
  return(
    <div>
      {groups.map(group=>(
        <div key={group} style={{marginBottom:14}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
            <span style={{fontSize:11,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:.5}}>{GROUP_LABELS[group]}</span>
            <button type="button" className="btn btn-sm btn-ghost" style={{fontSize:10,padding:'2px 6px'}} onClick={()=>{const gMods=ALL_MODULES.filter(m=>m.group===group).map(m=>m.id);const allOn=gMods.every(m=>modules.includes(m));onChange(allOn?modules.filter(m=>!gMods.includes(m)):[...new Set([...modules,...gMods])]);}}> {ALL_MODULES.filter(m=>m.group===group).every(m=>modules.includes(m))?'Deselect':'Select'} all</button>
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
            {ALL_MODULES.filter(m=>m.group===group).map(m=>(
              <label key={m.id} style={{display:'flex',alignItems:'center',gap:5,padding:'4px 10px',borderRadius:20,border:`1px solid ${modules.includes(m.id)?'#14B8A6':'#e2e8f0'}`,background:modules.includes(m.id)?'#f0fdf4':'#fff',cursor:'pointer',fontSize:12,transition:'.15s'}}>
                <input type="checkbox" checked={modules.includes(m.id)} onChange={()=>toggle(m.id)} style={{width:11,height:11}}/>
                {m.label}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CompanyForm({ slug, onSaved }) {
  const isEdit=!!slug;
  const [form,setForm]=useState({plan:'business',modules:PLAN_MODULES.business,adminPassword:''});
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState('');

  useEffect(()=>{
    if(isEdit) apiCall('GET',`/${slug}`).then(d=>setForm({...d,modules:d.modules||PLAN_MODULES[d.plan||'business']})).catch(()=>{});
  },[slug]);

  async function save(){
    setErr('');setLoading(true);
    try{
      if(isEdit){await apiCall('PUT',`/${form.id}`,form);}
      else{
        if(!form.name||!form.slug||!form.adminEmail||!form.adminPassword)throw new Error('Name, slug, admin email and password required');
        await apiCall('POST','',form);
      }
      onSaved();
    }catch(e){setErr(e.message);}
    setLoading(false);
  }

  return(
    <div>
      {err&&<div className="alert alert-red">{err}</div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <h3>Company Details</h3>
          <div className="form-grid">
            <div className="form-group"><label>Company Name *</label><input value={form.name||''} onChange={e=>{
              const name=e.target.value;
              const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
              setForm({...form,name:name,slug:slug});
            }}/></div>
            <div className="form-group"><label>Slug/ID * (no spaces)</label><input value={form.slug||''} onChange={e=>setForm({...form,slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'-')})} disabled={isEdit}/></div>
            <div className="form-group"><label>Email</label><input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})}/></div>
            <div className="form-group"><label>Phone</label><input value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
            <div className="form-group"><label>City</label><input value={form.city||''} onChange={e=>setForm({...form,city:e.target.value})}/></div>
            <div className="form-group"><label>Subscription Expiry</label><input type="date" value={form.expiryDate||''} onChange={e=>setForm({...form,expiryDate:e.target.value})}/></div>
          </div>
        </div>
        <div className="card">
          <h3>Plan & Admin</h3>
          <div className="form-group" style={{marginBottom:14}}>
            <label>Subscription Plan</label>
            <select value={form.plan||'business'} onChange={e=>setForm({...form,plan:e.target.value,modules:PLAN_MODULES[e.target.value]||[]})}>
              {Object.entries(PLAN_CONFIG).map(([k,v])=><option key={k} value={k}>{v.label} — {v.price}</option>)}
            </select>
          </div>
          <div style={{padding:12,background:'#f8fafc',borderRadius:8,fontSize:12,marginBottom:14}}>
            {PLAN_CONFIG[form.plan]?.label} Plan: {PLAN_MODULES[form.plan]?.length||0} modules, up to {PLAN_CONFIG[form.plan]?.users} users
          </div>
          {!isEdit&&<>
            <div className="form-grid">
              <div className="form-group"><label>Admin Name</label><input value={form.adminName||''} onChange={e=>setForm({...form,adminName:e.target.value})}/></div>
              <div className="form-group"><label>Admin Email *</label><input type="email" value={form.adminEmail||''} onChange={e=>setForm({...form,adminEmail:e.target.value})}/></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Admin Password *</label><input value={form.adminPassword||''} onChange={e=>setForm({...form,adminPassword:e.target.value})}/></div>
            </div>
          </>}
        </div>
      </div>
      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
          <h3 style={{margin:0}}>Module Access</h3>
          <div style={{display:'flex',gap:6}}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setForm({...form,modules:ALL_MODULES.map(m=>m.id)})}>All</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setForm({...form,modules:[]})}>None</button>
          </div>
        </div>
        <ModulePicker modules={form.modules||[]} onChange={mods=>setForm({...form,modules:mods})}/>
      </div>
      <div style={{display:'flex',gap:8}}>
        <button className="btn btn-primary" onClick={save} disabled={loading}>{loading?<><Spinner/> Saving...</>:isEdit?'Save Changes':'Create Company'}</button>
        <button className="btn btn-ghost" onClick={onSaved}>Cancel</button>
      </div>
    </div>
  );
}

function CompanyDetail({ slug, onBack }) {
  const [company,setCompany]=useState(null);
  const [tab,setTab]=useState('overview');
  const load=()=>apiCall('GET',`/${slug}`).then(setCompany).catch(()=>{});
  useEffect(()=>load(),[slug]);
  if(!company)return<div className="empty"><Spinner/></div>;
  return(
    <div>
      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:20}}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button>
        <div>
          <div style={{fontWeight:700,fontSize:18}}>{company.name}</div>
          <div style={{fontSize:12,color:'#94a3b8'}}>{company.slug} • {company.city||'—'}</div>
        </div>
        <div style={{marginLeft:'auto',display:'flex',gap:6}}>
          <span className={`badge badge-${PLAN_CONFIG[company.plan]?.color||'gray'}`}>{company.plan}</span>
          <span className={`badge badge-${company.active?'green':'red'}`}>{company.active?'Active':'Suspended'}</span>
        </div>
      </div>
      <div className="tabs">
        {[['overview','Overview'],['staff','Staff Users'],['edit','Edit']].map(([t,l])=>(
          <div key={t} className={`tab${tab===t?' active':''}`} onClick={()=>setTab(t)}>{l}</div>
        ))}
      </div>
      {tab==='overview'&&<CompanyOverview company={company}/>}
      {tab==='staff'&&<CompanyUsers slug={slug} plan={company.plan} onRefresh={load}/>}
      {tab==='edit'&&<CompanyForm slug={slug} onSaved={()=>{load();setTab('overview');}}/>}
    </div>
  );
}

function CompanyOverview({ company }) {
  const aed=n=>`AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:0})}`;
  async function loginAs(){
    try{const d=await apiCall('POST',`/${company.slug}/login-as`);window.open(`${ERP_URL}?impersonate=${d.token}&company=${d.company.slug}`,'_blank');}
    catch(e){alert(e.message);}
  }
  return(<div>
    <div className="stat-grid">
      <div className="stat"><div className="label">Users</div><div className="value" style={{color:'#2563eb'}}>{company.userCount||0}</div></div>
      <div className="stat"><div className="label">Invoices</div><div className="value" style={{color:'#0f766e'}}>{company.invoiceCount||0}</div></div>
      <div className="stat"><div className="label">Revenue</div><div className="value" style={{color:'#16a34a',fontSize:15}}>{aed(company.totalRevenue)}</div></div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <div className="card"><h3>Company Info</h3>
        {[['Name',company.name],['Slug',company.slug],['Email',company.email],['Phone',company.phone],['City',company.city],['TRN',company.trn],['Plan',company.plan],['Expiry',company.expiryDate?new Date(company.expiryDate).toLocaleDateString('en-AE'):'No expiry'],['Status',company.active?'Active':'Suspended'],['Created',new Date(company.createdAt).toLocaleDateString('en-AE')]].map(([l,v])=>(
          <div key={l} className="stat-mini"><span style={{color:'#64748b',fontSize:12}}>{l}</span><span style={{fontWeight:500,fontSize:13}}>{v||'—'}</span></div>
        ))}
      </div>
      <div className="card"><h3>Quick Actions</h3>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          <button className="btn btn-blue" onClick={loginAs}>🔑 Login as Company Admin</button>
          <div style={{fontSize:12,color:'#64748b',padding:'8px 0',borderBottom:'1px solid #f1f5f9'}}>Opens the ERP in a new tab logged in as the company admin</div>
        </div>
      </div>
    </div>
  </div>);
}

function CompanyUsers({ slug, plan }) {
  const [users,setUsers]=useState([]);
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({role:'staff',modules:ROLE_PRESETS.staff});
  const [err,setErr]=useState('');
  const load=()=>apiCall('GET',`/${slug}/users`).then(setUsers).catch(()=>{});
  useEffect(()=>load(),[slug]);

  async function createUser(){
    setErr('');
    try{await apiCall('POST',`/${slug}/users`,form);setModal(false);setForm({role:'staff',modules:ROLE_PRESETS.staff});load();}
    catch(e){setErr(e.message);}
  }
  async function resetPass(userId){
    const pass=window.prompt('New password (min 6 chars):');
    if(!pass||pass.length<6)return;
    try{await apiCall('POST',`/${slug}/reset-password`,{userId,newPassword:pass});alert('Password updated!');}
    catch(e){alert(e.message);}
  }

  return(<div>
    <div className="toolbar">
      <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Add Staff User</button>
      <span style={{color:'#64748b',fontSize:12}}>{users.length} users</span>
    </div>
    <div className="card" style={{padding:0}}><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Modules</th><th>Actions</th></tr></thead>
      <tbody>{users.map(u=>(
        <tr key={u.id}>
          <td style={{fontWeight:500}}>{u.name}</td>
          <td style={{fontSize:12}}>{u.email}</td>
          <td><span className={`badge badge-${u.role==='admin'?'purple':u.role==='manager'?'blue':'gray'}`}>{u.role}</span></td>
          <td><span className={`badge badge-${u.active?'green':'red'}`}>{u.active?'Active':'Inactive'}</span></td>
          <td style={{fontSize:12,color:'#64748b'}}>{Array.isArray(u.modules)&&u.modules.includes('*')?'All':Array.isArray(u.modules)?u.modules.length:0} modules</td>
          <td><button className="btn btn-sm btn-ghost" onClick={()=>resetPass(u.id)}>Reset Password</button></td>
        </tr>
      ))}
      {users.length===0&&<tr><td colSpan={6} className="empty">No staff users yet</td></tr>}
      </tbody>
    </table></div></div>

    {modal&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div className="modal">
        <h2>Add Staff User</h2>
        {err&&<div className="alert alert-red">{err}</div>}
        <div className="form-grid" style={{marginBottom:16}}>
          <div className="form-group"><label>Full Name</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></div>
          <div className="form-group"><label>Email</label><input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})}/></div>
          <div className="form-group"><label>Password</label><input value={form.password||''} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 chars"/></div>
          <div className="form-group"><label>Role Preset</label>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value,modules:ROLE_PRESETS[e.target.value]||[]})}>
              {Object.keys(ROLE_PRESETS).map(r=><option key={r} value={r}>{r.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
            </select>
          </div>
        </div>
        <div style={{marginBottom:12,fontSize:13,fontWeight:600}}>Module Access</div>
        <ModulePicker modules={form.modules||[]} onChange={mods=>setForm({...form,modules:mods})}/>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn btn-primary" onClick={createUser}>Create User</button>
          <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
        </div>
      </div>
    </div>}
  </div>);
}

function SubscriptionPlans() {
  return(<div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:16}}>
      {Object.entries(PLAN_CONFIG).map(([key,plan])=>(
        <div key={key} className="card" style={{border:`2px solid ${key==='professional'?'#14B8A6':'#e2e8f0'}`}}>
          {key==='professional'&&<div style={{background:'#14B8A6',color:'#fff',fontSize:11,fontWeight:700,textAlign:'center',padding:'4px 0',margin:'-20px -20px 16px',borderRadius:'8px 8px 0 0'}}>MOST POPULAR</div>}
          <div style={{fontWeight:800,fontSize:18,marginBottom:4}}>{plan.label}</div>
          <div style={{fontSize:24,fontWeight:800,color:'#14B8A6',marginBottom:4}}>{plan.price}</div>
          <div style={{fontSize:13,color:'#64748b',marginBottom:12}}>Up to {plan.users===9999?'Unlimited':plan.users} users</div>
          <div style={{borderTop:'1px solid #f1f5f9',paddingTop:12}}>
            {(PLAN_MODULES[key]||[]).slice(0,8).map(m=>(
              <div key={m} style={{fontSize:12,padding:'2px 0',display:'flex',gap:6,color:'#475569'}}>
                <span style={{color:'#16a34a'}}>✓</span>{ALL_MODULES.find(x=>x.id===m)?.label||m}
              </div>
            ))}
            {(PLAN_MODULES[key]||[]).length>8&&<div style={{fontSize:12,color:'#94a3b8',marginTop:4}}>+{(PLAN_MODULES[key]||[]).length-8} more</div>}
          </div>
        </div>
      ))}
    </div>
  </div>);
}

function SuperSettings() {
  const [form,setForm]=useState({currentPassword:'',newPassword:''});
  const [msg,setMsg]=useState('');
  const [err,setErr]=useState('');
  async function save(){
    setMsg('');setErr('');
    if(form.newPassword.length<6){setErr('Min 6 chars');return;}
    try{
      const token=localStorage.getItem('admin_token');
      const res=await fetch(`${API}/api/companies/superadmin/change-password`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(form)});
      const d=await res.json();
      if(!res.ok)throw new Error(d.error);
      setMsg('Password updated!');setForm({currentPassword:'',newPassword:''});
    }catch(e){setErr(e.message);}
  }
  return(<div className="card" style={{maxWidth:420}}>
    <h3>Change Super Admin Password</h3>
    {msg&&<div className="alert alert-green">{msg}</div>}
    {err&&<div className="alert alert-red">{err}</div>}
    <div className="form-grid">
      <div className="form-group" style={{gridColumn:'1/-1'}}><label>Current Password</label><input type="password" value={form.currentPassword} onChange={e=>setForm({...form,currentPassword:e.target.value})}/></div>
      <div className="form-group" style={{gridColumn:'1/-1'}}><label>New Password</label><input type="password" value={form.newPassword} onChange={e=>setForm({...form,newPassword:e.target.value})}/></div>
    </div>
    <button className="btn btn-primary" style={{marginTop:16}} onClick={save}>Update Password</button>
  </div>);
}
