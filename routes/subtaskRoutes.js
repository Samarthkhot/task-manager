const express = require('express');
const router = express.Router({ mergeParams: true });
const subtaskController = require('../controllers/subtaskController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', subtaskController.create);
router.get('/', subtaskController.getAll);
router.put('/:id/toggle', subtaskController.toggleComplete);
router.delete('/:id', subtaskController.delete);

module.exports = router;
