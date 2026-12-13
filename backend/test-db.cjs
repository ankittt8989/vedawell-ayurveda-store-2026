const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.log("MongoDB Connection Failed:");
    console.log(error.message);
    process.exit(1);
  });