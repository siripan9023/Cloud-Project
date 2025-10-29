const { S3Client } = require('@aws-sdk/client-s3');
const multer = require('multer');
const multerS3 = require('multer-s3');
const path = require('path');
require('dotenv').config();

// สร้าง S3 client object
// SDK จะดึงสิทธิ์จาก IAM Role ของ EC2 มาใช้เองโดยอัตโนมัติ
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
  }
});

const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.S3_BUCKET_NAME,
    acl: 'public-read', // ตั้งค่าให้ไฟล์ที่อัปโหลดเป็นสาธารณะทันที
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      // สร้างชื่อไฟล์ที่ไม่ซ้ำกัน
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const fileExtension = path.extname(file.originalname);
      let folder = '';

      if (file.fieldname === 'coverArt') {
        folder = 'covers/';
      } else if (file.fieldname === 'songFile') {
        folder = 'songs/';
      }
      
      cb(null, folder + file.fieldname + '-' + uniqueSuffix + fileExtension);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'coverArt') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('ไม่ใช่ไฟล์รูปภาพ! กรุณาอัปโหลดไฟล์รูปภาพ'), false);
      }
    } else if (file.fieldname === 'songFile') {
      if (file.mimetype.startsWith('audio/')) {
        cb(null, true);
      } else {
        cb(new Error('ไม่ใช่ไฟล์เสียง! กรุณาอัปโหลดไฟล์เสียง'), false);
      }
    } else {
      cb(new Error('Field ของไฟล์ไม่ถูกต้อง'), false);
    }
  },
  limits: {
    fileSize: 1024 * 1024 * 20 // 20 MB
  }
});

module.exports = upload;
