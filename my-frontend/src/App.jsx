import { useState, useEffect } from 'react';

function App() {
  // --- NAVIGATION & UI STATE ---
  const [view, setView] = useState('home'); // 'home' or 'admin'
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [authMode, setAuthMode] = useState('login');

  // --- DATA STATES ---
  const [internships, setInternships] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [newJob, setNewJob] = useState({ title: '', company: '', loc: '', pay: '' });

  // 1. INITIAL LOAD: Fetch data from the grid
  useEffect(() => {
    fetch('http://localhost:5000/api/jobs')
      .then(res => res.json())
      .then(data => setInternships(data))
      .catch(err => console.error("Database connection failed:", err));
  }, []);

  // 2. AUTHENTICATION: Access the Admin Portal
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'login' ? 'login' : 'register';
    const response = await fetch(`http://localhost:5000/api/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await response.json();

    if (response.ok) {
      if (authMode === 'login') {
        localStorage.setItem('token', data.token);
        setIsLoggedIn(true);
      } else {
        alert("Admin account initialized. Access granted.");
        setAuthMode('login');
      }
    } else {
      alert(data.message || "Access Denied.");
    }
  };

  // 3. ADMIN ACTIONS: Deploy and Terminate listings
  const handleAddJob = async (e) => {
    e.preventDefault();
    const response = await fetch('http://localhost:5000/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob)
    });
    if (response.ok) {
      const savedJob = await response.json();
      setInternships([...internships, savedJob]);
      setNewJob({ title: '', company: '', loc: '', pay: '' });
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Terminate this listing from the database?")) return;
    const response = await fetch(`http://localhost:5000/api/jobs/${id}`, { method: 'DELETE' });
    if (response.ok) {
      setInternships(internships.filter(j => j._id !== id));
    }
  };

  // --- FILTERING LOGIC ---
  const filteredJobs = internships.filter(j => 
    j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 py-12 px-4 font-sans selection:bg-blue-500/30">
      {/* Background Aesthetic Glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-600/10 blur-[120px] -z-10 rounded-full"></div>
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 blur-[120px] -z-10 rounded-full"></div>

      <div className="max-w-5xl mx-auto">
        
        {/* --- NAVBAR --- */}
        <nav className="flex justify-between items-center mb-16 backdrop-blur-md bg-slate-900/40 p-6 rounded-3xl border border-slate-800 shadow-2xl">
          <h1 
            className="text-3xl font-black italic cursor-pointer tracking-tighter bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent" 
            onClick={() => setView('home')}
          >
            STUDENTCONNECT.
          </h1>
          
          <div className="flex gap-8 items-center">
            <button 
              onClick={() => setView('home')} 
              className={`text-sm font-bold uppercase tracking-widest transition-all ${view === 'home' ? 'text-blue-400' : 'text-slate-500 hover:text-white'}`}
            >
              Feed
            </button>
            {isLoggedIn ? (
              <div className="flex items-center gap-6">
                 <button onClick={() => setView('admin')} className={`text-sm font-bold uppercase tracking-widest transition-all ${view === 'admin' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'}`}>Admin</button>
                 <button onClick={() => {localStorage.removeItem('token'); setIsLoggedIn(false); setView('home');}} className="bg-red-500/10 text-red-400 px-4 py-2 rounded-xl text-xs font-bold border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">Logout</button>
              </div>
            ) : (
              <button onClick={() => setView('admin')} className="text-sm font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-all">Admin Login</button>
            )}
          </div>
        </nav>

        {/* --- PUBLIC VIEW: THE FEED --- */}
        {view === 'home' && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <header className="mb-12">
              <h2 className="text-5xl font-extrabold text-white mb-4 tracking-tight leading-tight">
                Unlock your <span className="text-blue-500">potential.</span>
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
                A curated network connecting Pakistan's brightest students with industry-leading internships.
              </p>
            </header>

            <div className="relative mb-12 group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <input 
                className="relative w-full p-6 rounded-2xl bg-slate-900 border border-slate-800 outline-none focus:border-blue-500 transition-all text-xl placeholder:text-slate-600 text-white" 
                placeholder="Search by tech stack, role, or city..." 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>

            <div className="grid gap-6">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <div key={job._id} className="group bg-slate-900/50 backdrop-blur-sm p-8 rounded-[2rem] border border-slate-800 flex justify-between items-center hover:bg-slate-800/50 hover:border-slate-700 transition-all duration-300">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{job.title}</h3>
                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">Verified</span>
                      </div>
                      <p className="text-slate-400 font-medium text-lg mb-4">{job.company} • {job.loc}</p>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-emerald-400 font-mono font-bold tracking-tighter">{job.pay}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => window.location.href = `mailto:apply@${job.company.toLowerCase().replace(/\s+/g, '')}.com?subject=Application for ${job.title}`}
                      className="bg-white text-black py-4 px-10 rounded-2xl font-black uppercase tracking-tighter hover:bg-blue-600 hover:text-white transition-all active:scale-95 shadow-xl shadow-white/5"
                    >
                      Apply Now
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-500 py-20 font-medium">No listings found in the current network.</p>
              )}
            </div>
          </div>
        )}

        {/* --- ADMIN VIEW: COMMAND CENTER --- */}
        {view === 'admin' && (
          <div className="max-w-2xl mx-auto animate-in zoom-in-95 duration-500">
            {!isLoggedIn ? (
              <div className="bg-slate-900 border border-slate-800 p-12 rounded-[3rem] shadow-2xl text-center relative overflow-hidden">
                <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-blue-500/30">
                  <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <h2 className="text-3xl font-black mb-2 text-white">Security Access</h2>
                <p className="text-slate-500 mb-10 text-sm">Authorized Admin Identity Required</p>
                <form onSubmit={handleAuth} className="space-y-4">
                  <input className="w-full p-5 rounded-2xl bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 text-white" placeholder="Admin ID" onChange={(e) => setCredentials({...credentials, username: e.target.value})} />
                  <input className="w-full p-5 rounded-2xl bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 text-white" type="password" placeholder="Passcode" onChange={(e) => setCredentials({...credentials, password: e.target.value})} />
                  <button className="w-full bg-blue-600 text-white p-5 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-500 shadow-xl shadow-blue-600/20 transition-all active:scale-95">Verify Terminal</button>
                </form>
                <p className="text-slate-600 mt-8 text-xs cursor-pointer hover:text-slate-400" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                  {authMode === 'login' ? "Register New Identity" : "Return to Login"}
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                 <div className="p-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] text-white shadow-2xl shadow-blue-600/20">
                    <h2 className="text-3xl font-black mb-2">Command Center</h2>
                    <p className="opacity-80 font-medium">Monitoring {internships.length} live deployments.</p>
                 </div>

                 <form onSubmit={handleAddJob} className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] space-y-4 shadow-xl">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">Deploy New Instance</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <input className="p-4 rounded-xl bg-slate-800 border border-slate-700 outline-none text-white focus:border-blue-500" placeholder="Title" value={newJob.title} onChange={(e) => setNewJob({...newJob, title: e.target.value})} required />
                      <input className="p-4 rounded-xl bg-slate-800 border border-slate-700 outline-none text-white focus:border-blue-500" placeholder="Organization" value={newJob.company} onChange={(e) => setNewJob({...newJob, company: e.target.value})} required />
                      <input className="p-4 rounded-xl bg-slate-800 border border-slate-700 outline-none text-white focus:border-blue-500" placeholder="Location" value={newJob.loc} onChange={(e) => setNewJob({...newJob, loc: e.target.value})} required />
                      <input className="p-4 rounded-xl bg-slate-800 border border-slate-700 outline-none text-white focus:border-blue-500" placeholder="Stipend" value={newJob.pay} onChange={(e) => setNewJob({...newJob, pay: e.target.value})} required />
                    </div>
                    <button className="w-full bg-white text-black p-5 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all shadow-lg active:scale-95">Publish to Grid</button>
                 </form>

                 <div className="space-y-3">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Active Instances</h3>
                    {internships.map((job) => (
                      <div key={job._id} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 flex justify-between items-center group">
                        <span className="font-bold text-slate-300">{job.title} <span className="text-slate-600 font-normal">@ {job.company}</span></span>
                        <button onClick={() => deleteJob(job._id)} className="text-red-500/40 hover:text-red-500 font-bold text-[10px] uppercase tracking-widest transition-colors">Terminate</button>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default App;