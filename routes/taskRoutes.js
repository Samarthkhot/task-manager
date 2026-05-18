const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const tagController = require('../controllers/tagController');
const authMiddleware = require('../middleware/auth');
const commentRoutes = require('./commentRoutes');
const subtaskRoutes = require('./subtaskRoutes');

router.post('/', authMiddleware, taskController.createTask);
router.get('/', authMiddleware, taskController.getTasks);
router.get('/:id', authMiddleware, taskController.getTaskById);
router.put('/:id', authMiddleware, taskController.updateTask);
router.delete('/:id', authMiddleware, taskController.deleteTask);

router.get('/:taskId/tags', authMiddleware, tagController.getByTask);
router.post('/:taskId/tags', authMiddleware, tagController.attach);
router.delete('/:taskId/tags/:tagId', authMiddleware, tagController.detach);

router.use('/:taskId/comments', commentRoutes);
router.use('/:taskId/subtasks', subtaskRoutes);

module.exports = router;