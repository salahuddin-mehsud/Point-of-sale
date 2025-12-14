import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

// @desc    Upload image to Cloudinary
// @route   POST /api/v1/upload
// @access  Private
export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }
    
    // Check file size
    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'File size cannot be larger than 5MB',
      });
    }
    
    // Upload to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer, req.body.folder || 'inventory_pos');
    
    res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete image from Cloudinary
// @route   DELETE /api/v1/upload/:publicId
// @access  Private
export const deleteImage = async (req, res, next) => {
  try {
    const { publicId } = req.params;
    
    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide publicId',
      });
    }
    
    const result = await deleteFromCloudinary(publicId);
    
    if (result.result === 'ok') {
      res.status(200).json({
        success: true,
        message: 'Image deleted successfully',
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to delete image',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Upload multiple images
// @route   POST /api/v1/upload/multiple
// @access  Private
export const uploadMultipleImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload files',
      });
    }
    
    // Limit number of files
    if (req.files.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'Cannot upload more than 10 files at once',
      });
    }
    
    const uploadPromises = req.files.map(file => 
      uploadToCloudinary(file.buffer, req.body.folder || 'inventory_pos')
    );
    
    const results = await Promise.all(uploadPromises);
    
    const uploadedImages = results.map(result => ({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    }));
    
    res.status(200).json({
      success: true,
      count: uploadedImages.length,
      data: uploadedImages,
    });
  } catch (error) {
    next(error);
  }
};