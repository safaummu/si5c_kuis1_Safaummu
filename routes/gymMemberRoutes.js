
const express = require('express');
const router = express.Router();

const gymMemberController = require('../controllers/gymMemberController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate);
router.get('/', authorize('owner', 'member'), gymMemberController.getAll);
router.get('/:id', authorize('owner'), gymMemberController.getById);
router.post('/', authorize('owner'), gymMemberController.create);
router.put('/:id', authorize('owner'), gymMemberController.update);
router.delete('/:id', authorize('owner'), gymMemberController.remove);

module.exports = router;
