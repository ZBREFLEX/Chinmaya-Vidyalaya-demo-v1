import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Allowlisted folder names for each module. The client passes a module name;
// the backend maps it to the correct folder. Arbitrary paths are rejected.
export const CLOUDINARY_FOLDERS = {
  achievements: 'chinmaya/achievements',
  results: 'chinmaya/results',
  'campus-stories': 'chinmaya/campus-stories',
  events: 'chinmaya/event-gallery',
  website: 'chinmaya/website',
  'cbse-documents': 'chinmaya/cbse-documents',
  'admissions-documents': 'chinmaya/admissions-documents',
};

export const ALLOWED_MODULES = Object.keys(CLOUDINARY_FOLDERS);
export const CHINMAYA_FOLDER_PREFIX = 'chinmaya/';

export default cloudinary;
