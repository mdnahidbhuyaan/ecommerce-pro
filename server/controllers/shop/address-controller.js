const Address = require("../../models/Address");


const addAddress = async (req, res) => {
  try {
    const { address, city, pincode, phone, notes } = req.body;

    const userId = req.user.id;

    if (!address || !city || !pincode || !phone) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing!",
      });
    }

    const newlyCreatedAddress = new Address({
      userId,
      address,
      city,
      pincode,
      phone,
      notes: notes || "",
    });

    await newlyCreatedAddress.save();

    return res.status(201).json({
      success: true,
      message: "Address added successfully!",
      data: newlyCreatedAddress,
    });
  } catch (error) {
    console.log("Add Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while adding address!",
    });
  }
};


const fetchAllAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    const addressList = await Address.find({ userId });

    return res.status(200).json({
      success: true,
      data: addressList,
    });
  } catch (error) {
    console.log("Fetch Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses!",
    });
  }
};

const editAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const userId = req.user.id;
    const formData = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Address id is required!",
      });
    }

    const address = await Address.findOneAndUpdate(
      {
        _id: addressId,
        userId,
      },
      formData,
      {
       returnDocument: "after",
        runValidators: true,
      },
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Address updated successfully!",
      data: address,
    });
  } catch (error) {
    console.log("Edit Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update address!",
    });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const userId = req.user.id;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Address id is required!",
      });
    }

    const address = await Address.findOneAndDelete({
      _id: addressId,
      userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully!",
    });
  } catch (error) {
    console.log("Delete Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete address!",
    });
  }
};

module.exports = { addAddress, editAddress, fetchAllAddress, deleteAddress };