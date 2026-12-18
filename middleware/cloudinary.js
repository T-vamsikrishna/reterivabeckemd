const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

const cloudinaryConfig = [
  process.env.CLOUDINARY_CLOUD_NAME,
  process.env.CLOUDINARY_API_KEY,
  process.env.CLOUDINARY_API_SECRET
];
const hasCloudinaryConfig = cloudinaryConfig.every(Boolean);
const hasPartialCloudinaryConfig = cloudinaryConfig.some(Boolean) && !hasCloudinaryConfig;

if (hasPartialCloudinaryConfig) {
  throw new Error('Set all three Cloudinary environment variables or leave all three unset');
}

const uploadDirectory = path.resolve(
  process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads')
);
let storage;

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'college_lost_found',
      allowed_formats: ['jpg', 'png', 'jpeg']
    }
  });
} else {
  fs.mkdirSync(uploadDirectory, { recursive: true });
  storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${crypto.randomBytes(16).toString('hex')}${extension}`);
    }
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const validJpeg = file.mimetype === 'image/jpeg' && ['.jpg', '.jpeg'].includes(extension);
    const validPng = file.mimetype === 'image/png' && extension === '.png';

    if (validJpeg || validPng) {
      return callback(null, true);
    }

    const error = new Error('Only JPG, JPEG, and PNG images are supported');
    error.status = 400;
    callback(error);
  }
});

const uploadImage = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: error.message });
    }

    if (error.status === 400) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  });
};

const getImageUrl = (req, file) => {
  if (!file) return undefined;
  if (hasCloudinaryConfig) return file.path;

  return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
};

module.exports = { uploadImage, getImageUrl, uploadDirectory };
