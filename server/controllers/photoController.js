const mongoose = require('mongoose');
const Photo = require('../models/Photo');

// 1. Upload a new photo from system file
const uploadPhoto = async (req, res) => {
  try {
    const { userId, title, description } = req.body;

    // Check if a file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: "Please upload an image file." });
    }

    if (!userId) {
      return res.status(400).json({ message: "userId is required." });
    }

    // Validate that the userId is a correct MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId format. Must be a valid 24-character MongoDB ObjectId." });
    }

    const photoUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    const newPhoto = new Photo({
      userId,
      photoUrl,
      title: title || req.file.originalname,
      description: description || ''
    });

    await newPhoto.save();
    res.status(201).json({ message: "Photo uploaded successfully!", photo: newPhoto });
  } catch (error) {
    console.error("Error uploading photo:", error);
    res.status(500).json({ message: "Server error during photo upload" });
  }
};

// 2. View Gallery (Get all photos for a specific user)
const getUserPhotos = async (req, res) => {
  try {
    // Finds all photos matching the userId and sorts them by newest first
    const photos = await Photo.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).json(photos);
  } catch (error) {
    console.error("Error fetching photos:", error);
    res.status(500).json({ message: "Server error while fetching photos" });
  }
};

// 3. View Single Photo (Lightbox view)
const getPhotoById = async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) {
      return res.status(404).json({ message: "Photo not found" });
    }
    res.status(200).json(photo);
  } catch (error) {
    console.error("Error fetching photo:", error);
    res.status(500).json({ message: "Server error while fetching photo" });
  }
};

// 4. Edit Photo Details (Update title or description)
const updatePhoto = async (req, res) => {
  try {
    const { title, description } = req.body;
    
    const photo = await Photo.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true } // This tells Mongoose to return the newly updated document
    );
    
    if (!photo) {
      return res.status(404).json({ message: "Photo not found" });
    }
    res.status(200).json({ message: "Photo updated successfully", photo });
  } catch (error) {
    console.error("Error updating photo:", error);
    res.status(500).json({ message: "Server error while updating photo" });
  }
};

// 5. Delete Photo
const deletePhoto = async (req, res) => {
  try {
    const photo = await Photo.findByIdAndDelete(req.params.id);
    if (!photo) {
      return res.status(404).json({ message: "Photo not found" });
    }
    res.status(200).json({ message: "Photo deleted successfully" });
  } catch (error) {
    console.error("Error deleting photo:", error);
    res.status(500).json({ message: "Server error while deleting photo" });
  }
};

module.exports = { 
  uploadPhoto, 
  getUserPhotos, 
  getPhotoById, 
  updatePhoto, 
  deletePhoto 
};