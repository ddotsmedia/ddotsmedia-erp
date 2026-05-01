import React, { useState, useEffect } from 'react';

const API = window.location.port === '3000' ? 'http://localhost:5051' : '';

async function api(method, path, body) {
  const token = localStorage.getItem('admin_token');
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
body{font-family:'Segoe UI',sans-serif;background:#f0f2f5;color:#1e293b;font-size:14px;}
.app{display:flex;height:100vh;overflow:hidden;}
.sidebar{width:220px;background:#0a0e14;border-right:1px solid #1e293b;display:flex;flex-direction:column;}
.logo-area{padding:20px 16px;border-bottom:1px solid #1e293b;}
.logo-dots{display:flex;gap:5px;margin-bottom:10px;}
.dot{width:10px;height:10px;border-radius:50%;}
.logo-title{font-size:13px;font-weight:700;color:#fff;letter-spacing:.5px;}
.logo-sub{font-size:10px;color:#475569;margin-top:2px;}
.nav{flex:1;padding:8px 0;overflow-y:auto;}
.nav-section{padding:14px 16px 4px;font-size:10px;color:#475569;text-transform:uppercase;letter-spacing:1px;}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 16px;cursor:pointer;color:#64748b;font-size:13px;border-left:3px solid transparent;transition:.15s;}
.nav-item:hover{background:#1e293b;color:#cbd5e1;}
.nav-item.active{background:rgba(20,184,166,.1);color:#14B8A6;border-left-color:#14B8A6;}
.sidebar-footer{padding:12px 16px;border-top:1px solid #1e293b;}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;background:#f0f2f5;}
.topbar{padding:12px 24px;background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.topbar h1{font-size:15px;font-weight:600;color:#1e293b;flex:1;}
.content{flex:1;overflow-y:auto;padding:24px;background:#f0f2f5;}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.card h3{font-size:14px;font-weight:600;color:#fff;margin-bottom:16px;}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;margin-bottom:20px;}
.stat{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,.04);}
.stat .label{font-size:11px;color:#94a3b8;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px;font-weight:600;}
.stat .value{font-size:20px;font-weight:700;color:#1e293b;}
table{width:100%;border-collapse:collapse;}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #f1f5f9;}
th{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;background:#f8fafc;}
tr:hover td{background:#f8fafc;}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:6px;border:none;cursor:pointer;font-size:13px;font-weight:500;transition:.15s;white-space:nowrap;}
.btn:disabled{opacity:.5;cursor:not-allowed;}
.btn-primary{background:#14B8A6;color:#fff;} .btn-primary:hover:not(:disabled){background:#0d9488;}
.btn-ghost{background:transparent;color:#94a3b8;border:1px solid #334155;} .btn-ghost:hover{color:#fff;}
.btn-danger{background:#ef4444;color:#fff;} .btn-sm{padding:4px 10px;font-size:12px;}
.badge{display:inline-block;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:600;}
.badge-green{background:rgba(34,197,94,.15);color:#22c55e;} .badge-yellow{background:rgba(245,158,11,.15);color:#f59e0b;}
.badge-red{background:rgba(239,68,68,.15);color:#ef4444;} .badge-blue{background:rgba(59,130,246,.15);color:#60a5fa;}
.badge-purple{background:rgba(139,92,246,.15);color:#a78bfa;} .badge-gray{background:rgba(148,163,184,.15);color:#94a3b8;}
.badge-teal{background:rgba(20,184,166,.15);color:#14B8A6;}
.alert{padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;}
.alert-yellow{background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.3);color:#fde68a;}
.alert-purple{background:rgba(139,92,246,.1);border:1px solid rgba(139,92,246,.3);color:#c4b5fd;}
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;}
.modal{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.15);width:100%;max-width:640px;max-height:90vh;overflow-y:auto;}
.modal h2{font-size:16px;font-weight:700;margin-bottom:20px;color:#1e293b;}
.toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
.form-group{display:flex;flex-direction:column;gap:4px;}
.form-group label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;}
.form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;}
input,select,textarea{background:#fff;border:1px solid #e2e8f0;color:#1e293b;padding:8px 10px;border-radius:6px;font-size:13px;width:100%;font-family:inherit;}
input:focus,select:focus{outline:none;border-color:#14B8A6;}
.stat-mini{display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid #1e293b;}
.stat-mini:last-child{border-bottom:none;}
.table-wrap{overflow-x:auto;}
.login-page{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f0f2f5;}
.login-box{width:380px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:40px;box-shadow:0 4px 24px rgba(0,0,0,.08);}
code{background:#0d1117;padding:2px 6px;border-radius:4px;font-size:12px;color:#14B8A6;}
`;

function aed(n) { return `AED ${(n||0).toLocaleString('en-AE',{minimumFractionDigits:2,maximumFractionDigits:2})}`; }
function StatusBadge({status}) {
  const m={active:'green',inactive:'red',standard:'blue',pro:'purple',enterprise:'teal',trial:'gray',revoked:'red',pending:'yellow',cleared:'green'};
  return <span className={`badge badge-${m[status]||'gray'}`}>{status}</span>;
}

const PLANS = {
  trial:      { label:'Trial',      color:'badge-gray',   price:'Free',       desc:'2 users · 50 customers' },
  standard:   { label:'Standard',   color:'badge-blue',   price:'AED 299/mo', desc:'5 users · 500 customers' },
  pro:        { label:'Pro',        color:'badge-purple', price:'AED 699/mo', desc:'20 users · AI enabled' },
  enterprise: { label:'Enterprise', color:'badge-teal',   price:'Custom',     desc:'Unlimited everything' },
};

// ── Login ──────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState('superadmin@ddotsmedia.com');
  const [pass, setPass]   = useState('');
  const [err, setErr]     = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const res = await fetch(`${API}/api/companies/superadmin/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Login failed');
      localStorage.setItem('admin_token', d.token);
      onLogin(d.admin);
    } catch(e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div style={{textAlign:'center',marginBottom:28}}>
          <div className="logo-dots" style={{justifyContent:'center',marginBottom:12}}>
            {['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c,width:14,height:14}}/>)}
          </div>
          <div style={{fontSize:20,fontWeight:700,color:'#1e293b'}}>Super Admin Portal</div>
          <div style={{fontSize:12,color:'#94a3b8',marginTop:4}}>DdotsMedia ERP — Company Management</div>
        </div>
        {err && <div className="alert alert-yellow">{err}</div>}
        <form onSubmit={submit}>
          <div className="form-group" style={{marginBottom:12}}><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required/></div>
          <div className="form-group" style={{marginBottom:20}}><label>Password</label><input value={pass} onChange={e=>setPass(e.target.value)} type="password" required/></div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
        </form>
        <div style={{marginTop:20,padding:12,background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,fontSize:12,color:'#64748b'}}>
          Default: <code>superadmin@ddotsmedia.com</code> / <code>SuperAdmin@123</code>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
function Dashboard({ companies, licenses }) {
  const active   = companies.filter(c => c.active === 1 || c.active === true).length;
  const expiring = licenses.filter(l => {
    if (!l.expiresAt || l.status !== 'active') return false;
    return Math.ceil((new Date(l.expiresAt) - new Date()) / 86400000) <= 30;
  }).length;
  const byPlan = Object.entries(
    licenses.filter(l=>l.status==='active').reduce((acc,l)=>({...acc,[l.plan]:(acc[l.plan]||0)+1}),{})
  );

  return (
    <div>
      <div className="stat-grid">
        {[
          {l:'Total Companies',  v:companies.length, c:'#14B8A6'},
          {l:'Active',           v:active,            c:'#22c55e'},
          {l:'Active Licenses',  v:licenses.filter(l=>l.status==='active').length, c:'#8b5cf6'},
          {l:'Expiring (30d)',   v:expiring,          c:'#f59e0b'},
        ].map((s,i)=>(
          <div className="stat" key={i}><div className="label">{s.l}</div><div className="value" style={{color:s.c}}>{s.v}</div></div>
        ))}
      </div>
      {expiring > 0 && <div className="alert alert-yellow">⚠ {expiring} license(s) expiring within 30 days — renew soon.</div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h3>Licenses by Plan</h3>
          {byPlan.map(([plan,n])=>(
            <div className="stat-mini" key={plan}>
              <span><span className={`badge ${PLANS[plan]?.color||'badge-gray'}`}>{plan}</span></span>
              <span style={{fontWeight:700}}>{n} {n===1?'company':'companies'}</span>
            </div>
          ))}
          {byPlan.length===0 && <div style={{color:'#64748b',fontSize:13}}>No active licenses yet.</div>}
        </div>
        <div className="card"><h3>Recent Companies</h3>
          {companies.slice(0,6).map(c=>(
            <div className="stat-mini" key={c.id}>
              <span style={{fontSize:13}}>{c.name}</span>
              <span className={`badge ${PLANS[c.plan]?.color||'badge-gray'}`}>{c.plan}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Companies ──────────────────────────────────────────────────────────────────
function Companies({ companies, licenses, reload }) {
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ plan: 'standard' });
  const [loading, setLoading] = useState(false);
  const [usersModal, setUsersModal] = useState(null);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [userForm, setUserForm]         = useState({ role: 'staff' });
  const [editingUser, setEditingUser]   = useState(null);
  const [userLoading, setUserLoading]   = useState(false);

  const companyLicMap = {};
  licenses.forEach(l => { if (!companyLicMap[l.companyId] || l.issuedAt > companyLicMap[l.companyId].issuedAt) companyLicMap[l.companyId] = l; });

  function daysLeft(d) { if (!d) return null; return Math.ceil((new Date(d) - new Date()) / 86400000); }
  function expiryColor(d) { const n = daysLeft(d); return n === null ? '#64748b' : n <= 7 ? '#ef4444' : n <= 30 ? '#f59e0b' : '#22c55e'; }

  async function create() {
    if (!form.name || !form.adminEmail || !form.adminPassword) { alert('Name, Admin Email and Password are required'); return; }
    setLoading(true);
    try {
      const co = await api('POST', '/companies', form);
      const months = parseInt(form.months || 12);
      const expiry = months > 0 ? new Date(Date.now() + months * 30 * 86400000).toISOString().split('T')[0] : null;
      await api('POST', '/licensing/issue', { companyId: co.id, plan: form.plan || 'standard', expiresAt: expiry });
      alert(`Company created!\n\nCompany ID: ${co.slug}\nLogin: ${form.adminEmail}\nPassword: ${form.adminPassword}`);
      setModal(false); setForm({ plan: 'standard' }); reload();
    } catch(e) { alert(e.message); }
    setLoading(false);
  }

  async function toggle(id) {
    try { await api('PATCH', `/companies/${id}/toggle`); reload(); } catch(e) { alert(e.message); }
  }

  async function openUsers(companyId) {
    try {
      const users = await api('GET', `/companies/${companyId}/users`);
      setCompanyUsers(users); setUsersModal(companyId); setUserForm({ role: 'staff' }); setEditingUser(null);
    } catch(e) { alert(e.message); }
  }

  async function saveUser() {
    setUserLoading(true);
    try {
      if (editingUser) {
        await api('PUT', `/companies/${usersModal}/users/${editingUser.id}`, userForm);
      } else {
        if (!userForm.password) { alert('Password required'); setUserLoading(false); return; }
        await api('POST', `/companies/${usersModal}/users`, userForm);
      }
      const users = await api('GET', `/companies/${usersModal}/users`);
      setCompanyUsers(users); setEditingUser(null); setUserForm({ role: 'staff' });
    } catch(e) { alert(e.message); }
    setUserLoading(false);
  }

  async function deactivateUser(userId) {
    if (!window.confirm('Deactivate this user?')) return;
    try {
      await api('DELETE', `/companies/${usersModal}/users/${userId}`);
      const users = await api('GET', `/companies/${usersModal}/users`);
      setCompanyUsers(users);
    } catch(e) { alert(e.message); }
  }

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>{setForm({plan:'standard'});setModal(true);}}>+ New Company</button>
        <span style={{color:'#64748b',fontSize:12}}>{companies.length} companies</span>
      </div>

      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Company ID</th><th>City</th><th>Plan</th><th>License Key</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{companies.map(c => {
          const lic = companyLicMap[c.id];
          const dl  = lic ? daysLeft(lic.expiresAt) : null;
          return (
            <tr key={c.id}>
              <td style={{fontWeight:600}}>{c.name}</td>
              <td style={{fontFamily:'monospace',fontSize:11,color:'#14B8A6'}}>{c.slug}</td>
              <td>{c.city}</td>
              <td><span className={`badge ${PLANS[c.plan]?.color||'badge-gray'}`}>{c.plan}</span></td>
              <td style={{fontFamily:'monospace',fontSize:11,color:'#64748b'}}>{lic ? lic.licenseKey : '—'}</td>
              <td style={{color: lic ? expiryColor(lic.expiresAt) : '#ef4444', fontSize:12, fontWeight:600}}>
                {lic ? (lic.expiresAt ? `${dl}d left` : 'No expiry') : 'No license'}
              </td>
              <td><span className={`badge badge-${(c.active===1||c.active===true)?'green':'red'}`}>{(c.active===1||c.active===true)?'Active':'Inactive'}</span></td>
              <td style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                <button className="btn btn-sm btn-primary"  onClick={()=>openUsers(c.id)}>👥 Users</button>
                <button className="btn btn-sm btn-ghost"    onClick={()=>toggle(c.id)}>{(c.active===1||c.active===true)?'Disable':'Enable'}</button>
              </td>
            </tr>
          );
        })}</tbody>
      </table></div></div>

      {/* Create Company Modal */}
      {modal && <div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
        <div className="modal">
          <h2>New Company</h2>
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Company Name *</label><input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Al Rashid Trading LLC"/></div>
            {[['email','Company Email'],['phone','Phone'],['city','City'],['trn','UAE TRN']].map(([k,l])=>(
              <div className="form-group" key={k}><label>{l}</label><input value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
            ))}
            <div className="form-group"><label>Plan</label>
              <select value={form.plan||'standard'} onChange={e=>setForm({...form,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label} — {p.price}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Duration (months, 0 = no expiry)</label>
              <select value={form.months||12} onChange={e=>setForm({...form,months:e.target.value})}>
                {[1,3,6,12,24,36].map(m=><option key={m} value={m}>{m} months</option>)}
                <option value={0}>No expiry</option>
              </select>
            </div>
          </div>
          <div style={{borderTop:'1px solid #334155',margin:'16px 0',paddingTop:16}}>
            <div style={{fontSize:12,color:'#14B8A6',fontWeight:600,marginBottom:12}}>Admin Login Credentials</div>
            <div className="form-grid">
              <div className="form-group"><label>Admin Name</label><input value={form.adminName||''} onChange={e=>setForm({...form,adminName:e.target.value})} placeholder="Admin"/></div>
              <div className="form-group"><label>Admin Email *</label><input type="email" value={form.adminEmail||''} onChange={e=>setForm({...form,adminEmail:e.target.value})}/></div>
              <div className="form-group"><label>Admin Password *</label><input type="password" value={form.adminPassword||''} onChange={e=>setForm({...form,adminPassword:e.target.value})}/></div>
            </div>
          </div>
          <div className="alert alert-purple" style={{fontSize:12}}>License will be auto-issued on creation.</div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={create} disabled={loading}>{loading?'Creating...':'Create Company'}</button>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}

      {/* Users Modal */}
      {usersModal && <div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setUsersModal(null)}>
        <div className="modal" style={{maxWidth:700}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
            <h2 style={{margin:0}}>👥 Users — {companies.find(c=>c.id===usersModal)?.name}</h2>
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
              {companyUsers.length===0&&<tr><td colSpan={5} style={{textAlign:'center',color:'#64748b',padding:24}}>No users yet</td></tr>}
            </tbody>
          </table></div></div>
          <div className="card">
            <h3 style={{marginBottom:14}}>{editingUser?`Edit — ${editingUser.name}`:'Add New User'}</h3>
            <div className="form-grid">
              <div className="form-group"><label>Full Name</label><input value={userForm.name||''} onChange={e=>setUserForm({...userForm,name:e.target.value})}/></div>
              <div className="form-group"><label>Email</label><input type="email" value={userForm.email||''} onChange={e=>setUserForm({...userForm,email:e.target.value})}/></div>
              <div className="form-group"><label>{editingUser?'New Password (blank = keep)':'Password *'}</label>
                <input type="password" value={userForm.password||''} onChange={e=>setUserForm({...userForm,password:e.target.value})} placeholder={editingUser?'Leave blank to keep current':'Enter password'}/>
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
              <button className="btn btn-primary" onClick={saveUser} disabled={userLoading}>{userLoading?'Saving...':(editingUser?'Update User':'Add User')}</button>
              {editingUser&&<button className="btn btn-ghost" onClick={()=>{setEditingUser(null);setUserForm({role:'staff'});}}>Cancel</button>}
            </div>
          </div>
        </div>
      </div>}
    </div>
  );
}

// ── Licenses ───────────────────────────────────────────────────────────────────
function Licenses({ companies, licenses, reload }) {
  const [issueModal, setIssueModal]   = useState(false);
  const [renewModal, setRenewModal]   = useState(null);
  const [form, setForm]               = useState({ plan: 'pro', months: 12 });
  const [loading, setLoading]         = useState(false);

  function daysLeft(d) { if (!d) return null; return Math.ceil((new Date(d) - new Date()) / 86400000); }
  function expiryColor(d) { const n = daysLeft(d); return n === null ? '#64748b' : n <= 7 ? '#ef4444' : n <= 30 ? '#f59e0b' : '#22c55e'; }

  async function issue() {
    if (!form.companyId) { alert('Select a company'); return; }
    setLoading(true);
    try {
      const months  = parseInt(form.months || 12);
      const expiry  = months > 0 ? new Date(Date.now() + months * 30 * 86400000).toISOString().split('T')[0] : null;
      const result  = await api('POST', '/licensing/issue', { companyId: form.companyId, plan: form.plan, expiresAt: expiry, notes: form.notes });
      alert(`License issued!\nKey: ${result.licenseKey}`);
      setIssueModal(false); setForm({ plan: 'pro', months: 12 }); reload();
    } catch(e) { alert(e.message); }
    setLoading(false);
  }

  async function renew() {
    setLoading(true);
    try {
      const months = parseInt(form.months || 12);
      const expiry = months > 0 ? new Date(Date.now() + months * 30 * 86400000).toISOString().split('T')[0] : null;
      await api('POST', `/licensing/${renewModal.id}/renew`, { plan: form.plan || renewModal.plan, expiresAt: expiry });
      alert('License renewed!'); setRenewModal(null); reload();
    } catch(e) { alert(e.message); }
    setLoading(false);
  }

  async function revoke(id) {
    if (!window.confirm('Revoke this license? The company will lose access.')) return;
    try { await api('PATCH', `/licensing/${id}/revoke`); reload(); } catch(e) { alert(e.message); }
  }

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={()=>{setForm({plan:'pro',months:12});setIssueModal(true);}}>+ Issue License</button>
        <span style={{color:'#64748b',fontSize:12}}>{licenses.length} licenses</span>
      </div>
      <div className="card" style={{padding:0}}><div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>License Key</th><th>Plan</th><th>Users</th><th>AI</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{licenses.map(l=>{
          const dl = daysLeft(l.expiresAt);
          return <tr key={l.id}>
            <td style={{fontWeight:500}}>{l.companyName||'—'}</td>
            <td style={{fontFamily:'monospace',fontSize:11,color:'#14B8A6'}}>{l.licenseKey}</td>
            <td><span className={`badge ${PLANS[l.plan]?.color||'badge-gray'}`}>{l.plan}</span></td>
            <td style={{textAlign:'center'}}>{l.maxUsers>=999?'∞':l.maxUsers}</td>
            <td style={{textAlign:'center'}}>{(l.aiEnabled===1||l.aiEnabled===true)?<span className="badge badge-purple">Yes</span>:<span className="badge badge-gray">No</span>}</td>
            <td style={{color:expiryColor(l.expiresAt),fontSize:12,fontWeight:600}}>
              {l.expiresAt ? `${new Date(l.expiresAt).toLocaleDateString('en-AE')} (${dl}d)` : 'No expiry'}
            </td>
            <td><span className={`badge badge-${l.status==='active'?'green':l.status==='revoked'?'red':'gray'}`}>{l.status}</span></td>
            <td style={{display:'flex',gap:4}}>
              {l.status==='active'&&<>
                <button className="btn btn-sm btn-ghost" onClick={()=>{setRenewModal(l);setForm({plan:l.plan,months:12});}}>Renew</button>
                <button className="btn btn-sm btn-danger" onClick={()=>revoke(l.id)}>Revoke</button>
              </>}
            </td>
          </tr>;
        })}</tbody>
      </table></div></div>

      {issueModal && <div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setIssueModal(false)}>
        <div className="modal" style={{maxWidth:480}}>
          <h2>Issue License</h2>
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Company *</label>
              <select value={form.companyId||''} onChange={e=>setForm({...form,companyId:e.target.value})}>
                <option value="">Select company...</option>
                {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Plan</label>
              <select value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Duration</label>
              <select value={form.months} onChange={e=>setForm({...form,months:e.target.value})}>
                {[1,3,6,12,24,36].map(m=><option key={m} value={m}>{m} months</option>)}
                <option value={0}>No expiry</option>
              </select>
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}><label>Notes</label>
              <input value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="e.g. Annual subscription 2026"/>
            </div>
          </div>
          {form.plan&&<div className="alert alert-purple" style={{marginTop:12,fontSize:12}}><strong>{PLANS[form.plan]?.label}:</strong> {PLANS[form.plan]?.desc}</div>}
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={issue} disabled={loading||!form.companyId}>{loading?'Issuing...':'Issue License'}</button>
            <button className="btn btn-ghost" onClick={()=>setIssueModal(false)}>Cancel</button>
          </div>
        </div>
      </div>}

      {renewModal && <div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setRenewModal(null)}>
        <div className="modal" style={{maxWidth:420}}>
          <h2>Renew License</h2>
          <div style={{fontSize:13,color:'#64748b',marginBottom:16}}>Key: <code>{renewModal.licenseKey}</code></div>
          <div className="form-grid">
            <div className="form-group"><label>Plan</label>
              <select value={form.plan||renewModal.plan} onChange={e=>setForm({...form,plan:e.target.value})}>
                {Object.entries(PLANS).map(([k,p])=><option key={k} value={k}>{p.label}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Extend by</label>
              <select value={form.months} onChange={e=>setForm({...form,months:e.target.value})}>
                {[1,3,6,12,24,36].map(m=><option key={m} value={m}>{m} months</option>)}
                <option value={0}>No expiry</option>
              </select>
            </div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:16}}>
            <button className="btn btn-primary" onClick={renew} disabled={loading}>{loading?'Renewing...':'Renew'}</button>
            <button className="btn btn-ghost" onClick={()=>setRenewModal(null)}>Cancel</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

// ── Plans ──────────────────────────────────────────────────────────────────────
function Plans() {
  return (
    <div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16,marginBottom:24}}>
        {Object.entries(PLANS).map(([key,p])=>(
          <div key={key} className="card" style={{borderColor:key==='pro'?'#8b5cf6':'#1e293b'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
              <span className={`badge ${p.color}`}>{p.label}</span>
              <span style={{fontWeight:700,color:'#fff'}}>{p.price}</span>
            </div>
            <div style={{fontSize:13,color:'#94a3b8'}}>{p.desc}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{padding:0}}><table>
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
            ['Accounts Module','✗','✓','✓','✓'],
          ].map(([f,...vals])=>(
            <tr key={f}>
              <td style={{fontWeight:500}}>{f}</td>
              {vals.map((v,i)=><td key={i} style={{color:v==='✓'?'#22c55e':v==='✗'?'#ef4444':'#e2e8f0',textAlign:'center'}}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}

// ── App Shell ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(()=>{
    const t = localStorage.getItem('admin_token');
    if (!t) return null;
    try { return JSON.parse(atob(t.split('.')[1])); } catch { return null; }
  });
  const [page, setPage]         = useState('dashboard');
  const [companies, setCompanies] = useState([]);
  const [licenses, setLicenses]   = useState([]);

  function logout() { localStorage.removeItem('admin_token'); setUser(null); }

  async function reload() {
    try {
      const [c, l] = await Promise.all([
        api('GET', '/companies'),
        api('GET', '/licensing'),
      ]);
      setCompanies(Array.isArray(c) ? c : []);
      setLicenses(Array.isArray(l) ? l : []);
    } catch {}
  }

  useEffect(() => { if (user) reload(); }, [user]);

  if (!user) return <><style>{css}</style><Login onLogin={u => setUser(u)}/></>;

  const NAV = [
    { id: 'dashboard', label: 'Dashboard',  icon: '📊' },
    { id: 'companies', label: 'Companies',  icon: '🏢' },
    { id: 'licenses',  label: 'Licenses',   icon: '🔑' },
    { id: 'plans',     label: 'Plans',      icon: '📋' },
  ];

  const titles = { dashboard:'Dashboard', companies:'Company Management', licenses:'License Management', plans:'Subscription Plans' };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="sidebar">
          <div className="logo-area">
            <div className="logo-dots">
              {['#14B8A6','#F59E0B','#F97316','#22C55E'].map((c,i)=><div key={i} className="dot" style={{background:c}}/>)}
            </div>
            <div className="logo-title">SUPER ADMIN</div>
            <div className="logo-sub">DdotsMedia ERP Portal</div>
          </div>
          <nav className="nav">
            <div className="nav-section">Management</div>
            {NAV.map(item=>(
              <div key={item.id} className={`nav-item${page===item.id?' active':''}`} onClick={()=>setPage(item.id)}>
                <span style={{fontSize:15}}>{item.icon}</span><span>{item.label}</span>
              </div>
            ))}
            <div className="nav-section">Links</div>
            <div className="nav-item" onClick={()=>window.open('http://localhost:5050','_blank')}>
              <span>🔗</span><span>Open Company ERP</span>
            </div>
          </nav>
          <div className="sidebar-footer">
            <div style={{fontWeight:600,color:'#fff',fontSize:13,marginBottom:2}}>{user.name}</div>
            <div style={{fontSize:11,color:'#64748b',marginBottom:8}}>Super Admin</div>
            <button className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center'}} onClick={logout}>Sign Out</button>
          </div>
        </div>
        <div className="main">
          <div className="topbar">
            <h1>{titles[page]||'Admin'}</h1>
            <div style={{fontSize:12,color:'#64748b'}}>{new Date().toLocaleDateString('en-AE',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
            <button className="btn btn-ghost btn-sm" onClick={reload}>↻ Refresh</button>
          </div>
          <div className="content">
            {page==='dashboard' && <Dashboard companies={companies} licenses={licenses}/>}
            {page==='companies' && <Companies companies={companies} licenses={licenses} reload={reload}/>}
            {page==='licenses'  && <Licenses  companies={companies} licenses={licenses} reload={reload}/>}
            {page==='plans'     && <Plans/>}
          </div>
        </div>
      </div>
    </>
  );
}
