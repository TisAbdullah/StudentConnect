const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 5000;

// 1. Middleware
app.use(cors());
app.use(express.json());

// 2. Database Connection
const mongoURI = "mongodb+srv://abdullahusm60_db_user:BQCJl9nIlxSoVBHT@cluster0.cu4uv05.mongodb.net/?appName=Cluster0";

mongoose.connect(mongoURI)
  .then(() => console.log("✅ Successfully connected to MongoDB Atlas!"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// 3. Define the Schema (The "Blueprint" for your Internship data)
const InternshipSchema = new mongoose.Schema({
  title: String,
  company: String,
  loc: String,
  pay: String,
  type: { type: String, default: "Internship" }
});

// 4. Create the Model (This is what you use to query the DB)
const Internship = mongoose.model('Internship', InternshipSchema);

// 5. API ROUTES

// GET: Fetch all internships from the database
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await Internship.find();
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching jobs" });
  }
});

// POST: Add a new internship (Use this to populate your DB)
app.post('/api/jobs', async (req, res) => {
  const newJob = new Internship({
    title: req.body.title,
    company: req.body.company,
    loc: req.body.loc,
    pay: req.body.pay
  });

  try {
    const savedJob = await newJob.save();
    res.status(201).json(savedJob);
  } catch (err) {
    res.status(400).json({ message: "Error saving job" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});