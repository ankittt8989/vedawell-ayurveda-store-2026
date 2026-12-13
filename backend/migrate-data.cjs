const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

async function migrateData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected!");

    const files = [
      { file: "products.json", collection: "products" },
      { file: "orders.json", collection: "orders" },
      { file: "reviews.json", collection: "reviews" },
    ];

    for (const item of files) {
      const filePath = path.join(__dirname, item.file);

      if (!fs.existsSync(filePath)) {
        console.log(`${item.file} not found. Skipping.`);
        continue;
      }

      const data = JSON.parse(
        fs.readFileSync(filePath, "utf8")
      );

      if (!Array.isArray(data)) {
        console.log(`${item.file} is not an array. Skipping.`);
        continue;
      }

      const collection = mongoose.connection.collection(
        item.collection
      );

      if (data.length === 0) {
        console.log(`${item.collection}: No records to migrate.`);
        continue;
      }

      const operations = data.map((document) => ({
        replaceOne: {
          filter: { id: document.id },
          replacement: document,
          upsert: true,
        },
      }));

      const result = await collection.bulkWrite(operations);

      console.log(
        `${item.collection}: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`
      );
    }

    console.log("Migration completed successfully!");

  } catch (error) {
    console.error("Migration failed:", error.message);

  } finally {
    await mongoose.disconnect();
  }
}

migrateData();