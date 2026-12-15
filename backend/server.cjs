const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const mongoose = require("mongoose");

// ===============================
// ENVIRONMENT CONFIGURATION
// ===============================

dotenv.config({
  path: path.join(__dirname, ".env")
});

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://vedawell-ayurveda.onrender.com",
    "https://vedawellayurveda.com",
    "https://www.vedawellayurveda.com"
  ]
}));
app.use(express.json());

// ===============================
// ENVIRONMENT VALIDATION
// ===============================

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing in backend/.env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in backend/.env");
  process.exit(1);
}

// ===============================
// UPLOAD FOLDER
// ===============================

const uploadsFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsFolder)) {
  fs.mkdirSync(uploadsFolder, { recursive: true });
}

app.use("/uploads", express.static(uploadsFolder));

// ===============================
// MULTER CONFIGURATION
// ===============================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsFolder);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename =
      Date.now() +
      "-" +
      crypto.randomBytes(6).toString("hex") +
      extension;

    cb(null, filename);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  }
});

// ===============================
// MONGODB SCHEMAS
// ===============================

const productSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: String,
  category: String,
  type: String,
 image: String,
icon: String,
price: Number,  // Selling Price
mrp: Number     // Maximum Retail Price
}, {
  strict: false
});

const orderSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  customerName: String,
  phone: String,
  email: String,
  address: String,
  city: String,
  pincode: String,
  items: Array,
  totalAmount: Number,
  paymentMethod: String,
  status: String,
  createdAt: String
}, {
  strict: false
});

const reviewSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  productId: Number,
  customerName: String,
  rating: Number,
  comment: String,
  status: String,
  createdAt: String
}, {
  strict: false
});

// ===============================
// MONGODB MODELS
// ===============================

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);
const Review = mongoose.model("Review", reviewSchema);

// Remove MongoDB internal fields

const clean = (document) => {
  if (!document) return null;

  const {
    _id,
    __v,
    ...data
  } = document;

  return data;
};

// ===============================
// ADMIN AUTHENTICATION
// ===============================

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied"
    });
  }

  try {
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Forbidden"
      });
    }

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// ===============================
// ADMIN LOGIN
// ===============================

app.post("/api/admin/login", (req, res) => {
  const {
    username,
    password
  } = req.body;

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password"
    });
  }

  const token = jwt.sign(
    {
      role: "admin"
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "2h"
    }
  );

  return res.json({
    success: true,
    token
  });
});

// ===============================
// ADMIN DASHBOARD
// ===============================

app.get("/api/admin/dashboard", verifyAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Vedawell Admin Dashboard"
  });
});

// ===============================
// IMAGE UPLOAD API
// ===============================

app.post("/api/upload", verifyAdmin, (req, res) => {
  upload.single("image")(req, res, (error) => {

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image."
      });
    }

    return res.json({
      success: true,
      message: "Image uploaded successfully!",
      image: "/uploads/" + req.file.filename
    });
  });
});

// ===============================
// GET ALL PRODUCTS
// ===============================

app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().lean();

    return res.json(products.map(clean));

  } catch (error) {
    console.error("Fetch products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products."
    });
  }
});

// ===============================
// ADD PRODUCT
// ===============================

app.post("/api/products", verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      category,
      type,
      price,
      mrp,
      image
    } = req.body;

    const sellingPrice = Number(price);
    const maximumPrice = Number(mrp);

    if (
      !name?.trim() ||
      !category?.trim() ||
      !image?.trim() ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0 ||
      !Number.isFinite(maximumPrice) ||
      maximumPrice <= 0 ||
      maximumPrice < sellingPrice
    ) {
      return res.status(400).json({
        message: "Enter valid product details. MRP must be greater than or equal to selling price."
      });
    }

    const newProduct = await Product.create({
      id: Date.now(),
      name: name.trim(),
      category: category.trim(),
      type: type || "Herbal Wellness",
      price: sellingPrice,
      mrp: maximumPrice,
      image,
      icon: "🌿"
    });

    return res.status(201).json(
      clean(newProduct.toObject())
    );

  } catch (error) {
    console.error("Add product error:", error);

    return res.status(500).json({
      message: "Unable to add product."
    });
  }
});

// ===============================
// UPDATE PRODUCT
// ===============================

app.put("/api/products/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updates = { ...req.body };

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (
        !Number.isFinite(updates.price) ||
        updates.price <= 0
      ) {
        return res.status(400).json({
          message: "Invalid selling price."
        });
      }
    }

    if (updates.mrp !== undefined) {
      updates.mrp = Number(updates.mrp);

      if (
        !Number.isFinite(updates.mrp) ||
        updates.mrp <= 0
      ) {
        return res.status(400).json({
          message: "Invalid MRP."
        });
      }
    }

    const existingProduct = await Product.findOne({ id });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const finalPrice =
      updates.price !== undefined
        ? updates.price
        : existingProduct.price;

    const finalMrp =
      updates.mrp !== undefined
        ? updates.mrp
        : existingProduct.mrp;

    if (
      finalMrp !== undefined &&
      finalMrp < finalPrice
    ) {
      return res.status(400).json({
        message: "MRP cannot be lower than selling price."
      });
    }

    const updated = await Product.findOneAndUpdate(
      { id },
      {
        $set: {
          ...updates,
          id
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).lean();

    return res.json(clean(updated));

  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      message: "Unable to update product."
    });
  }
});

// ===============================
// DELETE PRODUCT
// ===============================

app.delete("/api/products/:id", verifyAdmin, async (req, res) => {
  try {
    const deleted = await Product.findOneAndDelete({
      id: Number(req.params.id)
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    return res.json({
      success: true,
      message: "Product deleted"
    });

  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      message: "Unable to delete product."
    });
  }
});

// ===============================
// CREATE CUSTOMER ORDER
// ===============================

app.post("/api/orders", async (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      address,
      city,
      pincode,
      items,
      paymentMethod
    } = req.body;

    // Required fields validation

    if (
      !customerName?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !pincode?.trim() ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required order details."
      });
    }

    // Phone validation

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number."
      });
    }

    // PIN validation

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code."
      });
    }

    // COD only

    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Currently only Cash on Delivery is supported."
      });
    }

    const products = await Product.find().lean();

    const verifiedItems = [];
    let calculatedTotal = 0;

    for (const item of items) {
      const requestedProductId =
        item.productId ?? item.id;

      const product = products.find(
        (p) => String(p.id) === String(requestedProductId)
      );

      const quantity = Number(item.quantity);

      if (
        !product ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity."
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: "Product price is not configured correctly."
        });
      }

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        price,
        quantity
      });

      calculatedTotal += price * quantity;
    }

    // Save order in MongoDB

    const order = await Order.create({
      id: "VW" + Date.now(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      items: verifiedItems,
      totalAmount: calculatedTotal,
      paymentMethod: "COD",
      status: "Pending",
      createdAt: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully!",
      order: clean(order.toObject())
    });

  } catch (error) {
    console.error("Order creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order. Please try again."
    });
  }
});

// ===============================
// ADMIN: GET ALL ORDERS
// ===============================

app.get("/api/admin/orders", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().lean();

    const sortedOrders = orders
      .map(clean)
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );

    return res.json({
      success: true,
      totalOrders: sortedOrders.length,
      orders: sortedOrders
    });

  } catch (error) {
    console.error("Fetch orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders."
    });
  }
});

// ===============================
// ADMIN: UPDATE ORDER STATUS
// ===============================

app.patch("/api/admin/orders/:id", verifyAdmin, async (req, res) => {
  try {
    const {
      status
    } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        id: req.params.id
      },
      {
        $set: {
          status
        }
      },
      {
        new: true
      }
    ).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.json({
      success: true,
      message: "Order status updated successfully.",
      order: clean(order)
    });

  } catch (error) {
    console.error("Update order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order."
    });
  }
});

// ===============================
// CUSTOMER: SUBMIT REVIEW
// ===============================

app.post("/api/reviews", async (req, res) => {
  try {
    const {
      productId,
      customerName,
      rating,
      comment
    } = req.body;

    if (
      !productId ||
      !customerName?.trim() ||
      !comment?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    if (
      customerName.trim().length > 60 ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Name or review is too long"
      });
    }

    const product = await Product.findOne({
      id: Number(productId)
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    await Review.create({
      id: Date.now(),
      productId: product.id,
      customerName: customerName.trim(),
      rating: Number(rating),
      comment: comment.trim(),
      status: "pending",
      createdAt: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted for approval!"
    });

  } catch (error) {
    console.error("Submit review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review."
    });
  }
});

// ===============================
// CUSTOMER: GET APPROVED REVIEWS
// ===============================

app.get("/api/reviews/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({
      productId: Number(req.params.productId),
      status: "approved"
    }).lean();

    return res.json(reviews.map(clean));

  } catch (error) {
    console.error("Fetch reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews."
    });
  }
});

// ===============================
// ADMIN: GET PENDING REVIEWS
// ===============================

app.get("/api/admin/reviews", verifyAdmin, async (req, res) => {
  try {
    const reviews = await Review.find({
      status: "pending"
    }).lean();

    return res.json(reviews.map(clean));

  } catch (error) {
    console.error("Fetch pending reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews."
    });
  }
});

// ===============================
// ADMIN: APPROVE OR REJECT REVIEW
// ===============================

app.patch("/api/admin/reviews/:id", verifyAdmin, async (req, res) => {
  try {
    const {
      status
    } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid review status"
      });
    }

    const review = await Review.findOneAndUpdate(
      {
        id: Number(req.params.id)
      },
      {
        $set: {
          status
        }
      },
      {
        new: true
      }
    ).lean();

    if (!review) {
      return res.status(404).json({
        message: "Review not found"
      });
    }

    return res.json({
      success: true,
      message: `Review ${status}`
    });

  } catch (error) {
    console.error("Update review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review."
    });
  }
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(
        `Vedawell Backend running on http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error(
      "MongoDB Connection Failed:",
      error.message
    );

    process.exit(1);
  });