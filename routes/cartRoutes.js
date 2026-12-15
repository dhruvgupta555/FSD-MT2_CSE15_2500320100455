const express = require("express");
const router = express.Router();

const {
    addToCart,
    getCart,
    updateCart,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");

router.post("/:userId/items", addToCart);
router.get("/:userId", getCart);
router.put("/:userId/items/:productId", updateCart);
router.delete("/:userId/items/:productId", removeFromCart);
router.delete("/:userId", clearCart);

module.exports = router;