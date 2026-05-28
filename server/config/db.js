const mongoose = require("mongoose");

const connectDB = async () => {
  if (process.env.USE_MEMORY_DB === "true") {
    console.log("Using in-memory demo database. Data resets when the server stops.");
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌  MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
