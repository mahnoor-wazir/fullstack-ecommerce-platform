const db = require('../models/dbHelper');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res, next) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      return next(new Error('No order items'));
    }

    // Create the order object
    const order = await db.Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: false,
      isDelivered: false,
      status: 'Pending'
    });

    // Update product stock levels
    for (const item of orderItems) {
      const product = await db.Product.findById(item.product);
      if (product) {
        const newStock = Math.max(0, product.stock - item.quantity);
        await db.Product.findByIdAndUpdate(item.product, { stock: newStock });
      }
    }

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await db.Order.findById(req.params.id);

    if (order) {
      // Manual population of User details if in fallback mode
      const user = await db.User.findById(order.user);
      
      const populatedOrder = {
        ...order,
        user: user ? { _id: user._id, name: user.name, email: user.email } : null
      };

      // Check if user is owner or admin
      if (order.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
        res.status(403);
        return next(new Error('Access Denied: You do not own this order'));
      }

      res.json(populatedOrder);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res, next) => {
  try {
    const order = await db.Order.findById(req.params.id);

    if (order) {
      const updatedOrder = await db.Order.findByIdAndUpdate(req.params.id, {
        isPaid: true,
        paidAt: new Date().toISOString(),
        status: 'Processing',
        paymentResult: {
          id: req.body.id || 'SIM_' + Math.random().toString(36).substring(2, 9),
          status: req.body.status || 'COMPLETED',
          update_time: new Date().toISOString(),
          email_address: req.user.email
        }
      });

      res.json(updatedOrder);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status or mark as delivered
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'Processing', 'Shipped', 'Delivered', 'Cancelled'
    const order = await db.Order.findById(req.params.id);

    if (order) {
      const updates = { status };
      
      if (status === 'Delivered') {
        updates.isDelivered = true;
        updates.deliveredAt = new Date().toISOString();
      }

      const updatedOrder = await db.Order.findByIdAndUpdate(req.params.id, updates);
      res.json(updatedOrder);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await db.Order.find({ user: req.user._id });
    // Sort orders by newest first
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  try {
    const orders = await db.Order.find({});
    
    // Populate user names for admin display
    const users = await db.User.find({});
    const userMap = {};
    users.forEach(u => { userMap[u._id.toString()] = u.name; });

    const populatedOrders = orders.map(o => ({
      ...o,
      userName: userMap[o.user.toString()] || 'Unknown Customer'
    }));

    populatedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(populatedOrders);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  getMyOrders,
  getOrders
};
