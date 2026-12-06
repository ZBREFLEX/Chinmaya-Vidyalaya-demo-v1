import { Router } from 'express';
import { getPublicStaff } from '../controllers/staffController.js';
import { getPublicAchievements } from '../controllers/achievementController.js';
import { getPublicResults } from '../controllers/resultController.js';
import { getPublicCampusStories } from '../controllers/campusStoryController.js';
import { getPublicEvents } from '../controllers/eventController.js';

const router = Router();

router.get('/staff', getPublicStaff);
router.get('/achievements', getPublicAchievements);
router.get('/results', getPublicResults);
router.get('/campus-stories', getPublicCampusStories);
router.get('/events', getPublicEvents);

export default router;
