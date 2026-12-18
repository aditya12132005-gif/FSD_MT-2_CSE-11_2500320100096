const express = require('express');
const router = express.Router();
const {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');

router.route('/').post(createRoom).get(getAllRooms);
router.route('/:id').get(getRoomById).put(updateRoom).delete(deleteRoom);

module.exports = router;
