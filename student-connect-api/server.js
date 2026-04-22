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

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

const User = mongoose.model('User', UserSchema);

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

// DELETE: Remove a job by ID
app.delete('/api/jobs/:id', async (req, res) => {
  try {
    const deletedJob = await Internship.findByIdAndDelete(req.params.id);
    if (!deletedJob) return res.status(404).send("Job not found");
    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting job" });
  }
});

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER ROUTE
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10); // Scramble it!
  
  try {
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    res.status(201).json({ message: "User created!" });
  } catch (err) {
    res.status(400).json({ message: "Error creating user" });
  }
});

// LOGIN ROUTE
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Create the "Digital Passport" (Token)
  const token = jwt.sign({ userId: user._id }, 'YOUR_SECRET_KEY', { expiresIn: '1h' });
  res.json({ token });
});