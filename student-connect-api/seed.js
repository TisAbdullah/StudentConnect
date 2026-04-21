const mongoose = require('mongoose');

// Your Connection String
const mongoURI = "mongodb+srv://abdullahusm60_db_user:BQCJl9nIlxSoVBHT@cluster0.cu4uv05.mongodb.net/?appName=Cluster0";

// 1. Define the Schema (Must match your server.js logic)
const InternshipSchema = new mongoose.Schema({
  title: String,
  company: String,
  loc: String,
  pay: String,
  type: { type: String, default: "Internship" }
});

const Internship = mongoose.model('Internship', InternshipSchema);

// 2. The Data we want to inject
const seedData = [
  { title: "Frontend Developer", company: "ABDbytes", loc: "Rawalpindi", pay: "25k/mo" },
  { title: "SQL Database Admin", company: "DataFlow", loc: "Islamabad", pay: "30k/mo" },
  { title: "UI/UX Designer", company: "Creative Co", loc: "Remote", pay: "20k/mo" },
  { title: "Node.js Backend Intern", company: "Alpha Systems", loc: "Saddar", pay: "35k/mo" }
];

// 3. The Execution Logic
const runSeed = async () => {
  try {
    console.log("⏳ Connecting to MongoDB Atlas...");
    await mongoose.connect(mongoURI);
    console.log("✅ Connected!");

    console.log("🗑️  Cleaning old data...");
    await Internship.deleteMany({});

    console.log("🌱 Inserting fresh data...");
    await Internship.insertMany(seedData);

    console.log("✨ Database Seeded Successfully!");
  } catch (err) {
    console.error("❌ Seeding Error:", err.message);
  } finally {
    // Crucial: Close the connection so the terminal doesn't hang
    mongoose.connection.close();
    process.exit();
  }
};

runSeed();