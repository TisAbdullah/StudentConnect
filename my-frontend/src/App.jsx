import { useState, useEffect } from 'react' // Added useEffect

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [internships, setInternships] = useState([]); // Start with an empty array
  const [loading, setLoading] = useState(true); // Added a loading state

  // FETCH DATA FROM BACKEND
  useEffect(() => {
    fetch('http://localhost:5000/api/jobs')
      .then(response => response.json())
      .then(data => {
        setInternships(data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching data:", error);
        setLoading(false);
      });
  }, []); // Empty array means "run this once when the app opens"

  const filteredJobs = internships.filter(j => 
    j.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    j.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-slate-900 mb-4">
            Student<span className="text-blue-600">Connect</span>
          </h1>
          <p className="text-slate-500">Live data from your Node.js Backend</p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto mb-12">
          <input 
            type="text"
            placeholder="Search live jobs..."
            className="block w-full p-4 rounded-2xl bg-white shadow-xl focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Job List */}
        <div className="grid gap-6">
          {loading ? (
            <p className="text-center text-slate-400">Loading internships from server...</p>
          ) : filteredJobs.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{job.title}</h3>
                <p className="text-slate-500">{job.company} • {job.loc}</p>
                <span className="text-emerald-600 font-bold">{job.pay}</span>
              </div>
              <button onClick={() => alert(`Applied!`)} className="bg-slate-900 text-white py-2 px-6 rounded-xl">
                Apply
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App