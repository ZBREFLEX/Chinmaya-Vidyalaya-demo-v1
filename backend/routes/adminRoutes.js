import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadSingle, uploadSingleMedia, uploadSinglePdf, handleUploadErrors } from '../middleware/uploadMiddleware.js';
import { uploadImage, uploadWebsiteMedia, uploadCbsePdf, deleteWebsiteMedia } from '../controllers/uploadController.js';
import { getAdminStaff, getAdminStaffById, createStaff, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { getAdminAchievements, getAdminAchievementById, createAchievement, updateAchievement, deleteAchievement } from '../controllers/achievementController.js';
import { getAdminResults, getAdminResultById, createResult, updateResult, deleteResult } from '../controllers/resultController.js';
import { getAdminCampusStories, getAdminCampusStoryById, createCampusStory, updateCampusStory, deleteCampusStory } from '../controllers/campusStoryController.js';
import { getAdminEvents, getAdminEventById, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js';
import { getAdminWebsiteContent, saveWebsiteDraft, publishWebsiteDraft, deleteCbseWebsiteDocument } from '../controllers/websiteContentController.js';

const router = Router();

// All admin routes require a valid JWT
router.use(protect);

// ─── Image Upload ────────────────────────────────────────────────────────────
router.post('/uploads/images', uploadSingle, handleUploadErrors, uploadImage);
router.post('/uploads/media', uploadSingleMedia, handleUploadErrors, uploadWebsiteMedia);
router.post('/uploads/cbse-pdfs', uploadSinglePdf, handleUploadErrors, uploadCbsePdf);
router.delete('/uploads/media', deleteWebsiteMedia);
router.get('/website-content', getAdminWebsiteContent);
router.put('/website-content/draft', saveWebsiteDraft);
router.post('/website-content/publish', publishWebsiteDraft);
router.delete('/website-content/cbse-documents', deleteCbseWebsiteDocument);

// ─── Staff ───────────────────────────────────────────────────────────────────
router.route('/staff').get(getAdminStaff).post(createStaff);
router.route('/staff/:id').get(getAdminStaffById).put(updateStaff).delete(deleteStaff);

// ─── Achievements ─────────────────────────────────────────────────────────────
router.route('/achievements').get(getAdminAchievements).post(createAchievement);
router.route('/achievements/:id').get(getAdminAchievementById).put(updateAchievement).delete(deleteAchievement);

// ─── Results ─────────────────────────────────────────────────────────────────
router.route('/results').get(getAdminResults).post(createResult);
router.route('/results/:id').get(getAdminResultById).put(updateResult).delete(deleteResult);

// ─── Campus Stories ──────────────────────────────────────────────────────────
router.route('/campus-stories').get(getAdminCampusStories).post(createCampusStory);
router.route('/campus-stories/:id').get(getAdminCampusStoryById).put(updateCampusStory).delete(deleteCampusStory);

// ─── Events ──────────────────────────────────────────────────────────────────
router.route('/events').get(getAdminEvents).post(createEvent);
router.route('/events/:id').get(getAdminEventById).put(updateEvent).delete(deleteEvent);

export default router;
