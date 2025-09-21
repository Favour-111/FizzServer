const express = require("express");
const route = express();
const ProductModel = require("../Model/ProductModel");
const CategoryModel = require("../Model/CategoryModel");
const BlogModel = require("../Model/BlogModel");
const UserModel = require("../Model/UserModel");
const { upload1, upload2, upload3 } = require("../upload"); // Correctly import upload config
const { cloudinary } = require("../cloudinary");
const mongoose = require("mongoose");
const OrderModel = require("../Model/OrderModel");
const Location = require("../Model/Location");
const twilio = require("twilio");
const Notification = require("../Model/Notification");
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
const ReferralModel = require("../Model/ReferralModel");
//applying multer
//creating product
route.post("/products", upload1.single("image"), async (req, res) => {
  try {
    // Generate new product ID
    let products = await ProductModel.find({});
    let Id = products.length > 0 ? products[products.length - 1].id + 1 : 1;

    const {
      productName,
      newPrice,
      Rating,
      oldPrice,
      productDescription,
      category,
      Variation,
      availability,
      deals,
      image, // Image URL from frontend
      subcategories, // ✅ new field
    } = req.body;

    let imageUrl = image;

    if (req.file) {
      imageUrl = req.file.path;
    }

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        msg: "Please provide an image file or image URL",
      });
    }

    // Create new product
    const createProduct = await ProductModel.create({
      id: Id,
      productName,
      Rating,
      availability,
      oldPrice,
      newPrice,
      Variation,
      productDescription,
      category,
      deals,
      image: imageUrl,
      subcategories: Array.isArray(subcategories)
        ? subcategories
        : subcategories
        ? [subcategories]
        : [], // ✅ Ensure it's an array
    });

    global.io.emit("product-added", createProduct);

    res.status(201).send({
      success: true,
      msg: "Product created successfully",
      createProduct,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).send({
      success: false,
      msg: "Internal server error",
      error,
    });
  }
});

//getting all products
route.get("/getallProducts", async (req, res) => {
  const response = await ProductModel.find();
  if (response) {
    res.status(200).send({
      success: true,
      response,
    });
  }
});
//deleting products
route.delete("/products/delete/:id", async (req, res) => {
  try {
    const { id } = req.params; // Get the ID from the request URL
    const deleteProduct = await ProductModel.findByIdAndDelete(id);
    global.io.emit("product-deleted", { id: deleteProduct._id });
    if (!deleteProduct) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//deleting all products
route.delete("/products/delete", async (req, res) => {
  try {
    const deleteProduct = await ProductModel.deleteMany();
    res.send({ success: true, message: "products deleted successfully" });
  } catch (error) {
    console.log(error.message);
  }
});
//getting single product
route.get("/products/:id", async function (req, res) {
  const { id } = req.params;
  const response = await ProductModel.findById(id);
  if (response) {
    res.status(200).send({ success: true, response: response });
  } else {
    res.status(404).send({ success: false, response: "product not found" });
  }
});
//editing

route.put("/products/:id", upload1.single("image"), async function (req, res) {
  try {
    const { id } = req.params;
    const {
      productName,
      newPrice,
      Rating,
      oldPrice,
      Variation,
      productDescription,
      category,
      availability,
      deals,
      image,
      subcategories, // ✅ new field
    } = req.body;

    const existingProduct = await ProductModel.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        msg: "Product not found",
      });
    }

    let imageUrl = image || existingProduct.image;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "uploads",
      });
      imageUrl = result.secure_url;
    }

    let parsedSubcategories;
    try {
      parsedSubcategories = JSON.parse(subcategories);
    } catch {
      parsedSubcategories = Array.isArray(subcategories)
        ? subcategories
        : subcategories
        ? [subcategories]
        : [];
    }

    const updateFields = {
      productName,
      newPrice,
      Rating,
      Variation,
      oldPrice,
      productDescription,
      category,
      deals,
      availability,
      image: imageUrl,
      subcategories: parsedSubcategories,
    };
    const updatedProduct = await ProductModel.findByIdAndUpdate(
      id,
      updateFields,
      { new: true, runValidators: true }
    );
    global.io.emit("product-updated", updatedProduct);

    res.status(200).json({
      success: true,
      msg: "Product updated successfully",
      updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({
      success: false,
      msg: "Server error",
      error: error.message,
    });
  }
});

module.exports = route;
route.post("/category", upload2.single("image"), async (req, res) => {
  try {
    let CategoryDB = await CategoryModel.find({});
    let Id =
      CategoryDB.length > 0 ? CategoryDB[CategoryDB.length - 1].id + 1 : 1;

    const { name, visibility, Note, webImage, subcategories } = req.body;

    // Handle subCategories (string → array if needed)
    let formattedSubCategories = [];
    if (subcategories) {
      if (Array.isArray(subcategories)) {
        formattedSubCategories = subcategories;
      } else {
        formattedSubCategories = [subcategories]; // if single string
      }
    }

    // Priority: uploaded file > webImage URL
    let imageUrl = "";
    if (req.file) {
      imageUrl = req.file.path; // Cloudinary URL from Multer
    } else if (webImage) {
      imageUrl = webImage;
    }

    if (!name || !visibility || !imageUrl) {
      return res.status(400).send({
        success: false,
        msg: "All fields (name, visibility, image) are required",
      });
    }

    const createCategory = await CategoryModel.create({
      id: Id,
      name,
      visibility,
      Note,
      image: imageUrl,
      subcategories: formattedSubCategories, // save here
    });
    global.io.emit("category-added", createCategory);
    res.status(201).send({
      success: true,
      msg: "Category created successfully",
      createCategory,
    });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).send({
      success: false,
      msg: "Internal server error",
      error,
    });
  }
});

//getting all category
route.get("/getallCategory", async (req, res) => {
  const response = await CategoryModel.find();
  if (response) {
    res.status(200).send({
      success: true,
      response,
    });
  }
});
// //deleting products
route.delete("/category/delete/:id", async (req, res) => {
  try {
    const { id } = req.params; // Get the ID from the request URL
    const deleteCategory = await CategoryModel.findByIdAndDelete(id);

    if (!deleteCategory) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }
    global.io.emit("category-deleted", deleteCategory);
    res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// //deleting all products
// route.delete("/products/delete", async (req, res) => {
//   try {
//     const deleteProduct = await ProductModel.deleteMany();
//     res.send({ success: true, message: "products deleted successfully" });
//   } catch (error) {
//     console.log(error.message);
//   }
// });
// //getting single category
route.get("/category/:id", async function (req, res) {
  const { id } = req.params;
  const response = await CategoryModel.findById(id);
  if (response) {
    res.status(200).send({ success: true, response: response });
  } else {
    res.status(404).send({ success: false, response: "category not found" });
  }
});
// //editing

route.put("/category/:id", upload2.single("image"), async (req, res) => {
  const { id } = req.params; // MongoDB _id
  const { name, Note, visibility, webImage, subcategories } = req.body;

  try {
    // Handle subCategories (string → array if needed)
    let formattedSubCategories = [];
    if (subcategories) {
      if (Array.isArray(subcategories)) {
        formattedSubCategories = subcategories;
      } else {
        formattedSubCategories = [subcategories];
      }
    }

    // Decide which image to use
    let imageUrl = "";
    if (req.file) {
      imageUrl = req.file.path; // Cloudinary URL
    } else if (webImage) {
      imageUrl = webImage; // fallback to provided URL
    }

    // Build the update fields object dynamically
    const updateFields = {};
    if (name) updateFields.name = name;
    if (visibility) updateFields.visibility = visibility;
    if (Note) updateFields.Note = Note;
    if (imageUrl) updateFields.image = imageUrl;
    if (formattedSubCategories.length > 0) {
      updateFields.subcategories = formattedSubCategories;
    }

    // Update category by MongoDB _id
    const response = await CategoryModel.findByIdAndUpdate(
      id, // this is the MongoDB _id
      updateFields,
      { new: true, runValidators: true }
    );

    if (!response) {
      return res.status(404).json({
        success: false,
        msg: "Category not found",
      });
    }
    global.io.emit("category-updated", response);
    return res.status(200).json({
      success: true,
      msg: "Category updated successfully",
      response,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).json({
      success: false,
      msg: "Server error",
      error: error.message,
    });
  }
});

route.post("/blog", upload3.single("image"), async (req, res) => {
  try {
    const { BlogTitle, BlogDate, BlogVisibility, BlogDescription } = req.body;

    let imageUrl = req.file ? req.file.path : ""; // Use the existing Cloudinary URL

    const createBlog = await BlogModel.create({
      BlogTitle,
      BlogDate,
      BlogVisibility,
      BlogDescription,
      image: imageUrl, // Store the Cloudinary URL
    });

    if (createBlog) {
      res.status(201).send({
        success: true,
        msg: "Blog created successfully",
        createBlog,
      });
    } else {
      res.status(500).send({
        success: false,
        msg: "Blog cannot be created",
      });
    }
  } catch (error) {
    console.error("Error creating Blog:", error);
    res.status(500).send({
      success: false,
      msg: "Internal server error",
      error: error.message || error,
    });
  }
});

// //getting all blog
route.get("/getallBlog", async (req, res) => {
  const response = await BlogModel.find();
  if (response) {
    res.status(200).send({
      success: true,
      response,
    });
  }
});
// // //deleting products
route.delete("/blog/delete/:id", async (req, res) => {
  try {
    const { id } = req.params; // Get the ID from the request URL
    const deleteBlog = await BlogModel.findByIdAndDelete(id);

    if (!deleteBlog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 📌 Get a single order by ID
route.get("/order/:id", async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 📌 Update order status automatically (e.g., from "Pending" to "Delivered")

route.put("/updateOrderStatus/:id", async (req, res) => {
  const { id } = req.params;
  const { orderStatus } = req.body;

  console.log("Received orderStatus:", orderStatus);

  try {
    const updatedOrder = await OrderModel.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    const shortId = updatedOrder._id.toString().slice(-4);

    let notificationData = null;

    if (orderStatus === "delivered") {
      notificationData = {
        userId: updatedOrder.UserID,
        title: "Order Delivered",
        message: `Your order #${shortId} has been delivered successfully.`,
        type: "packages",
        isRead: false,
      };
    } else if (orderStatus === "Cancelled") {
      notificationData = {
        userId: updatedOrder.UserID,
        title: "Order Cancelled",
        message: `Your order #${shortId} has been cancelled.`,
        type: "order-cancelled",
        isRead: false,
      };

      // ✅ Use Orders stored in DB instead of cartItems
      const orderSummary = updatedOrder.Orders.map(
        (item) =>
          `${item.productName} (x${item.quantity}) - ₦${
            item.price * item.quantity
          }`
      ).join("\n");

      // ✅ Send WhatsApp message
      const message = await client.messages.create({
        from: process.env.TWILIO_WHATSAPP_FROM,
        to: process.env.TWILIO_WHATSAPP_TO,
        body: `❌ Order Cancelled!\n\nCustomer: ${updatedOrder.name}\nPhone: ${updatedOrder.phoneNumber}\nRegion: ${updatedOrder.Region}\n\nItems:\n${orderSummary}`,
      });
      console.log("WhatsApp cancellation sent:", message.sid);
    } else if (orderStatus === "processing") {
      notificationData = {
        userId: updatedOrder.UserID,
        title: "Order Processing",
        message: `Your order #${shortId} is now being processed.`,
        type: "order-info",
        isRead: false,
      };
    }

    // 🔹 Create notification in DB
    if (notificationData) {
      const newNotification = await Notification.create(notificationData);

      // 🔹 Emit to the specific user via socket.io
      global.io
        .to(updatedOrder.UserID.toString())
        .emit("order-status-updated", {
          order: updatedOrder,
          notification: newNotification,
        });
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Error updating order status" });
  }
});

route.put("/updatePaymentStatus/:id", async (req, res) => {
  const { id } = req.params;
  let { Paid } = req.body;

  console.log("Received Payment Status (raw):", Paid);

  // Convert string to boolean
  if (typeof Paid === "string") {
    Paid = Paid === "true";
  }

  try {
    const updatedOrder = await OrderModel.findByIdAndUpdate(
      id,
      { Paid },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating order status" });
  }
});

// 📌 Delete a single order by ID
route.delete("/deleteOrder/:id", async (req, res) => {
  try {
    const deletedOrder = await OrderModel.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
// 📌 Get all orders
route.get("/allOrders", async (req, res) => {
  try {
    const orders = await OrderModel.find().sort({ createdAt: -1 }); // Sort by latest orders first
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
route.delete("/deleteOrders", async (req, res) => {
  try {
    const response = await OrderModel.deleteMany({}); // Ensure it deletes all documents

    if (response.deletedCount > 0) {
      res.status(200).json({ message: "Orders deleted successfully" });
    } else {
      res.status(404).json({ message: "No orders found to delete" });
    }
  } catch (error) {
    console.error("Error deleting orders:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
route.post("/countries", async (req, res) => {
  const { country, price } = req.body;
  try {
    const newLocation = new Location({ country, price });
    await newLocation.save();
    res.status(201).json(newLocation);
    global.io.emit("country-added", newLocation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Add or update a city/state fee under a country
// Add or update a city/state fee under a country
route.put("/countries/:country/states", async (req, res) => {
  const { state, price } = req.body;
  try {
    const location = await Location.findOne({ country: req.params.country });
    if (!location) return res.status(404).json({ error: "Country not found" });

    location.state.set(state, price); // ✅ correct
    await location.save();
    res.json(location);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a country
route.delete("/countries/:country", async (req, res) => {
  try {
    const result = await Location.deleteOne({ country: req.params.country });
    if (result.deletedCount === 0)
      return res.status(404).json({ error: "Country not found" });
    res.json({ message: "Country deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a specific state
route.delete("/countries/:country/states/:state", async (req, res) => {
  try {
    const location = await Location.findOne({ country: req.params.country });
    if (!location) return res.status(404).json({ error: "Country not found" });

    if (!location.state.has(req.params.state))
      return res.status(404).json({ error: "State not found" });

    location.state.delete(req.params.state);
    await location.save();
    res.json({ message: "State deleted successfully", location });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all countries
route.get("/countries", async (req, res) => {
  try {
    const locations = await Location.find();
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//route to get all notification
route.get("/notifications", async (req, res) => {
  const getNotifications = await Notification.find();
  if (getNotifications) {
    res.send({
      success: true,
      message: getNotifications,
    });
  } else {
    res.send({
      success: false,
      message: "server error",
    });
  }
});
// Admin send notification (to one user or all users)
route.post("/send", async (req, res) => {
  try {
    const { userId, type, title, message } = req.body;

    let notifications;

    if (userId && userId !== "All Users") {
      // Single user notification
      const notification = new Notification({ userId, type, title, message });
      await notification.save();
      notifications = notification;
    } else {
      // Broadcast notification to all users
      const users = await UserModel.find({}, "_id"); // fetch all users
      const data = users.map((u) => ({
        userId: u._id,
        type,
        title,
        message,
      }));
      notifications = await Notification.insertMany(data);
    }

    res.json({ success: true, notifications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});
route.post("/referrals", async (req, res) => {
  try {
    const {
      FullName,
      email,
      phoneNumber,
      ReferralCode,
      Percentage,
      Show,
      Profit,
      Total,
    } = req.body;

    // 🔎 Check if referral code already exists
    const existingReferral = await ReferralModel.findOne({ ReferralCode });
    if (existingReferral) {
      return res.status(400).send({
        success: false,
        message: "Referral code already exists. Please use a unique code.",
      });
    }

    const addNewReferral = await ReferralModel.create({
      FullName,
      email,
      phoneNumber,
      ReferralCode,
      Percentage,
      Show,
      Profit,
      Total,
    });

    res.send({
      success: true,
      message: "New manager added",
      addNewReferral,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({ success: false, message: "Server error" });
  }
});
route.get("/referrals", async (req, res) => {
  try {
    const getReferrals = await ReferralModel.find();
    if (getReferrals) {
      res.send({
        success: true,
        message: getReferrals,
      });
    } else {
      res.send({
        success: false,
        message: "errors getting referrals",
      });
    }
  } catch (error) {
    console.log(error);
  }
});
route.put("/referrals/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const updatedReferral = await ReferralModel.findByIdAndUpdate(
      id,
      { $set: req.body }, // ✅ apply updates from request body
      { new: true, runValidators: true } // ✅ return updated doc & enforce schema rules
    );

    if (updatedReferral) {
      res.send({
        success: true,
        message: "Referral updated successfully",
        updatedReferral,
      });
    } else {
      res.status(404).send({
        success: false,
        message: "Referral not found",
      });
    }
  } catch (error) {
    console.error(error);

    // Handle duplicate ReferralCode case
    if (error.code === 11000 && error.keyPattern?.ReferralCode) {
      return res.status(400).send({
        success: false,
        message: "Referral code already exists. Use a unique code.",
      });
    }

    res.status(500).send({
      success: false,
      message: "Server error while updating referral",
    });
  }
});
route.get("/referrals/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const getSingleManager = await ReferralModel.findById(id);
    if (getSingleManager) {
      res.send({
        success: true,
        message: getSingleManager,
      });
    } else {
      res.send({
        success: false,
        message: "error getting Manager",
      });
    }
  } catch (error) {
    console.log(error);
  }
});
module.exports = route;
