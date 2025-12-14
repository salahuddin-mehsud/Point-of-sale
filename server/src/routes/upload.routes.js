import express from 'express';
import {
  uploadImage,
  deleteImage,
  uploadMultipleImages,
} from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { uploadSingle, uploadMultiple, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

router.post(
  '/',
  protect,
  uploadSingle('image'),
  handleUploadError,
  uploadImage
);

router.post(
  '/multiple',
  protect,
  uploadMultiple('images', 10),
  handleUploadError,
  uploadMultipleImages
);

router.delete('/:publicId', protect, deleteImage);

export default router;