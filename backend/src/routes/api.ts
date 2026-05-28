import { Router } from 'express';
import { register, login } from '../controllers/authController';
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus } from '../controllers/orderController';
import { getReagents, createReagent, updateReagentStock } from '../controllers/reagentController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/auth/register', register);
router.post('/auth/login', login);

router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/products', authenticate, requireAdmin, createProduct);
router.put('/products/:id', authenticate, requireAdmin, updateProduct);
router.delete('/products/:id', authenticate, requireAdmin, deleteProduct);

router.post('/orders', authenticate, createOrder);
router.get('/orders/my', authenticate, getMyOrders);
router.get('/orders', authenticate, requireAdmin, getAllOrders);
router.put('/orders/:id/status', authenticate, requireAdmin, updateOrderStatus);

router.get('/reagents', getReagents);
router.post('/reagents', createReagent);
router.patch('/reagents/:id/stock', updateReagentStock);

export default router;
