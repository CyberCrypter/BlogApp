import multer from 'multer';

    // Use memory storage so the controller can explicitly write files to GridFSBucket.
// This avoids relying on multer-gridfs-storage which can fail with some driver/node versions.
const storage = multer.memoryStorage();

export default multer({ storage });
