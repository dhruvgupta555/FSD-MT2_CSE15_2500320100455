const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Add to Cart
exports.addToCart = async (req, res) => {
    try {
        const { userId } = req.params;
        const { productId, quantity = 1 } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Invalid product or quantity" });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        let cart = await Cart.findOne({ userId });
        if (!cart) cart = new Cart({ userId, items: [] });

        const item = cart.items.find(
            i => i.productId.toString() === productId
        );

        const newQuantity = item ? item.quantity + quantity : quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        if (item) {
            item.quantity = newQuantity;
        } else {
            cart.items.push({ productId, quantity });
        }

        await cart.save();

        res.status(200).json({ message: "Product added to cart", cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// View Cart
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.params.userId })
            .populate("items.productId");

        res.status(200).json(cart || { userId: req.params.userId, items: [] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Quantity
exports.updateCart = async (req, res) => {
    try {
        const { userId, productId } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be at least 1" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.find(
            i => i.productId.toString() === productId
        );

        if (!item) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        item.quantity = quantity;
        await cart.save();

        res.status(200).json({ message: "Cart updated", cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove Item
exports.removeFromCart = async (req, res) => {
    try {
        const { userId, productId } = req.params;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const oldLength = cart.items.length;
        cart.items = cart.items.filter(
            i => i.productId.toString() !== productId
        );

        if (cart.items.length === oldLength) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        await cart.save();
        res.status(200).json({ message: "Item removed", cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Clear Cart
exports.clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOneAndUpdate(
            { userId: req.params.userId },
            { $set: { items: [] } },
            { new: true }
        );

        res.status(200).json({
            message: "Cart cleared successfully",
            cart
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};