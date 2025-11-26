import grid from 'gridfs-stream';
import mongoose from 'mongoose'

const url = "http://localhost:8000"

let gfs, gridfsBucket;
const conn = mongoose.connection;
conn.once('open', () => {
    // Use the same bucket name that multer-gridfs-storage writes to ('photos')
    gridfsBucket = new mongoose.mongo.GridFSBucket(conn.db, {
        bucketName: 'photos'
    });
    gfs = grid(conn.db, mongoose.mongo);
    gfs.collection('photos');
});


export const uploadImage = async (request, response) => {
    try {
        if (!request.file || !request.file.buffer) {
            return response.status(400).json({ msg: 'File not provided' });
        }

        if (!gridfsBucket) {
            console.error('GridFSBucket not initialized');
            return response.status(500).json({ msg: 'Storage not ready' });
        }

        const filename = `${Date.now()}-blog-${request.file.originalname}`;

        const uploadStream = gridfsBucket.openUploadStream(filename, {
            contentType: request.file.mimetype
        });

        uploadStream.end(request.file.buffer);

        uploadStream.on('error', (err) => {
            console.error('GridFS upload error', err);
            // If an error occurs, respond if headers not sent
            if (!response.headersSent) response.status(500).json({ msg: 'Error uploading file' });
        });

        uploadStream.on('finish', () => {
            const imageUrl = `${url}/file/${filename}`;
            if (!response.headersSent) response.status(200).json({ imageUrl });
        });
    } catch (error) {
        console.error('uploadImage error:', error);
        return response.status(500).json({ msg: 'Server error', error: error.message });
    }
};

export const getImage = async (request, response) => {
    try {
                const file = await gfs.files.findOne({ filename: request.params.filename });
                if (!file || !file._id) {
                    return response.status(404).json({ msg: 'No file found' });
                }

                const downloadStream = gridfsBucket.openDownloadStream(file._id);
                downloadStream.on('error', (err) => {
                    console.error('Download stream error', err);
                    response.status(500).end();
                });
                // pipe GridFS stream to response
                downloadStream.pipe(response);
    } catch (error) {
        return response.status(500).json({msg: error.message})
    }
}