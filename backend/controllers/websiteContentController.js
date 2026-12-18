import asyncHandler from '../utils/asyncHandler.js';
import WebsiteContent from '../models/WebsiteContent.js';

const SINGLETON_KEY = 'main';
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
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

function validateContent(content) {
  if (!isPlainObject(content) || Object.keys(content).length > 5000) return 'Content must be an object with no more than 5000 elements.';
  for (const [id, value] of Object.entries(content)) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,119}$/.test(id)) return 'An element has an invalid identifier.';
    if (id === 'hero_heading' || isVisualPageTextId(id)) {
      if (typeof value !== 'string' || value.length > (id === 'hero_heading' ? 300 : 10000)) return `Text for ${id} is invalid or too long.`;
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
  const document = await WebsiteContent.findOneAndUpdate(
    { key: SINGLETON_KEY },
    { $set: { draft: req.body.content, draftUpdatedAt: new Date(), draftUpdatedBy: req.admin._id } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  );
  res.json({ success: true, message: 'Draft saved.', draft: document.draft, draftUpdatedAt: document.draftUpdatedAt });
});

export const publishWebsiteDraft = asyncHandler(async (req, res) => {
  const document = await WebsiteContent.findOne({ key: SINGLETON_KEY });
  if (!document) return res.status(404).json({ success: false, message: 'Save a draft before publishing.' });
  document.published = document.draft || {};
  document.publishedAt = new Date();
  document.publishedBy = req.admin._id;
  await document.save();
  res.json({ success: true, message: 'Website changes published.', publishedAt: document.publishedAt });
});
