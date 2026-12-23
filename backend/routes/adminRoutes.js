import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadSingle, uploadSingleMedia, uploadSinglePdf, handleUploadErrors } from '../middleware/uploadMiddleware.js';
import { uploadImage, uploadWebsiteMedia, uploadCbsePdf, uploadAdmissionPdf, deleteWebsiteMedia } from '../controllers/uploadController.js';
import { getAdminStaff, getAdminStaffById, createStaff, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { getAdminAchievements, getAdminAchievementById, createAchievement, updateAchievement, deleteAchievement } from '../controllers/achievementController.js';
import { getAdminResults, getAdminResultById, createResult, updateResult, deleteResult } from '../controllers/resultController.js';
import { getAdminCampusStories, getAdminCampusStoryById, createCampusStory, updateCampusStory, deleteCampusStory } from '../controllers/campusStoryController.js';
import { getAdminEvents, getAdminEventById, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js';
import { getAdminWebsiteContent, saveWebsiteDraft, publishWebsiteDraft, deleteCbseWebsiteDocument } from '../controllers/websiteContentController.js';
import { getAdminActivity, trackAdminActivity } from '../controllers/adminActivityController.js';

const router = Router();

// All admin routes require a valid JWT
router.use(protect);

// ─── Image Upload ────────────────────────────────────────────────────────────
router.post('/uploads/images', uploadSingle, handleUploadErrors, uploadImage);
router.post('/uploads/media', uploadSingleMedia, handleUploadErrors, uploadWebsiteMedia);
router.post('/uploads/cbse-pdfs', uploadSinglePdf, handleUploadErrors, uploadCbsePdf);
router.post('/uploads/admission-pdfs', uploadSinglePdf, handleUploadErrors, uploadAdmissionPdf);
router.delete('/uploads/media', deleteWebsiteMedia);
router.get('/website-content', getAdminWebsiteContent);
router.get('/activity', getAdminActivity);
router.put('/website-content/draft', trackAdminActivity('Website content', 'Draft saved'), saveWebsiteDraft);
router.post('/website-content/publish', trackAdminActivity('Website content', 'Changes published'), publishWebsiteDraft);
router.delete('/website-content/cbse-documents', deleteCbseWebsiteDocument);

// ─── Staff ───────────────────────────────────────────────────────────────────
router.route('/staff').get(getAdminStaff).post(trackAdminActivity('Staff', 'Added'), createStaff);
router.route('/staff/:id').get(getAdminStaffById).put(trackAdminActivity('Staff', 'Updated'), updateStaff).delete(trackAdminActivity('Staff', 'Deleted'), deleteStaff);

// ─── Achievements ─────────────────────────────────────────────────────────────
router.route('/achievements').get(getAdminAchievements).post(trackAdminActivity('Achievement', 'Added'), createAchievement);
router.route('/achievements/:id').get(getAdminAchievementById).put(trackAdminActivity('Achievement', 'Updated'), updateAchievement).delete(trackAdminActivity('Achievement', 'Deleted'), deleteAchievement);

// ─── Results ─────────────────────────────────────────────────────────────────
router.route('/results').get(getAdminResults).post(trackAdminActivity('Result', 'Added'), createResult);
router.route('/results/:id').get(getAdminResultById).put(trackAdminActivity('Result', 'Updated'), updateResult).delete(trackAdminActivity('Result', 'Deleted'), deleteResult);

// ─── Campus Stories ──────────────────────────────────────────────────────────
router.route('/campus-stories').get(getAdminCampusStories).post(trackAdminActivity('Campus story', 'Added'), createCampusStory);
router.route('/campus-stories/:id').get(getAdminCampusStoryById).put(trackAdminActivity('Campus story', 'Updated'), updateCampusStory).delete(trackAdminActivity('Campus story', 'Deleted'), deleteCampusStory);

// ─── Events ──────────────────────────────────────────────────────────────────
router.route('/events').get(getAdminEvents).post(trackAdminActivity('Event', 'Added'), createEvent);
router.route('/events/:id').get(getAdminEventById).put(trackAdminActivity('Event', 'Updated'), updateEvent).delete(trackAdminActivity('Event', 'Deleted'), deleteEvent);

export default router;
