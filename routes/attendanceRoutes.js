const express = require('express');
const router = express.Router();

const attendanceController = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate);
router.get('/mine', authorize('member'), attendanceController.getMine);
router.post('/', authorize('member'), attendanceController.requestAttendance);
router.get('/', authorize('owner'), attendanceController.getAll);
router.patch('/:id', authorize('owner'), attendanceController.review);

module.exports = router;
