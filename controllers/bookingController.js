const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');

const createBooking = async (req, res, next) => {
  try {
    const {
      customerId,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
    } = req.body;

    if (!customerId || !roomId || !checkInDate || !checkOutDate || numberOfGuests === undefined) {
      const error = new Error(
        'customerId, roomId, checkInDate, checkOutDate, and numberOfGuests are required'
      );
      error.statusCode = 400;
      return next(error);
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      const error = new Error('Customer not found');
      error.statusCode = 404;
      return next(error);
    }

    const room = await Room.findById(roomId);
    if (!room) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      return next(error);
    }

    if (room.status !== 'Available') {
      const error = new Error('Room is currently under maintenance and not available');
      error.statusCode = 400;
      return next(error);
    }

    if (numberOfGuests < 1) {
      const error = new Error('Number of guests must be at least 1');
      error.statusCode = 400;
      return next(error);
    }

    if (numberOfGuests > room.capacity) {
      const error = new Error(
        `Number of guests (${numberOfGuests}) exceeds room capacity (${room.capacity})`
      );
      error.statusCode = 400;
      return next(error);
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      const error = new Error('Invalid check-in or check-out date');
      error.statusCode = 400;
      return next(error);
    }

    if (checkOut <= checkIn) {
      const error = new Error('Check-out date must be after check-in date');
      error.statusCode = 400;
      return next(error);
    }

    const conflictingBooking = await Booking.findOne({
      roomId,
      bookingStatus: 'Confirmed',
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });

    if (conflictingBooking) {
      const error = new Error('Room is already booked for the selected dates');
      error.statusCode = 409;
      return next(error);
    }

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customerId')
      .populate('roomId');

    res.status(201).json({
      success: true,
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('customerId')
      .populate('roomId')
      .sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId')
      .populate('roomId');

    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const getBookingsByCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.customerId);
    if (!customer) {
      const error = new Error('Customer not found');
      error.statusCode = 404;
      return next(error);
    }

    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate('customerId')
      .populate('roomId')
      .sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.bookingStatus === 'Cancelled') {
      const error = new Error('Booking is already cancelled');
      error.statusCode = 400;
      return next(error);
    }

    booking.bookingStatus = 'Cancelled';
    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customerId')
      .populate('roomId');

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByCustomer,
  cancelBooking,
};
