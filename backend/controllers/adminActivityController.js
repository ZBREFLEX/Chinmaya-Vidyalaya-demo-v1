import asyncHandler from '../utils/asyncHandler.js';
import AdminActivity from '../models/AdminActivity.js';
import WebsiteContent from '../models/WebsiteContent.js';
import Staff from '../models/Staff.js';
import Achievement from '../models/Achievement.js';
import Result from '../models/Result.js';
import CampusStory from '../models/CampusStory.js';
import Event from '../models/Event.js';

const getItem = body => {
  const value = body?.title || body?.name || body?.fullName || body?.label || '';
  return typeof value === 'string' ? value.trim().slice(0, 200) : '';
};

export const trackAdminActivity = (section, action) => (req, res, next) => {
  res.once('finish', () => {
    if (res.statusCode < 200 || res.statusCode >= 300) return;
    const item = getItem(req.body);
    AdminActivity.create({ section, action, item, admin: req.admin?._id || null, adminName: req.admin?.name || 'Admin' })
      .catch(error => console.error(`[Admin activity] Could not record ${section} ${action}: ${error.message}`));
  });
  next();
};

export const getAdminActivity = asyncHandler(async (_req, res) => {
  const activities = await AdminActivity.find().sort({ createdAt: -1 }).limit(12).select('section action item adminName createdAt').lean();
  const entries = activities.map(entry => ({ id: String(entry._id), section: entry.section, action: entry.action, item: entry.item, adminName: entry.adminName, createdAt: entry.createdAt }));

  if (entries.length < 12) {
    const [website, staff, achievements, results, stories, events] = await Promise.all([
      WebsiteContent.findOne({ key: 'main' }).select('draftUpdatedAt publishedAt draftUpdatedBy publishedBy').populate('draftUpdatedBy', 'name').populate('publishedBy', 'name').lean(),
      Staff.find().sort({ updatedAt: -1 }).limit(12 - entries.length).select('name createdAt updatedAt').lean(),
      Achievement.find().sort({ updatedAt: -1 }).limit(12 - entries.length).select('title createdAt updatedAt').lean(),
      Result.find().sort({ updatedAt: -1 }).limit(12 - entries.length).select('title createdAt updatedAt').lean(),
      CampusStory.find().sort({ updatedAt: -1 }).limit(12 - entries.length).select('title createdAt updatedAt').lean(),
      Event.find().sort({ updatedAt: -1 }).limit(12 - entries.length).select('title createdAt updatedAt').lean(),
    ]);
    const existingIds = new Set(entries.map(entry => entry.item).filter(Boolean));
    const fallback = [];
    for (const [section, records] of [['Staff', staff], ['Achievement', achievements], ['Result', results], ['Campus story', stories], ['Event', events]]) {
      for (const record of records) {
        if (existingIds.has(record.title || record.name)) continue;
        const date = record.updatedAt || record.createdAt;
        if (date) fallback.push({ id: `${section}-${record._id}`, section, action: 'Recently updated', item: record.title || record.name || '', adminName: '', createdAt: date });
      }
    }
    if (website?.draftUpdatedAt) fallback.push({ id: 'website-draft', section: 'Website content', action: 'Draft saved', item: '', adminName: website.draftUpdatedBy?.name || '', createdAt: website.draftUpdatedAt });
    if (website?.publishedAt) fallback.push({ id: 'website-published', section: 'Website content', action: 'Changes published', item: '', adminName: website.publishedBy?.name || '', createdAt: website.publishedAt });
    fallback.sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
    entries.push(...fallback.slice(0, 12 - entries.length));
  }
  entries.sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  res.json({ success: true, activities: entries.slice(0, 12) });
});
