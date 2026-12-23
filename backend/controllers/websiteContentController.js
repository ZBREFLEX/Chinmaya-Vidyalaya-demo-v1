import asyncHandler from '../utils/asyncHandler.js';
import WebsiteContent from '../models/WebsiteContent.js';
import Event from '../models/Event.js';
import CampusStory from '../models/CampusStory.js';
import { deleteCbsePdfFromCloudinary, deleteAdmissionsPdfFromCloudinary } from '../utils/cloudinaryDelete.js';
import { deleteWebsiteMediaByUrls, websiteMediaPublicIdFromUrl } from '../utils/cloudinaryDelete.js';

const SINGLETON_KEY = 'main';
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isSafeHttpsUrl = value => {
  try { const url = new URL(value); return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password; }
  catch { return false; }
};
const isImageContentId = id => id === 'hero_image' || id === 'kindergarten_image' || id === 'approach_image' || id === 'achievement_feature_image' || id === 'about_image' || id === 'about_principal_image' || id === 'footer_logo' || /^campus_gallery_(discover|play|create)$/.test(id) || /^event\.[a-zA-Z0-9:_-]+\.image$/.test(id) || /^about\.milestone\.\d+\.image$/.test(id) || /^about_staff_[a-zA-Z0-9_-]+_image$/.test(id) || /^about_uniform_[a-zA-Z0-9_-]+_image$/.test(id);
const isRemovableHomeImageId = id => ['kindergarten_image', 'approach_image', 'achievement_feature_image', 'about_image', 'about_principal_image'].includes(id) || /^campus_gallery_(discover|play|create)$/.test(id) || /^about\.milestone\.\d+\.image$/.test(id) || /^about_staff_[a-zA-Z0-9_-]+_image$/.test(id) || /^about_uniform_[a-zA-Z0-9_-]+_image$/.test(id);
const isEventPosterId = id => /^event\.[a-zA-Z0-9:_-]+\.image$/.test(id);
const isHeroButtonId = id => id === 'hero_enquiry_button' || id === 'hero_admission_button';
const isEnquiryModalTextId = id => /^enquiry_modal_(eyebrow|title|description|parent_label|phone_label|student_label|class_label|note|submit_button)$/.test(id);
const isEnquiryModalListId = id => id === 'enquiry_modal_classes';
const isEventMediaListId = id => /^event\.[a-zA-Z0-9:_-]+\.media$/.test(id);
const isEventTextId = id => /^event\.[a-zA-Z0-9:_-]+\.(heading|category|title|venue|date|time|description)$/.test(id);
const isEventButtonId = id => /^event\.[a-zA-Z0-9:_-]+\.registration$/.test(id);
const isAchievementTextId = id => /^achievement\.\d+\.(title|detail)$/.test(id);
const isAchievementImageId = id => /^achievement\.\d+\.image$/.test(id);
const isVisualPageTextId = id => /^visual\.page\.[a-z0-9-]+\.text\.\d+$/.test(id);
const isVisualPageButtonId = id => /^visual\.page\.[a-z0-9-]+\.button\.\d+$/.test(id);
const isVisualPageImageId = id => /^visual\.page\.[a-z0-9-]+\.image\.\d+$/.test(id);
const isCampusLifeTextId = id => /^campus\.life\.text\.[a-z0-9-]+$/.test(id);
const isCampusLifeButtonId = id => /^campus\.life\.button\.[a-z0-9-]+$/.test(id);
const campusMediaUrls = stories => (Array.isArray(stories) ? stories : []).flatMap(story => [...(Array.isArray(story?.images) ? story.images : []), ...(Array.isArray(story?.videos) ? story.videos : [])]).filter(media => media?.storageType === 'cloudinary' && typeof media.url === 'string').map(media => media.url);
const websiteContentMediaUrls = content => [...new Set([
  ...campusMediaUrls(content?.campus_life_stories),
  ...Object.entries(content || {}).filter(([id, image]) => isVisualPageImageId(id) && typeof image?.src === 'string' && websiteMediaPublicIdFromUrl(image.src)).map(([, image]) => image.src),
])];

function validateContent(content) {
  if (!isPlainObject(content) || Object.keys(content).length > 5000) return 'Content must be an object with no more than 5000 elements.';
  for (const [id, value] of Object.entries(content)) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,119}$/.test(id)) return 'An element has an invalid identifier.';
    if (id === 'social_links') {
      const fields = ['facebook', 'instagram', 'youtube', 'linkedin'];
      if (!isPlainObject(value) || Object.keys(value).length !== fields.length || fields.some(field => typeof value[field] !== 'string' || value[field].length > 500 || (value[field] && !isSafeHttpsUrl(value[field])))) return 'Social links must include valid HTTPS URLs for Facebook, Instagram, YouTube and LinkedIn.';
      continue;
    }
    if (id === 'site_contact_details') {
      const fields = ['email', 'whatsappNumber', 'schoolPhone'];
      if (!isPlainObject(value) || Object.keys(value).some(field => !fields.includes(field)) || fields.some(field => typeof value[field] !== 'string' || !value[field].trim() || value[field].length > 100) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) || !/^\+?[0-9\s().-]{7,25}$/.test(value.whatsappNumber) || !/^\+?[0-9\s().-]{7,25}$/.test(value.schoolPhone)) return 'Contact details must include a valid email address and phone numbers.';
      continue;
    }
    if (id === 'hero_heading' || isVisualPageTextId(id) || isCampusLifeTextId(id)) {
      if (typeof value !== 'string' || value.length > (id === 'hero_heading' ? 300 : 10000)) return `Text for ${id} is invalid or too long.`;
      continue;
    }
    if (isCampusLifeButtonId(id)) {
      if (!isPlainObject(value) || Object.keys(value).some(field => !['text', 'href'].includes(field)) || typeof value.text !== 'string' || value.text.length > 1000 || typeof value.href !== 'string' || value.href.length > 1000 || !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value.href)) return `Button content for ${id} is invalid.`;
      continue;
    }
    if (id === 'events_enabled') {
      if (typeof value !== 'boolean') return 'The Events section toggle must be on or off.';
      continue;
    }
    if (id === 'home_achievements') {
      const isValidAchievement = item => {
        if (!isPlainObject(item)) return false;
        if (Object.keys(item).some(field => !['src', 'alt', 'title', 'detail'].includes(field))) return false;
        if (['src', 'alt', 'title', 'detail'].some(field => typeof item[field] !== 'string' || item[field].length > (field === 'src' ? 10000 : 1000))) return false;
        if (!item.src) return true;
        return /^(https?:\/\/)/i.test(item.src) || (item.src.startsWith('/') && !item.src.startsWith('//'));
      };
      if (!Array.isArray(value) || value.length > 20 || value.some(item => !isValidAchievement(item))) return 'Achievements must be a list of up to 20 items with safe image URLs and text.';
      continue;
    }
    if (id === 'academic_combinations') {
      const validStreams = ['Science', 'Commerce', 'Humanities'];
      if (!Array.isArray(value) || value.length > 100 || value.some(item => !isPlainObject(item) || Object.keys(item).some(field => !['id', 'stream', 'number', 'subjects'].includes(field)) || typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || !validStreams.includes(item.stream) || !Number.isInteger(item.number) || item.number < 1 || item.number > 100 || !Array.isArray(item.subjects) || item.subjects.length < 1 || item.subjects.length > 20 || item.subjects.some(subject => typeof subject !== 'string' || !subject.trim() || subject.length > 100) || new Set(item.subjects).size !== item.subjects.length) || new Set(value.map(item => item?.id)).size !== value.length) return 'Subject combinations must include a stream and one or more unique subject names.';
      continue;
    }
    if (id === 'academic_resources') {
      const validStreams = ['', 'Science', 'Commerce', 'Humanities'];
      const validClasses = ['', '6', '7', '8', '9', '10', '11', '12'];
      const isValidResource = item => {
        if (!isPlainObject(item) || Object.keys(item).some(field => !['id', 'class', 'stream', 'year', 'title', 'kind', 'url', 'unavailable'].includes(field))) return false;
        if (typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)) return false;
        if (typeof item.class !== 'string' || !validClasses.includes(item.class) || typeof item.stream !== 'string' || !validStreams.includes(item.stream)) return false;
        if (typeof item.year !== 'string' || item.year.length > 40 || typeof item.title !== 'string' || item.title.length > 300) return false;
        if (!['folder', 'document'].includes(item.kind) || typeof item.url !== 'string' || item.url.length > 2000 || typeof item.unavailable !== 'boolean') return false;
        return !item.url || /^https?:\/\//i.test(item.url);
      };
      if (!Array.isArray(value) || value.length > 100 || value.some(item => !isValidResource(item)) || new Set(value.map(item => item.id)).size !== value.length) return 'Student resources must be a list of up to 100 items with valid titles, classes, types and safe URLs.';
      continue;
    }
    if (id === 'academic_results') {
      const validCategories = ['class-x', 'science', 'commerce', 'humanities'];
      const isValidResult = item => {
        if (!isPlainObject(item) || Object.keys(item).some(field => !['id', 'category', 'year', 'name', 'percentage'].includes(field))) return false;
        if (typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || !validCategories.includes(item.category)) return false;
        if (typeof item.year !== 'string' || item.year.length > 40 || typeof item.name !== 'string' || item.name.length > 200) return false;
        if (typeof item.percentage !== 'string' || item.percentage.length > 6) return false;
        return item.percentage === '' || (/^\d{1,3}(\.\d{1,2})?$/.test(item.percentage) && Number(item.percentage) <= 100);
      };
      if (!Array.isArray(value) || value.length > 500 || value.some(item => !isValidResult(item)) || new Set(value.map(item => item.id)).size !== value.length) return 'Results must contain up to 500 records with a valid group, year, name and percentage.';
      continue;
    }
    if (id === 'cbse_documents') {
      const validSections = ['disclosure', 'affiliation', 'accreditation', 'declarations', 'text-books', 'transfer-certificate'];
      const isValidDocument = item => {
        if (!isPlainObject(item) || Object.keys(item).some(field => !['id', 'section', 'number', 'title', 'category', 'fileName', 'fileUrl', 'downloadName', 'fileSize', 'description', 'publicId'].includes(field))) return false;
        if (typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.id) || !validSections.includes(item.section)) return false;
        if (!Number.isInteger(item.number) || item.number < 1 || item.number > 500) return false;
        if (['title', 'category', 'fileName', 'downloadName', 'fileSize', 'description'].some(field => typeof item[field] !== 'string' || item[field].length > (field === 'description' ? 3000 : 500))) return false;
        if (typeof item.fileUrl !== 'string' || item.fileUrl.length > 2000) return false;
        if (item.publicId !== undefined && (typeof item.publicId !== 'string' || item.publicId.length > 240 || (item.publicId && !/^(?:chinmaya\/cbse-documents\/)+[a-zA-Z0-9_-]+\.pdf$/.test(item.publicId)))) return false;
        return !item.fileUrl || /^(https?:\/\/|\/[^/])/i.test(item.fileUrl);
      };
      const keyFor = item => `${item.section}:${item.id}`;
      if (!Array.isArray(value) || value.length > 200 || value.some(item => !isValidDocument(item)) || new Set(value.map(keyFor)).size !== value.length) return 'CBSE documents must be a list of up to 200 records with safe URLs and valid details.';
      continue;
    }
    if (id === 'admission_documents') {
      const validDocument = item => isPlainObject(item) && Object.keys(item).every(field => ['id', 'title', 'description', 'url', 'fileName', 'publicId'].includes(field)) && typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(item.id) && typeof item.title === 'string' && item.title.trim().length > 0 && item.title.length <= 300 && typeof item.description === 'string' && item.description.length <= 1000 && typeof item.url === 'string' && item.url.length <= 2000 && typeof item.fileName === 'string' && item.fileName.length <= 300 && (item.publicId === undefined || (typeof item.publicId === 'string' && item.publicId.length <= 260 && (!item.publicId || /^chinmaya\/admissions-documents\/[a-zA-Z0-9_-]+\.pdf$/.test(item.publicId)))) && (!item.url || /^(https?:\/\/|\/[^/])/i.test(item.url));
      if (!Array.isArray(value) || value.length > 50 || value.some(item => !validDocument(item)) || new Set(value.map(item => item.id)).size !== value.length) return 'Admission forms must contain up to 50 uniquely identified PDFs with safe URLs and valid titles.';
      continue;
    }
    if (id === 'admission_prospectus') {
      const item = value;
      if (!isPlainObject(item) || Object.keys(item).some(field => !['id', 'title', 'description', 'url', 'fileName', 'publicId'].includes(field)) || item.id !== 'admission-prospectus' || typeof item.title !== 'string' || !item.title.trim() || item.title.length > 300 || typeof item.description !== 'string' || item.description.length > 1000 || typeof item.url !== 'string' || item.url.length > 2000 || typeof item.fileName !== 'string' || item.fileName.length > 300 || (item.publicId !== undefined && (typeof item.publicId !== 'string' || item.publicId.length > 260 || (item.publicId && !/^chinmaya\/admissions-documents\/[a-zA-Z0-9_-]+\.pdf$/.test(item.publicId)))) || (item.url && !/^(https?:\/\/|\/[^/])/i.test(item.url))) return 'The Admissions prospectus must have a title and a safe PDF URL.';
      continue;
    }
    if (id === 'campus_life_stories') {
      const validImage = image => isPlainObject(image) && Object.keys(image).every(field => ['id', 'src', 'url', 'publicId', 'storageType', 'preview', 'thumbnail', 'width', 'height', 'previewWidth', 'thumbnailWidth', 'alt', 'altText', 'caption'].includes(field)) && ['src', 'url', 'preview', 'thumbnail', 'alt', 'altText', 'caption', 'publicId', 'id', 'storageType'].every(field => image[field] === undefined || (typeof image[field] === 'string' && image[field].length <= (['alt', 'altText', 'caption'].includes(field) ? 1000 : 10000))) && ['src', 'url', 'preview', 'thumbnail'].every(field => !image[field] || /^(https?:\/\/)/i.test(image[field]) || (image[field].startsWith('/') && !image[field].startsWith('//')));
      const validVideo = video => isPlainObject(video) && Object.keys(video).every(field => ['id', 'url', 'title', 'thumbnail', 'type', 'storageType', 'publicId', 'verified', 'sources'].includes(field)) && typeof video.id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(video.id) && typeof video.url === 'string' && video.url.length <= 2000 && (/^https?:\/\//i.test(video.url) || (video.url.startsWith('/') && !video.url.startsWith('//'))) && typeof video.title === 'string' && video.title.length <= 300 && (video.thumbnail === undefined || (typeof video.thumbnail === 'string' && video.thumbnail.length <= 2000 && (/^https?:\/\//i.test(video.thumbnail) || (video.thumbnail.startsWith('/') && !video.thumbnail.startsWith('//'))))) && (video.type === undefined || ['youtube', 'file'].includes(video.type)) && (video.storageType === undefined || video.storageType === 'cloudinary') && (video.publicId === undefined || (typeof video.publicId === 'string' && video.publicId.length <= 240 && (!video.publicId || /^chinmaya\/website\/[a-zA-Z0-9_-]+$/.test(video.publicId)))) && (video.verified === undefined || (typeof video.verified === 'string' && video.verified.length <= 1000)) && (video.sources === undefined || (Array.isArray(video.sources) && video.sources.length <= 100));
      const validStory = item => isPlainObject(item) && Object.keys(item).every(field => ['id', 'slug', 'title', 'originalTitle', 'category', 'categories', 'body', 'dateText', 'years', 'themes', 'aliases', 'excerpt', 'images', 'gallery', 'videos'].includes(field)) && typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(item.id) && ['title', 'originalTitle', 'category', 'body', 'dateText', 'excerpt'].every(field => typeof item[field] === 'string' && item[field].length <= (field === 'body' ? 30000 : 3000)) && Array.isArray(item.categories) && item.categories.length <= 20 && item.categories.every(value => typeof value === 'string' && value.length <= 100) && Array.isArray(item.years) && item.years.length <= 20 && item.years.every(value => typeof value === 'string' && value.length <= 20) && Array.isArray(item.themes) && item.themes.length <= 20 && item.themes.every(value => typeof value === 'string' && value.length <= 100) && Array.isArray(item.aliases) && item.aliases.length <= 30 && item.aliases.every(value => typeof value === 'string' && value.length <= 200) && Array.isArray(item.images) && item.images.length <= 100 && item.images.every(validImage) && (item.videos === undefined || (Array.isArray(item.videos) && item.videos.length <= 30 && item.videos.every(validVideo))) && typeof item.gallery === 'boolean';
      if (!Array.isArray(value) || value.length > 250 || value.some(item => !validStory(item)) || new Set(value.map(item => item.id)).size !== value.length) return 'Campus Life stories must have unique IDs, valid text and safe image URLs.';
      continue;
    }
    if (id === 'campus_life_page') {
      const textFields = ['openingEyebrow','openingHeading','openingDescription','heroNote','groupsEyebrow','groupsTitle','groupsDescription','clubsEyebrow','clubsTitle','clubsDescription','clubsLink','munEyebrow','munTitle','munDescription','munLink','munNote','munArchiveLink','archiveEyebrow','archiveTitle','archiveDescription','galleryEyebrow','galleryTitle','galleryDescription','closingEyebrow','closingTitle','closingDescription','closingButton'];
      if (!isPlainObject(value) || Object.keys(value).some(field => !textFields.includes(field) && field !== 'heroCaptions' && field !== 'themes') || textFields.some(field => typeof value[field] !== 'string' || value[field].length > 3000) || !Array.isArray(value.heroCaptions) || value.heroCaptions.length !== 3 || value.heroCaptions.some(text => typeof text !== 'string' || text.length > 300) || !Array.isArray(value.themes) || value.themes.length !== 3 || value.themes.some(theme => !isPlainObject(theme) || Object.keys(theme).some(field => !['label','title','description'].includes(field)) || ['label','title','description'].some(field => typeof theme[field] !== 'string' || theme[field].length > 1000))) return 'Campus Life page sections must contain valid text for the opening, themes, student groups, CVMUN, archive, gallery and closing.';
      continue;
    }
    if (isAchievementTextId(id)) {
      if (typeof value !== 'string' || value.length > 1000) return `Text for ${id} is invalid or too long.`;
      continue;
    }
    if (isAchievementImageId(id)) {
      if (!isPlainObject(value) || Object.keys(value).some(field => !['src', 'alt'].includes(field)) || typeof value.src !== 'string' || value.src.length > 10000 || typeof value.alt !== 'string' || value.alt.length > 300 || (value.src && !(/^(https?:\/\/)/i.test(value.src) || (value.src.startsWith('/') && !value.src.startsWith('//'))))) return `Image content for ${id} is invalid.`;
      continue;
    }
    if (isEnquiryModalTextId(id)) {
      if (typeof value !== 'string' || value.length > 1000) return `Text for ${id} must be under 1000 characters.`;
      continue;
    }
    if (isEnquiryModalListId(id)) {
      if (!Array.isArray(value) || value.length < 1 || value.length > 30 || value.some(option => typeof option !== 'string' || !option.trim() || option.length > 80) || new Set(value).size !== value.length) return 'Class options must be a list of 1 to 30 unique labels, each under 80 characters.';
      continue;
    }
    if (isEventMediaListId(id)) {
      if (!Array.isArray(value) || value.length > 30 || value.some(item => !isPlainObject(item) || !['image', 'video'].includes(item.type) || Object.keys(item).some(field => !['type', 'src', 'alt'].includes(field)) || typeof item.src !== 'string' || item.src.length > 10000 || !( /^(https?:\/\/)/i.test(item.src) || (item.src.startsWith('/') && !item.src.startsWith('//')) ) || typeof item.alt !== 'string' || item.alt.length > 300)) return `Media for ${id} must be a list of up to 30 safe image or video files.`;
      continue;
    }
    if (isEventTextId(id)) {
      if (typeof value !== 'string' || value.length > 2000) return `Text for ${id} must be under 2000 characters.`;
      continue;
    }
    if (isEventButtonId(id)) {
      if (!isPlainObject(value) || Object.keys(value).some(field => !['text', 'href'].includes(field)) || typeof value.text !== 'string' || value.text.length > 300 || typeof value.href !== 'string' || value.href.length > 1000 || !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value.href)) return `Registration link for ${id} is invalid.`;
      continue;
    }
    if (isVisualPageButtonId(id)) {
      if (!isPlainObject(value) || Object.keys(value).some(field => !['text', 'href'].includes(field)) || typeof value.text !== 'string' || value.text.length > 1000 || typeof value.href !== 'string' || value.href.length > 1000 || !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value.href)) return `Button content for ${id} is invalid.`;
      continue;
    }
    if (isHeroButtonId(id)) {
      if (!isPlainObject(value) || Object.keys(value).some(field => !['text', 'href'].includes(field)) || typeof value.text !== 'string' || value.text.length > 120 || typeof value.href !== 'string' || value.href.length > 1000 || !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value.href)) return `Button content for ${id} is invalid.`;
      continue;
    }
    if (!isImageContentId(id) && !isVisualPageImageId(id)) return `Editing is not enabled for ${id}.`;
    if (!isPlainObject(value) || JSON.stringify(value).length > 20000) return `Image content for ${id} is invalid or too large.`;
    if (isVisualPageImageId(id) && id.startsWith('visual.page.incampus.image.') && value.deleted === true && Object.keys(value).every(field => field === 'deleted' || field === 'alt') && (value.alt === undefined || (typeof value.alt === 'string' && value.alt.length <= 300))) continue;
    for (const [field, fieldValue] of Object.entries(value)) {
      if (!['src', 'alt'].includes(field) || typeof fieldValue !== 'string' || fieldValue.length > 10000) {
        return `Content field ${field} for ${id} is invalid.`;
      }
      if (field === 'src' && fieldValue !== '' && !(/^(https?:\/\/)/i.test(fieldValue) || (fieldValue.startsWith('/') && !fieldValue.startsWith('//')))) return `The image for ${id} must use a safe image URL.`;
      if (field === 'src' && fieldValue === '' && !isEventPosterId(id) && !isRemovableHomeImageId(id)) return `The image for ${id} must use a safe image URL.`;
    }
  }
  return null;
}

export const getPublishedWebsiteContent = asyncHandler(async (_req, res) => {
  const document = await WebsiteContent.findOne({ key: SINGLETON_KEY }).lean();
  res.json({ success: true, content: document?.published || {} });
});

export const getAdminWebsiteContent = asyncHandler(async (_req, res) => {
  const document = await WebsiteContent.findOne({ key: SINGLETON_KEY }).lean();
  res.json({ success: true, draft: document?.draft || {}, published: document?.published || {}, draftUpdatedAt: document?.draftUpdatedAt || null, publishedAt: document?.publishedAt || null });
});

export const saveWebsiteDraft = asyncHandler(async (req, res) => {
  const error = validateContent(req.body?.content);
  if (error) return res.status(400).json({ success: false, message: error });
  const existing = await WebsiteContent.findOne({ key: SINGLETON_KEY }).lean();
  const nextPdfIds = new Set((req.body.content.cbse_documents || []).map(document => document.publicId).filter(Boolean));
  const pendingDeletes = new Set(existing?.cbsePdfPendingDeletes || []);
  for (const document of [...(existing?.published?.cbse_documents || []), ...(existing?.draft?.cbse_documents || [])]) {
    if (document.publicId && !nextPdfIds.has(document.publicId)) pendingDeletes.add(document.publicId);
  }
  const nextAdmissionPdfIds = new Set((req.body.content.admission_documents || []).map(item => item.publicId).filter(Boolean));
  if (req.body.content.admission_prospectus?.publicId) nextAdmissionPdfIds.add(req.body.content.admission_prospectus.publicId);
  const admissionPdfPendingDeletes = new Set(existing?.admissionPdfPendingDeletes || []);
  for (const item of [...(existing?.published?.admission_documents || []), ...(existing?.draft?.admission_documents || []), existing?.published?.admission_prospectus, existing?.draft?.admission_prospectus].filter(Boolean)) if (item.publicId && !nextAdmissionPdfIds.has(item.publicId)) admissionPdfPendingDeletes.add(item.publicId);
  const websiteMediaPendingDeletes = new Set(existing?.websiteMediaPendingDeletes || []);
  const nextWebsiteMediaUrls = new Set(websiteContentMediaUrls(req.body.content));
  for (const url of [...websiteContentMediaUrls(existing?.published), ...websiteContentMediaUrls(existing?.draft)]) if (!nextWebsiteMediaUrls.has(url)) websiteMediaPendingDeletes.add(url);
  const document = await WebsiteContent.findOneAndUpdate(
    { key: SINGLETON_KEY },
    { $set: { draft: req.body.content, draftUpdatedAt: new Date(), draftUpdatedBy: req.admin._id, cbsePdfPendingDeletes: [...pendingDeletes], admissionPdfPendingDeletes: [...admissionPdfPendingDeletes], websiteMediaPendingDeletes: [...websiteMediaPendingDeletes] } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  );
  res.json({ success: true, message: 'Draft saved.', draft: document.draft, draftUpdatedAt: document.draftUpdatedAt });
});

export const deleteCbseWebsiteDocument = asyncHandler(async (req, res) => {
  const { section, id, publicId, documents } = req.body || {};
  const sections = ['disclosure', 'affiliation', 'accreditation', 'declarations', 'text-books', 'transfer-certificate'];
  if (!sections.includes(section) || typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) {
    return res.status(400).json({ success: false, message: 'Choose a valid CBSE document to delete.' });
  }
  const error = validateContent({ cbse_documents: documents });
  if (error) return res.status(400).json({ success: false, message: error });
  if (documents.some(item => item.section === section && item.id === id)) {
    return res.status(400).json({ success: false, message: 'The selected document is still in the list.' });
  }
  if (publicId && (typeof publicId !== 'string' || !/^(?:chinmaya\/cbse-documents\/)+[a-zA-Z0-9_-]+\.pdf$/.test(publicId))) {
    return res.status(400).json({ success: false, message: 'The selected PDF is not an owned CBSE Cloudinary file.' });
  }

  const document = await WebsiteContent.findOne({ key: SINGLETON_KEY }) || new WebsiteContent({ key: SINGLETON_KEY });
  const previousDocuments = [...(document.published?.cbse_documents || []), ...(document.draft?.cbse_documents || [])];
  const candidates = new Set(document.cbsePdfPendingDeletes || []);
  if (publicId) candidates.add(publicId);
  for (const item of previousDocuments) if (item.section === section && item.id === id && item.publicId) candidates.add(item.publicId);
  const retainedIds = new Set(documents.map(item => item.publicId).filter(Boolean));
  const toDelete = [...candidates].filter(assetId => !retainedIds.has(assetId));
  const nextDraft = { ...(document.draft || {}), cbse_documents: documents };
  const nextPublished = { ...(document.published || {}), cbse_documents: documents };
  document.draft = nextDraft;
  document.published = nextPublished;
  document.draftUpdatedAt = new Date();
  document.draftUpdatedBy = req.admin._id;
  document.publishedAt = new Date();
  document.publishedBy = req.admin._id;
  document.cbsePdfPendingDeletes = toDelete;
  await document.save();

  const cleanup = await Promise.all(toDelete.map(async assetId => {
    try { return { ...(await deleteCbsePdfFromCloudinary(assetId)), failed: false }; }
    catch (reason) { console.error(`[CBSE PDF cleanup] ${assetId}: ${reason.message}`); return { publicId: assetId, failed: true }; }
  }));
  document.cbsePdfPendingDeletes = cleanup.filter(result => result.failed).map(result => result.publicId);
  await document.save();
  res.json({
    success: true,
    message: 'CBSE document removed.',
    draft: document.draft,
    published: document.published,
    cloudinaryDeleted: cleanup.filter(result => !result.failed && result.deleted).length,
    cloudinaryCleanupPending: document.cbsePdfPendingDeletes.length,
  });
});

export const publishWebsiteDraft = asyncHandler(async (req, res) => {
  const document = await WebsiteContent.findOne({ key: SINGLETON_KEY });
  if (!document) return res.status(404).json({ success: false, message: 'Save a draft before publishing.' });
  const nextPublished = document.draft || {};
  const retainedPdfIds = new Set((nextPublished.cbse_documents || []).map(item => item.publicId).filter(Boolean));
  const deletionCandidates = new Set(document.cbsePdfPendingDeletes || []);
  for (const item of document.published?.cbse_documents || []) if (item.publicId && !retainedPdfIds.has(item.publicId)) deletionCandidates.add(item.publicId);
  document.published = nextPublished;
  document.publishedAt = new Date();
  document.publishedBy = req.admin._id;
  await document.save();
  const pending = [...deletionCandidates].filter(publicId => !retainedPdfIds.has(publicId));
  const cleanup = await Promise.all(pending.map(async publicId => {
    try { await deleteCbsePdfFromCloudinary(publicId); return { publicId, deleted: true }; }
    catch (error) { console.error(`[CBSE PDF cleanup] ${publicId}: ${error.message}`); return { publicId, deleted: false }; }
  }));
  document.cbsePdfPendingDeletes = cleanup.filter(result => !result.deleted).map(result => result.publicId);
  const retainedAdmissionPdfIds = new Set((nextPublished.admission_documents || []).map(item => item.publicId).filter(Boolean));
  if (nextPublished.admission_prospectus?.publicId) retainedAdmissionPdfIds.add(nextPublished.admission_prospectus.publicId);
  const admissionCandidates = new Set(document.admissionPdfPendingDeletes || []);
  for (const item of document.published?.admission_documents || []) if (item.publicId && !retainedAdmissionPdfIds.has(item.publicId)) admissionCandidates.add(item.publicId);
  if (document.published?.admission_prospectus?.publicId && !retainedAdmissionPdfIds.has(document.published.admission_prospectus.publicId)) admissionCandidates.add(document.published.admission_prospectus.publicId);
  const admissionCleanup = await Promise.all([...admissionCandidates].filter(publicId => !retainedAdmissionPdfIds.has(publicId)).map(async publicId => {
    try { await deleteAdmissionsPdfFromCloudinary(publicId); return { publicId, deleted: true }; }
    catch (error) { console.error(`[Admissions PDF cleanup] ${publicId}: ${error.message}`); return { publicId, deleted: false }; }
  }));
  document.admissionPdfPendingDeletes = admissionCleanup.filter(item => !item.deleted).map(item => item.publicId);
  const retainedStoryImages = new Set(websiteContentMediaUrls(nextPublished));
  const publishedContentJson = JSON.stringify(nextPublished);
  const mediaPending = new Set(document.websiteMediaPendingDeletes || []);
  for (const url of websiteContentMediaUrls(document.published)) if (!retainedStoryImages.has(url)) mediaPending.add(url);
  const [events, campusStories] = await Promise.all([
    Event.find({ isPublished: true }).select('images.url images.preview images.thumbnail images.publicId').lean(),
    CampusStory.find({ isPublished: true }).select('images.url images.preview images.thumbnail images.publicId').lean(),
  ]);
  const retainedDatabaseAssets = new Set([...events, ...campusStories].flatMap(item => (item.images || []).flatMap(image => [image.publicId, image.url, image.preview, image.thumbnail].map(value => value?.includes('://') ? websiteMediaPublicIdFromUrl(value) : value).filter(Boolean))));
  const mediaCleanup = await deleteWebsiteMediaByUrls([...mediaPending].filter(url => !publishedContentJson.includes(url) && !retainedDatabaseAssets.has(websiteMediaPublicIdFromUrl(url))));
  document.websiteMediaPendingDeletes = [...new Set(mediaCleanup.filter(result => result.failed).map(result => result.url))];
  await document.save();
  res.json({ success: true, message: 'Website changes published.', publishedAt: document.publishedAt, cbsePdfsDeleted: cleanup.filter(result => result.deleted).length, cloudinaryCleanupPending: document.cbsePdfPendingDeletes.length, admissionPdfsDeleted: admissionCleanup.filter(result => result.deleted).length, admissionPdfCleanupPending: document.admissionPdfPendingDeletes.length, campusPhotosDeleted: mediaCleanup.filter(result => result.deleted).length, campusPhotoCleanupPending: document.websiteMediaPendingDeletes.length });
});
