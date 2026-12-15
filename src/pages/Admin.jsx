import React, { useState, useEffect } from "react";

import {
  ShoppingBag,
  Package,
  Users,
  IndianRupee,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  X,
  Save,
  Leaf,
  Upload,
  Search,
  Calendar,
  History,
  TrendingDown,
} from "lucide-react";

const API = "https://vedawell-api.onrender.com/api";
const BACKEND = "https://vedawell-api.onrender.com";

function Admin() {

  // ===============================
  // ORDERS STATE
  // ===============================

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [orderError, setOrderError] = useState("");

  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  // ===============================
  // PRODUCTS STATE
  // ===============================

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "Capsules",
    type: "Herbal Wellness",
    price: "",
    mrp: "",
    image: "",
  });

  const token = sessionStorage.getItem("vedawell-admin-token");

  // ===============================
  // IMAGE URL HELPER
  // ===============================

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("/uploads/")) {
      return BACKEND + image;
    }

    return image;
  };

  // ===============================
  // DISCOUNT CALCULATOR
  // ===============================

  const calculateDiscount = (mrp, price) => {
    const originalPrice = Number(mrp);
    const sellingPrice = Number(price);

    if (
      !originalPrice ||
      !sellingPrice ||
      originalPrice <= sellingPrice
    ) {
      return 0;
    }

    return Math.round(
      ((originalPrice - sellingPrice) / originalPrice) * 100
    );
  };

  // ===============================
  // FETCH PRODUCTS
  // ===============================

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError("");

      const response = await fetch(`${API}/products`);

      if (!response.ok) {
        throw new Error("Products load nahi ho paaye.");
      }

      const data = await response.json();
      setProducts(data);

    } catch (error) {
      setProductError(error.message);

    } finally {
      setLoadingProducts(false);
    }
  };

  // ===============================
  // FETCH ORDERS
  // ===============================

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrderError("");

      if (!token) {
        throw new Error("Admin login expired. Please login again.");
      }

      const response = await fetch(`${API}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);

    } catch (error) {
      setOrderError(error.message);

    } finally {
      setLoadingOrders(false);
    }
  };

  // ===============================
  // INITIAL LOAD
  // ===============================

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // ===============================
  // IMAGE UPLOAD
  // ===============================

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size maximum 5 MB honi chahiye.");
      e.target.value = "";
      return;
    }

    if (!token) {
      alert("Admin login expired. Please login again.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setUploading(true);

    try {
      const imageData = new FormData();
      imageData.append("image", file);

      const response = await fetch(`${API}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: imageData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setForm((previous) => ({
        ...previous,
        image: data.image,
      }));

      alert("Image uploaded successfully!");

    } catch (error) {
      setSelectedFile(null);
      alert(error.message);

    } finally {
      setUploading(false);
    }
  };

  // ===============================
  // HANDLE FORM CHANGE
  // ===============================

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // ===============================
  // ADD / UPDATE PRODUCT
  // ===============================

  const saveProduct = async (e) => {
    e.preventDefault();

    if (uploading) {
      alert("Please wait. Image upload is in progress.");
      return;
    }

    if (!token) {
      alert("Admin login expired. Please login again.");
      return;
    }

    const price = Number(form.price);
    const mrp = Number(form.mrp);

    if (!Number.isFinite(price) || price <= 0) {
      alert("Please enter a valid selling price.");
      return;
    }

    if (!Number.isFinite(mrp) || mrp <= 0) {
      alert("Please enter a valid MRP.");
      return;
    }

    if (mrp < price) {
      alert("MRP cannot be lower than selling price.");
      return;
    }

    if (!form.image) {
      alert("Please upload a product image.");
      return;
    }

    try {
      const url = editingId
        ? `${API}/products/${editingId}`
        : `${API}/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          price,
          mrp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product save nahi hua.");
      }

      alert(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
      fetchProducts();

    } catch (error) {
      alert(error.message);
    }
  };

  // ===============================
  // EDIT PRODUCT
  // ===============================

  const editProduct = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      category: product.category || "Capsules",
      type: product.type || "Herbal Wellness",
      price: product.price ?? "",
      mrp: product.mrp ?? product.price ?? "",
      image: product.image || "",
    });

    setSelectedFile(null);

    document
      .getElementById("product-management")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // ===============================
  // DELETE PRODUCT
  // ===============================

  const deleteProduct = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      alert("Product deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      fetchProducts();

    } catch (error) {
      alert(error.message);
    }
  };

  // ===============================
  // RESET FORM
  // ===============================

  const resetForm = () => {
    setEditingId(null);
    setSelectedFile(null);

    setForm({
      name: "",
      category: "Capsules",
      type: "Herbal Wellness",
      price: "",
      mrp: "",
      image: "",
    });
  };

  // ===============================
  // UPDATE ORDER STATUS
  // ===============================

  const updateStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `${API}/admin/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Order status update nahi hua."
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      alert("Order status updated successfully!");

    } catch (error) {
      alert(error.message);
    }
  };
    // ===============================
  // ORDER DETAILS
  // ===============================

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const closeOrderDetails = () => {
    setShowOrderDetails(false);
    setSelectedOrder(null);
  };

  // ===============================
  // HTML ESCAPE HELPER
  // ===============================

  const escapeHtml = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[character];
    });
  };

  // ===============================
  // DOWNLOAD / PRINT INVOICE
  // ===============================

  const downloadInvoice = (order) => {
    if (!order) return;

    const invoiceWindow = window.open("", "_blank");

    if (!invoiceWindow) {
      alert("Please allow pop-ups to generate invoice.");
      return;
    }

    const items = order.items || [];

    const productRows = items.map((item, index) => {
      const price = Number(item.price || 0);
      const quantity = Number(item.quantity || 0);
      const subtotal = price * quantity;

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(item.name || "Product")}</td>
          <td>${quantity}</td>
          <td>₹${price.toLocaleString("en-IN")}</td>
          <td>₹${subtotal.toLocaleString("en-IN")}</td>
        </tr>
      `;
    }).join("");

    const customerName = escapeHtml(order.customerName || "Customer");
    const phone = escapeHtml(order.phone || "N/A");
    const email = escapeHtml(order.email || "N/A");

    const address = escapeHtml(order.address || order.deliveryAddress || "N/A");
    const city = escapeHtml(order.city || "");
    const pincode = escapeHtml(order.pincode || order.zipCode || "");

    const orderId = escapeHtml(order.id || "N/A");
    const orderDate = escapeHtml(formatDate(order.createdAt));

    const paymentMethod =
      order.paymentMethod === "COD"
        ? "Cash on Delivery"
        : escapeHtml(order.paymentMethod || "Online");

    const totalAmount = Number(order.totalAmount || 0);

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Vedawell Invoice - ${orderId}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            padding: 35px;
            color: #333;
            max-width: 900px;
            margin: auto;
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #245b37;
            padding-bottom: 20px;
          }

          .brand {
            color: #245b37;
            font-size: 28px;
            font-weight: bold;
          }

          .invoice-title {
            text-align: right;
          }

          .invoice-title h2 {
            margin: 0;
            color: #245b37;
          }

          .details {
            display: flex;
            justify-content: space-between;
            margin: 30px 0;
            gap: 30px;
          }

          .details h3 {
            color: #245b37;
            margin-bottom: 10px;
          }

          .details p {
            margin: 6px 0;
            font-size: 14px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
          }

          th {
            background: #245b37;
            color: white;
            padding: 12px;
            text-align: left;
          }

          td {
            padding: 12px;
            border-bottom: 1px solid #ddd;
            font-size: 14px;
          }

          .total {
            text-align: right;
            margin-top: 25px;
            font-size: 22px;
            font-weight: bold;
            color: #245b37;
          }

          .payment {
            margin-top: 20px;
            padding: 15px;
            background: #f3f7f2;
          }

          .footer {
            margin-top: 60px;
            text-align: center;
            border-top: 1px solid #ddd;
            padding-top: 20px;
            color: #666;
          }

          @media print {
            body {
              padding: 10px;
            }

            button {
              display: none;
            }
          }
        </style>
      </head>

      <body>

        <div class="header">
          <div>
            <div class="brand">VEDAWELL AYURVEDA</div>
            <p>Natural Wellness. Better Living.</p>
          </div>

          <div class="invoice-title">
            <h2>INVOICE</h2>
            <p>Order ID: ${orderId}</p>
            <p>Date: ${orderDate}</p>
          </div>
        </div>

        <div class="details">

          <div>
            <h3>Customer Details</h3>
            <p><strong>Name:</strong> ${customerName}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Email:</strong> ${email}</p>
          </div>

          <div>
            <h3>Delivery Address</h3>
            <p>${address}</p>
            <p>${city}</p>
            <p>PIN: ${pincode}</p>
          </div>

        </div>

        <h3>Order Items</h3>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Subtotal</th>
            </tr>
          </thead>

          <tbody>
            ${productRows}
          </tbody>
        </table>

        <div class="total">
          Total Amount: ₹${totalAmount.toLocaleString("en-IN")}
        </div>

        <div class="payment">
          <p><strong>Payment Method:</strong> ${paymentMethod}</p>
          <p><strong>Order Status:</strong> ${escapeHtml(order.status || "Pending")}</p>
        </div>

        <div class="footer">
          <h3>Thank You for Shopping with Vedawell Ayurveda!</h3>
          <p>We appreciate your trust in us.</p>
          <p>VEDAWELL AYURVEDA</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>

      </body>
      </html>
    `);

    invoiceWindow.document.close();
  };

  // ===============================
  // DASHBOARD STATISTICS
  // ===============================

  const totalOrders = orders.length;

  const totalProducts = products.length;

  const totalCustomers = new Set(
    orders.map((order) => order.phone).filter(Boolean)
  ).size;

  const pendingOrders = orders.filter(
    (order) =>
      !["Delivered", "Cancelled"].includes(order.status)
  ).length;

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) =>
        total + Number(order.totalAmount || 0),
      0
    );

  // ===============================
  // RECENT ORDERS
  // ===============================

  const sortedOrders = [...orders].sort(
    (a, b) =>
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
  );

  const recentOrders = sortedOrders.slice(0, 5);

  // ===============================
  // ORDER HISTORY FILTER
  // ===============================

  const filteredOrders = sortedOrders.filter((order) => {

    const search = orderSearch.toLowerCase();

    const matchesSearch =
      String(order.id || "")
        .toLowerCase()
        .includes(search) ||

      String(order.customerName || "")
        .toLowerCase()
        .includes(search) ||

      String(order.phone || "")
        .includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      order.status === statusFilter;

    const matchesDate =
      !dateFilter ||
      (
        order.createdAt &&
        new Date(order.createdAt)
          .toISOString()
          .slice(0, 10) === dateFilter
      );

    return matchesSearch && matchesStatus && matchesDate;

  });

  // ===============================
  // REFRESH DASHBOARD
  // ===============================

  const refreshDashboard = () => {
    fetchProducts();
    fetchOrders();
  };

  // ===============================
  // DATE FORMAT
  // ===============================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString("en-IN");
  };

  // ===============================
  // ORDER STATUS CLASS
  // ===============================

  const statusClass = (status) => {
    return `order-status status-${String(status || "Pending")
      .toLowerCase()}`;
  };

  // ===============================
  // ORDER ROW
  // ===============================

  const renderOrderRows = (orderList) => {

    return orderList.map((order) => (

      <tr key={order.id}>

        <td>{order.id}</td>

        <td>
          <strong>{order.customerName}</strong>
          <br />
          <small>{order.email}</small>
        </td>

        <td>{order.phone}</td>

        <td>
          {order.items?.map((item, index) => (
            <div key={index}>
              {item.name} × {item.quantity}
            </div>
          ))}
        </td>

        <td>
          ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
        </td>

        <td>
          {order.paymentMethod === "COD"
            ? "Cash on Delivery"
            : "Online"}
        </td>

        <td>
          {formatDate(order.createdAt)}
        </td>

        <td>
          <span className={statusClass(order.status)}>
            {order.status || "Pending"}
          </span>
        </td>

        <td>
          <select
            value={order.status || "Pending"}
            onChange={(e) =>
              updateStatus(order.id, e.target.value)
            }
          >
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </td>

        <td>
          <div className="admin-order-actions">

            <button
              type="button"
              className="admin-view-order-btn"
              onClick={() => viewOrderDetails(order)}
            >
              View Details
            </button>

            <button
              type="button"
              className="admin-invoice-btn"
              onClick={() => downloadInvoice(order)}
            >
              Invoice
            </button>

          </div>
        </td>

      </tr>

    ));

  };
    // ===============================
  // MAIN UI
  // ===============================

  return (

    <div className="admin-page" id="dashboard">

      {/* ===============================
          ORDER DETAILS MODAL
      =============================== */}

      {showOrderDetails && selectedOrder && (

        <div
          className="admin-modal-overlay"
          onClick={closeOrderDetails}
        >

          <div
            className="admin-order-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="admin-modal-header">

              <div>
                <span>VEDAWELL AYURVEDA</span>
                <h2>Order Details</h2>
                <p>Order ID: {selectedOrder.id}</p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeOrderDetails}
              >
                <X size={22} />
              </button>

            </div>

            <div className="admin-modal-content">

              {/* CUSTOMER DETAILS */}

              <div className="admin-modal-section">

                <h3>Customer Information</h3>

                <div className="admin-modal-grid">

                  <div>
                    <span>Customer Name</span>
                    <strong>
                      {selectedOrder.customerName || "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>
                      {selectedOrder.phone || "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>
                      {selectedOrder.email || "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>
                      {formatDate(selectedOrder.createdAt)}
                    </strong>
                  </div>

                </div>

              </div>

              {/* DELIVERY ADDRESS */}

              <div className="admin-modal-section">

                <h3>Delivery Address</h3>

                <div className="admin-modal-address">

                  <p>
                    {selectedOrder.address ||
                      selectedOrder.deliveryAddress ||
                      "Address not available"}
                  </p>

                  {selectedOrder.city && (
                    <p>{selectedOrder.city}</p>
                  )}

                  {selectedOrder.state && (
                    <p>{selectedOrder.state}</p>
                  )}

                  {(selectedOrder.pincode ||
                    selectedOrder.zipCode) && (
                    <p>
                      PIN: {selectedOrder.pincode ||
                        selectedOrder.zipCode}
                    </p>
                  )}

                </div>

              </div>

              {/* ORDER PRODUCTS */}

              <div className="admin-modal-section">

                <h3>Ordered Products</h3>

                {selectedOrder.items?.length > 0 ? (

                  selectedOrder.items.map((item, index) => (

                    <div
                      className="admin-modal-product"
                      key={index}
                    >

                      <div>
                        <strong>{item.name || "Product"}</strong>

                        <span>
                          ₹{Number(item.price || 0).toLocaleString("en-IN")}
                          {" "}× {item.quantity || 0}
                        </span>
                      </div>

                      <strong>
                        ₹{(
                          Number(item.price || 0) *
                          Number(item.quantity || 0)
                        ).toLocaleString("en-IN")}
                      </strong>

                    </div>

                  ))

                ) : (

                  <p>No product details available.</p>

                )}

              </div>

              {/* PAYMENT DETAILS */}

              <div className="admin-modal-section">

                <h3>Payment Information</h3>

                <div className="admin-modal-grid">

                  <div>
                    <span>Payment Method</span>
                    <strong>
                      {selectedOrder.paymentMethod === "COD"
                        ? "Cash on Delivery"
                        : selectedOrder.paymentMethod || "Online"}
                    </strong>
                  </div>

                  <div>
                    <span>Order Status</span>
                    <strong>
                      {selectedOrder.status || "Pending"}
                    </strong>
                  </div>

                </div>

                <div className="admin-modal-total">

                  <span>Total Amount</span>

                  <strong>
                    ₹{Number(
                      selectedOrder.totalAmount || 0
                    ).toLocaleString("en-IN")}
                  </strong>

                </div>

              </div>

            </div>

            {/* MODAL FOOTER */}

            <div className="admin-modal-footer">

              <button
                type="button"
                className="admin-invoice-btn"
                onClick={() => downloadInvoice(selectedOrder)}
              >
                Download Invoice
              </button>

              <button
                type="button"
                className="admin-cancel-btn"
                onClick={closeOrderDetails}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ===============================
          DASHBOARD HEADER
      =============================== */}

      <div className="admin-header">

        <div>

          <span>VEDAWELL AYURVEDA</span>

          <h1>Admin Dashboard</h1>

          <p>Manage your store and customer orders.</p>

        </div>

        <button onClick={refreshDashboard}>

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>

      {/* ===============================
          DASHBOARD STATISTICS
      =============================== */}

      <div className="admin-stats">

        <div className="admin-stat-card">
          <ShoppingBag />
          <span>Total Orders</span>
          <h2>{totalOrders}</h2>
        </div>

        <div className="admin-stat-card">
          <Package />
          <span>Total Products</span>
          <h2>{totalProducts}</h2>
        </div>

        <div className="admin-stat-card">
          <Users />
          <span>Total Customers</span>
          <h2>{totalCustomers}</h2>
        </div>

        <div className="admin-stat-card">
          <IndianRupee />
          <span>Orders to Process</span>
          <h2>{pendingOrders}</h2>
        </div>

        <div className="admin-stat-card">
          <TrendingDown />
          <span>Total Order Value</span>

          <h2>
            ₹{totalRevenue.toLocaleString("en-IN")}
          </h2>

        </div>

      </div>

      {/* ===============================
          PRODUCT MANAGEMENT
      =============================== */}

      <section
        className="admin-products"
        id="product-management"
      >

        <div className="admin-section-heading">

          <div>

            <span>STORE INVENTORY</span>

            <h2>Product Management</h2>

            <p>
              Add, edit and manage your Ayurvedic products.
            </p>

          </div>

          <Leaf size={35} />

        </div>

        {/* PRODUCT FORM */}

        <form
          className="admin-product-form"
          onSubmit={saveProduct}
        >

          <h3>
            {editingId ? "Edit Product" : "Add New Product"}
          </h3>

          <div className="admin-form-grid">

            <div>

              <label>Product Name</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />

            </div>

            <div>

              <label>Category</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >

                <option value="Capsules">Capsules</option>
                <option value="Powders">Powders</option>
                <option value="Oils">Oils</option>

              </select>

            </div>

            <div>

              <label>Selling Price (₹)</label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter selling price"
                min="1"
                step="0.01"
                required
              />

            </div>

            <div>

              <label>MRP (₹)</label>

              <input
                type="number"
                name="mrp"
                value={form.mrp}
                onChange={handleChange}
                placeholder="Enter original price"
                min="1"
                step="0.01"
                required
              />

            </div>

          </div>

          {/* LIVE DISCOUNT PREVIEW */}

          {Number(form.mrp) > 0 &&
            Number(form.price) > 0 &&
            Number(form.mrp) >= Number(form.price) && (

              <div className="admin-discount-preview">

                <span>
                  Selling Price: ₹
                  {Number(form.price).toLocaleString("en-IN")}
                </span>

                <span>
                  MRP: ₹
                  {Number(form.mrp).toLocaleString("en-IN")}
                </span>

                <strong>
                  {calculateDiscount(form.mrp, form.price)}% OFF
                </strong>

              </div>

            )}

          {/* IMAGE UPLOAD */}

          <div className="admin-upload-section">

            <label>Product Image</label>

            <label className="admin-upload-btn">

              <Upload size={18} />

              Choose Product Image

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                hidden
              />

            </label>

            <p>
              JPG, PNG or WEBP | Maximum size 5 MB
            </p>

            {uploading && (

              <p className="admin-upload-status">
                Uploading image... Please wait.
              </p>

            )}

            {selectedFile && !uploading && (

              <p className="admin-upload-status">
                Selected: {selectedFile.name}
              </p>

            )}

          </div>

          {/* IMAGE PREVIEW */}

          {form.image && (

            <div className="admin-image-preview">

              <img
                src={getImageUrl(form.image)}
                alt="Product preview"
              />

            </div>

          )}

          {/* FORM BUTTONS */}

          <div className="admin-form-actions">

            <button
              type="submit"
              className="admin-save-btn"
              disabled={uploading}
            >

              {editingId
                ? <Save size={17} />
                : <Plus size={17} />}

              {editingId
                ? "Update Product"
                : "Add Product"}

            </button>

            {editingId && (

              <button
                type="button"
                className="admin-cancel-btn"
                onClick={resetForm}
              >

                <X size={17} />

                Cancel

              </button>

            )}

          </div>

        </form>

        {/* PRODUCT LIST */}

        <div className="admin-product-list">

          <h3>
            All Products ({products.length})
          </h3>

          {loadingProducts ? (

            <p>Loading products...</p>

          ) : productError ? (

            <p>{productError}</p>

          ) : products.length === 0 ? (

            <p>No products available.</p>

          ) : (

            <div className="admin-product-grid">

              {products.map((product) => {

                const discount = calculateDiscount(
                  product.mrp,
                  product.price
                );

                return (

                  <div
                    className="admin-product-card"
                    key={product.id}
                  >

                    <div className="admin-product-card-image">

                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                      />

                    </div>

                    <div className="admin-product-card-info">

                      <span>{product.category}</span>

                      <h4>{product.name}</h4>

                      <p>{product.type}</p>

                      <div className="admin-product-pricing">

                        <strong>
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </strong>

                        {product.mrp && (

                          <del>
                            ₹{Number(product.mrp).toLocaleString("en-IN")}
                          </del>

                        )}

                        {discount > 0 && (

                          <span>
                            {discount}% OFF
                          </span>

                        )}

                      </div>

                      <div className="admin-product-actions">

                        <button
                          className="admin-edit-btn"
                          onClick={() => editProduct(product)}
                        >

                          <Edit size={15} />

                          Edit

                        </button>

                        <button
                          className="admin-delete-btn"
                          onClick={() => deleteProduct(product.id)}
                        >

                          <Trash2 size={15} />

                          Delete

                        </button>

                      </div>

                    </div>

                  </div>

                );

              })}

            </div>

          )}

        </div>

      </section>

      {/* ===============================
          RECENT ORDERS
      =============================== */}

      <section
        className="admin-orders"
        id="recent-orders"
      >

        <div className="admin-order-heading">

          <div>

            <span>ORDER OVERVIEW</span>

            <h2>Recent Orders</h2>

            <p>Latest 5 customer orders.</p>

          </div>

          <ShoppingBag size={30} />

        </div>

        {loadingOrders ? (

          <p>Loading orders...</p>

        ) : orderError ? (

          <div className="admin-empty">

            <p>{orderError}</p>

            <button onClick={fetchOrders}>
              Try Again
            </button>

          </div>

        ) : recentOrders.length === 0 ? (

          <div className="admin-empty">

            <ShoppingBag size={45} />

            <h3>No Orders Yet</h3>

            <p>New customer orders will appear here.</p>

          </div>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>

                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Products</th>
                  <th>Total Amount</th>
                  <th>Payment</th>
                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                {recentOrders.map((order) => (

                  <tr key={order.id}>

                    <td>{order.id}</td>

                    <td>{order.customerName}</td>

                    <td>{order.phone}</td>

                    <td>
                      {order.items?.map((item, index) => (
                        <div key={index}>
                          {item.name} × {item.quantity}
                        </div>
                      ))}
                    </td>

                    <td>
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      {order.paymentMethod === "COD"
                        ? "Cash on Delivery"
                        : "Online"}
                    </td>

                    <td>
                      <span className={statusClass(order.status)}>
                        {order.status || "Pending"}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* ===============================
          COMPLETE ORDER HISTORY
      =============================== */}

      <section
        className="admin-orders admin-order-history"
        id="order-history"
      >

        <div className="admin-order-heading">

          <div>

            <span>ALL CUSTOMER TRANSACTIONS</span>

            <h2>
              <History size={25} />
              Complete Order History
            </h2>

            <p>
              View, search and manage all customer orders.
            </p>

          </div>

          <Package size={32} />

        </div>

        {/* FILTERS */}

        <div className="admin-order-filters">

          <div className="admin-order-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search Order ID, customer or phone..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />

          </div>

          <div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >

              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>

            </select>

          </div>

          <div className="admin-date-filter">

            <Calendar size={17} />

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />

          </div>

          <button
            type="button"
            onClick={() => {
              setOrderSearch("");
              setStatusFilter("All");
              setDateFilter("");
            }}
          >

            <RefreshCw size={16} />

            Clear Filters

          </button>

        </div>

        {/* ORDER COUNT */}

        <div className="admin-history-summary">

          <strong>
            Showing {filteredOrders.length} of {totalOrders} orders
          </strong>

        </div>

        {/* ORDER HISTORY TABLE */}

        {loadingOrders ? (

          <p>Loading order history...</p>

        ) : orderError ? (

          <p>{orderError}</p>

        ) : filteredOrders.length === 0 ? (

          <div className="admin-empty">

            <History size={40} />

            <h3>No Orders Found</h3>

            <p>Try changing your search or filters.</p>

          </div>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table admin-history-table">

              <thead>

                <tr>

                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Products</th>
                  <th>Total Amount</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Actions</th>

                </tr>

              </thead>

              <tbody>

                {renderOrderRows(filteredOrders)}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  );

}

export default Admin;