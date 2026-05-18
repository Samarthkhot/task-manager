const express = require('express');
const router = express.Router({ mergeParams: true });
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', commentController.create);
router.get('/', commentController.getAll);
router.delete('/:id', commentController.delete);

module.exports = router;
