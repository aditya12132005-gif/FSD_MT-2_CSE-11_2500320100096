const express = require('express');
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByCustomer,
  cancelBooking,
} = require('../controllers/bookingController');

router.route('/').post(createBooking).get(getAllBookings);
router.get('/customer/:customerId', getBookingsByCustomer);
router.put('/:id/cancel', cancelBooking);
router.get('/:id', getBookingById);

module.exports = router;
