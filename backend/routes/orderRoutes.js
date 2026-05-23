const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder, updateOrderToPaid } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createOrder);
router.get('/myorders', getMyOrders);
router.get('/:id', getOrder);
router.put('/:id/pay', updateOrderToPaid);

module.exports = router;
