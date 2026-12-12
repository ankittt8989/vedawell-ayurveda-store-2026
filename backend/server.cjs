const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174"
  ]
}));

app.use(express.json());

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
    const uniqueName =
      Date.now() + "-" + crypto.randomBytes(6).toString("hex") + extension;

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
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
  },
});

// ===============================
// PRODUCTS STORAGE
// ===============================

const productsFile = path.join(__dirname, "products.json");

const getProducts = () => {
  return JSON.parse(fs.readFileSync(productsFile, "utf8"));
};

const saveProducts = (products) => {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
};

// ===============================
// REVIEWS STORAGE
// ===============================

const reviewsFile = path.join(__dirname, "reviews.json");

if (!fs.existsSync(reviewsFile)) {
  fs.writeFileSync(reviewsFile, JSON.stringify([], null, 2));
}

const getReviews = () => {
  return JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
};

const saveReviews = (reviews) => {
  fs.writeFileSync(reviewsFile, JSON.stringify(reviews, null, 2));
};

// ===============================
// ORDERS STORAGE
// ===============================

const ordersFile = path.join(__dirname, "orders.json");

if (!fs.existsSync(ordersFile)) {
  fs.writeFileSync(ordersFile, JSON.stringify([], null, 2));
}

const getOrders = () => {
  return JSON.parse(fs.readFileSync(ordersFile, "utf8"));
};

const saveOrders = (orders) => {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
};

// ===============================
// ADMIN AUTHENTICATION
// ===============================

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied",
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
        message: "Forbidden",
      });
    }

    next();

  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// ===============================
// ADMIN LOGIN
// ===============================

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });
  }

  const token = jwt.sign(
    { role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );

  res.json({
    success: true,
    token,
  });
});

// ===============================
// ADMIN DASHBOARD
// ===============================

app.get("/api/admin/dashboard", verifyAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Vedawell Admin Dashboard",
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
        message: error.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    res.json({
      success: true,
      message: "Image uploaded successfully!",
      image: "/uploads/" + req.file.filename,
    });
  });
});

// ===============================
// GET ALL PRODUCTS
// ===============================

app.get("/api/products", (req, res) => {
  res.json(getProducts());
});

// ===============================
// ADD PRODUCT
// ===============================

app.post("/api/products", verifyAdmin, (req, res) => {
  const { name, category, type, image } = req.body;

  if (!name || !category || !image) {
    return res.status(400).json({
      message: "Name, category and image are required",
    });
  }

  const products = getProducts();

  const newProduct = {
    id: Date.now(),
    name,
    category,
    type: type || "Herbal Wellness",
    image,
    icon: "🌿",
  };

  products.push(newProduct);
  saveProducts(products);

  res.status(201).json(newProduct);
});

// ===============================
// UPDATE PRODUCT
// ===============================

app.put("/api/products/:id", verifyAdmin, (req, res) => {
  const products = getProducts();
  const id = Number(req.params.id);

  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  products[index] = {
    ...products[index],
    ...req.body,
    id,
  };

  saveProducts(products);

  res.json(products[index]);
});

// ===============================
// DELETE PRODUCT
// ===============================

app.delete("/api/products/:id", verifyAdmin, (req, res) => {
  const products = getProducts();

  const updatedProducts = products.filter(
    (p) => p.id !== Number(req.params.id)
  );

  if (updatedProducts.length === products.length) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  saveProducts(updatedProducts);

  res.json({
    success: true,
    message: "Product deleted",
  });
});

// ===============================
// CREATE CUSTOMER ORDER
// ===============================

app.post("/api/orders", (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      address,
      city,
      pincode,
      items,
      paymentMethod,
    } = req.body;

    // Validate required fields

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
        message: "Please provide all required order details.",
      });
    }

    // Validate Phone

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    // Validate PIN Code

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code.",
      });
    }

    // COD Only

    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Currently only Cash on Delivery is supported.",
      });
    }

    const products = getProducts();

    let verifiedItems = [];
    let calculatedTotal = 0;

    // Verify Products And Calculate Price

    for (const item of items) {

      // Accept productId or id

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
          message: "Invalid product or quantity.",
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: "Product price is not configured correctly.",
        });
      }

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        price,
        quantity,
      });

      calculatedTotal += price * quantity;
    }

    // Create Order

    const order = {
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
      createdAt: new Date().toISOString(),
    };

    const orders = getOrders();

    orders.push(order);

    saveOrders(orders);

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully!",
      order,
    });

  } catch (error) {
    console.error("Order creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order. Please try again.",
    });
  }
});

// ===============================
// ADMIN ORDER MANAGEMENT
// ===============================

// Get All Orders

app.get("/api/admin/orders", verifyAdmin, (req, res) => {
  try {
    const orders = getOrders();

    const sortedOrders = [...orders].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json({
      success: true,
      totalOrders: orders.length,
      orders: sortedOrders,
    });

  } catch (error) {
    console.error("Fetch orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
});

// Update Order Status

app.patch("/api/admin/orders/:id", verifyAdmin, (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const orders = getOrders();

    const order = orders.find(
      (item) => String(item.id) === String(req.params.id)
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    order.status = status;

    saveOrders(orders);

    res.json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });

  } catch (error) {
    console.error("Update order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update order.",
    });
  }
});

// ===============================
// CUSTOMER REVIEW APIs
// ===============================

// Submit Review

app.post("/api/reviews", (req, res) => {
  const {
    productId,
    customerName,
    rating,
    comment,
  } = req.body;

  if (
    !productId ||
    !customerName?.trim() ||
    !comment?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  if (
    !Number.isInteger(Number(rating)) ||
    Number(rating) < 1 ||
    Number(rating) > 5
  ) {
    return res.status(400).json({
      success: false,
      message: "Rating must be between 1 and 5",
    });
  }

  if (
    customerName.trim().length > 60 ||
    comment.trim().length > 1000
  ) {
    return res.status(400).json({
      success: false,
      message: "Name or review is too long",
    });
  }

  const products = getProducts();

  const product = products.find(
    (item) => String(item.id) === String(productId)
  );

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  const reviews = getReviews();

  const newReview = {
    id: Date.now(),
    productId: product.id,
    customerName: customerName.trim(),
    rating: Number(rating),
    comment: comment.trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  reviews.push(newReview);

  saveReviews(reviews);

  res.status(201).json({
    success: true,
    message: "Review submitted for approval!",
  });
});

// Get Approved Reviews

app.get("/api/reviews/:productId", (req, res) => {
  const reviews = getReviews();

  const approvedReviews = reviews.filter(
    (review) =>
      String(review.productId) === req.params.productId &&
      review.status === "approved"
  );

  res.json(approvedReviews);
});

// Admin: Get Pending Reviews

app.get("/api/admin/reviews", verifyAdmin, (req, res) => {
  const reviews = getReviews();

  res.json(
    reviews.filter((review) => review.status === "pending")
  );
});

// Admin: Approve Or Reject Review

app.patch("/api/admin/reviews/:id", verifyAdmin, (req, res) => {
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      message: "Invalid review status",
    });
  }

  const reviews = getReviews();

  const review = reviews.find(
    (item) => String(item.id) === req.params.id
  );

  if (!review) {
    return res.status(404).json({
      message: "Review not found",
    });
  }

  review.status = status;

  saveReviews(reviews);

  res.json({
    success: true,
    message: `Review ${status}`,
  });
});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Vedawell Backend running on http://localhost:${PORT}`
  );
});