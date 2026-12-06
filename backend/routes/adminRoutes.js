import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadSingle, handleUploadErrors } from '../middleware/uploadMiddleware.js';
import { uploadImage } from '../controllers/uploadController.js';
import { getAdminStaff, getAdminStaffById, createStaff, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { getAdminAchievements, getAdminAchievementById, createAchievement, updateAchievement, deleteAchievement } from '../controllers/achievementController.js';
import { getAdminResults, getAdminResultById, createResult, updateResult, deleteResult } from '../controllers/resultController.js';
import { getAdminCampusStories, getAdminCampusStoryById, createCampusStory, updateCampusStory, deleteCampusStory } from '../controllers/campusStoryController.js';
import { getAdminEvents, getAdminEventById, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js';

const router = Router();

// All admin routes require a valid JWT
router.use(protect);

// ─── Image Upload ────────────────────────────────────────────────────────────
router.post('/uploads/images', uploadSingle, handleUploadErrors, uploadImage);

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
