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
} from "lucide-react";

const API = "http://https://vedawell-api.onrender.com/api";
const BACKEND = "http://https://vedawell-api.onrender.com";

function Admin() {
  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [orderError, setOrderError] = useState("");

  // Products State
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
    image: "",
  });

  const token = sessionStorage.getItem("vedawell-admin-token");

  // Image URL Helper
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("/uploads/")) {
      return BACKEND + image;
    }

    return image;
  };

  // Load Products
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

  // Load Orders From Backend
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

  // Load Products And Orders
  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // Upload Product Image
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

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

  // Update Order Status Through Backend
  const updateStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${API}/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order status update nahi hua.");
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

  // Form Input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add / Update Product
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
        body: JSON.stringify(form),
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

  // Edit Product
  const editProduct = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      type: product.type,
      image: product.image,
    });

    setSelectedFile(null);

    document
      .getElementById("product-management")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Delete Product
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

  // Reset Form
  const resetForm = () => {
    setEditingId(null);
    setSelectedFile(null);

    setForm({
      name: "",
      category: "Capsules",
      type: "Herbal Wellness",
      image: "",
    });
  };

  // Dashboard Statistics
  const totalOrders = orders.length;
  const totalProducts = products.length;

  const totalCustomers = new Set(
    orders.map((order) => order.phone).filter(Boolean)
  ).size;

  const pendingOrders = orders.filter(
    (order) => !["Delivered", "Cancelled"].includes(order.status)
  ).length;

  // Refresh Dashboard
  const refreshDashboard = () => {
    fetchProducts();
    fetchOrders();
  };

  return (
    <div className="admin-page">

      {/* Dashboard Header */}
      <div className="admin-header">
        <div>
          <span>VEDAWELL AYURVEDA</span>
          <h1>Admin Dashboard</h1>
          <p>Manage your store and customer orders.</p>
        </div>

        <button onClick={refreshDashboard}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {/* Statistics */}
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

      </div>

      {/* Product Management */}
      <section className="admin-products" id="product-management">

        <div className="admin-section-heading">
          <div>
            <span>STORE INVENTORY</span>
            <h2>Product Management</h2>
            <p>Add, edit and manage your Ayurvedic products.</p>
          </div>

          <Leaf size={35} />
        </div>

        {/* Product Form */}
        <form className="admin-product-form" onSubmit={saveProduct}>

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
              <label>Product Type</label>
              <input
                name="type"
                value={form.type}
                onChange={handleChange}
                placeholder="Herbal Wellness"
              />
            </div>

          </div>

          {/* Image Upload */}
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

          {/* Image Preview */}
          {form.image && (
            <div className="admin-image-preview">
              <img
                src={getImageUrl(form.image)}
                alt="Product preview"
              />
            </div>
          )}

          <div className="admin-form-actions">

            <button
              type="submit"
              className="admin-save-btn"
              disabled={uploading}
            >
              {editingId ? <Save size={17} /> : <Plus size={17} />}
              {editingId ? "Update Product" : "Add Product"}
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

        {/* Product List */}
        <div className="admin-product-list">

          <h3>All Products ({products.length})</h3>

          {loadingProducts ? (

            <p>Loading products...</p>

          ) : productError ? (

            <p>{productError}</p>

          ) : products.length === 0 ? (

            <p>No products available.</p>

          ) : (

            <div className="admin-product-grid">

              {products.map((product) => (

                <div className="admin-product-card" key={product.id}>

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

              ))}

            </div>

          )}

        </div>

      </section>

      {/* Recent Orders */}
      <div className="admin-orders">

        <h2>Recent Orders</h2>

        {loadingOrders ? (

          <p>Loading orders...</p>

        ) : orderError ? (

          <div className="admin-empty">
            <p>{orderError}</p>
            <button onClick={fetchOrders}>Try Again</button>
          </div>

        ) : orders.length === 0 ? (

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
                  <th>Order Status</th>
                </tr>
              </thead>

              <tbody>

                {orders.map((order) => (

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

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Admin;