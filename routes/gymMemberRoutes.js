
const express = require('express');
const router = express.Router();

const gymMemberController = require('../controllers/gymMemberController');
const { authenticate, authorize } = require('../middlewares/auth');

// Semua route membutuhkan JWT
router.use(authenticate);

// GET
router.get('/', gymMemberController.getAll);
router.get('/:id', gymMemberController.getById);

// CREATE
router.post('/', gymMemberController.create);

// UPDATE
router.put('/:id', gymMemberController.update);

// DELETE hanya untuk admin
router.delete(
  '/:id',
  authorize('admin'),
  gymMemberController.remove
);

module.exports = router;
