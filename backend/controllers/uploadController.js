
const cloudinary = require("../config/cloudinary");

const uploadBanner = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image to upload.",
      });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(503).json({
        message: "Image upload is not configured. Please configure Cloudinary.",
      });
    }

    const imageUrl = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "event-management/banners",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result.secure_url);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    return res.status(200).json({
      message: "Banner uploaded successfully.",
      imageUrl,
    });
  } catch (error) {
    console.error("Banner upload error:", error.message);

    return res.status(500).json({
      message: "Failed to upload banner image.",
      error: error.message,
    });
  }
};

module.exports = {
  uploadBanner,
};
