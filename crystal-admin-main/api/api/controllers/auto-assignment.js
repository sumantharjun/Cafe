var mongoose = require("mongoose");
var table = mongoose.model("drivers");

// ============================================
// AUTO DRIVER ASSIGNMENT
// ============================================

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return distance;
}

// Auto-assign driver to order based on proximity and availability
module.exports.AutoAssignDriver = function (req, res) {
  const { orderId } = req.body;
  const Booking = mongoose.model("bookings");

  if (!orderId) {
    return res.status(400).json({
      message: "Order ID is required",
      code: 0
    });
  }

  // First, get the order details
  Booking.findById(orderId)
    .exec()
    .then((order) => {
      if (!order) {
        return res.status(404).json({
          message: "Order not found",
          code: 0
        });
      }

      // Check if driver is already assigned
      if (order.assignedDriver) {
        return res.status(400).json({
          message: "Driver is already assigned to this order",
          data: { driverId: order.assignedDriver },
          code: 0
        });
      }

      // Get delivery location from order
      const deliveryLat = order.shipping_address?.latitude;
      const deliveryLng = order.shipping_address?.longitude;

      // Find all available drivers for this vendor
      const vendorId = order.vendor_id;

      table.find({
        vendor_id: vendorId,
        isAvailable: true,
        status: true
      })
      .exec()
      .then((drivers) => {
        if (!drivers || drivers.length === 0) {
          return res.status(404).json({
            message: "No available drivers found. Please assign manually or try again later.",
            code: 0
          });
        }

        let bestDriver = null;
        let shortestDistance = Infinity;

        // Find the closest driver to delivery location
        if (deliveryLat && deliveryLng) {
          drivers.forEach((driver) => {
            // Check if driver has location data
            if (driver.currentLocation?.latitude && driver.currentLocation?.longitude) {
              const distance = calculateDistance(
                driver.currentLocation.latitude,
                driver.currentLocation.longitude,
                deliveryLat,
                deliveryLng
              );

              if (distance < shortestDistance) {
                shortestDistance = distance;
                bestDriver = driver;
              }
            }
          });
        }

        // If no driver has location, just pick the first available one
        if (!bestDriver) {
          bestDriver = drivers[0];
          shortestDistance = null;
        }

        // Assign the best driver to the order
        Booking.findByIdAndUpdate(
          orderId,
          {
            assignedDriver: bestDriver._id,
            driverAssignedAt: new Date(),
            estimatedDeliveryTime: new Date(Date.now() + 45 * 60000) // 45 mins from now
          },
          { new: true }
        )
        .populate('assignedDriver')
        .exec()
        .then((updatedOrder) => {
          // Update driver status
          table.findByIdAndUpdate(
            bestDriver._id,
            {
              isAvailable: false,
              currentOrderId: orderId
            }
          )
          .exec()
          .then(() => {
            const distanceText = shortestDistance && shortestDistance !== Infinity
              ? shortestDistance.toFixed(2) + ' km'
              : 'N/A';

            return res.status(200).json({
              message: "Driver auto-assigned successfully",
              data: {
                order: updatedOrder,
                driver: {
                  id: bestDriver._id,
                  name: bestDriver.name,
                  mobile: bestDriver.mobile,
                  distance: distanceText
                }
              },
              code: 1
            });
          });
        })
        .catch((err) => {
          return res.status(400).json({
            message: "Error assigning driver",
            data: err,
            code: 0
          });
        });
      })
      .catch((err) => {
        return res.status(400).json({
          message: "Error finding available drivers",
          data: err,
          code: 0
        });
      });
    })
    .catch((err) => {
      return res.status(400).json({
        message: "Error finding order",
        data: err,
        code: 0
      });
    });
};

// Mark driver as available (when delivery is complete)
module.exports.MarkDriverAvailable = function (req, res) {
  const { driverId } = req.body;

  if (!driverId) {
    return res.status(400).json({
      message: "Driver ID is required",
      code: 0
    });
  }

  table.findByIdAndUpdate(
    driverId,
    {
      isAvailable: true,
      currentOrderId: null
    },
    { new: true }
  )
  .exec()
  .then((driver) => {
    if (!driver) {
      return res.status(404).json({
        message: "Driver not found",
        code: 0
      });
    }

    return res.status(200).json({
      message: "Driver marked as available",
      data: driver,
      code: 1
    });
  })
  .catch((err) => {
    return res.status(400).json({
      message: "Error updating driver status",
      data: err,
      code: 0
    });
  });
};

// Get driver statistics
module.exports.GetDriverStats = function (req, res) {
  const vendorId = req.decoded.ID;
  const Booking = mongoose.model("bookings");

  Promise.all([
    // Total drivers
    table.countDocuments({ vendor_id: vendorId, status: true }),
    // Available drivers
    table.countDocuments({ vendor_id: vendorId, status: true, isAvailable: true }),
    // Busy drivers
    table.countDocuments({ vendor_id: vendorId, status: true, isAvailable: false }),
    // Active deliveries
    Booking.countDocuments({
      vendor_id: vendorId,
      assignedDriver: { $ne: null },
      BookingStatusByAdmin: { $in: ['Out for Delivery', 'Dispatched'] }
    })
  ])
  .then(([totalDrivers, availableDrivers, busyDrivers, activeDeliveries]) => {
    return res.status(200).json({
      message: "Driver statistics retrieved",
      data: {
        totalDrivers,
        availableDrivers,
        busyDrivers,
        activeDeliveries
      },
      code: 1
    });
  })
  .catch((err) => {
    return res.status(400).json({
      message: "Error retrieving statistics",
      data: err,
      code: 0
    });
  });
};
