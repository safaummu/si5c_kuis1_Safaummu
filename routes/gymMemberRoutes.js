
const express = require('express');
const router = express.Router();

const gymMemberController = require('../controllers/gymMemberController');

router.get('/', gymMemberController.getAll);
router.get('/:id', gymMemberController.getById);
router.post('/', gymMemberController.create);
router.put('/:id', gymMemberController.update);
router.delete('/:id', gymMemberController.remove);

module.exports = router;
