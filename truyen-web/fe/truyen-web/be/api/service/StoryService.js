// api/services/StoryService.js
module.exports = {
  findAll: async () => {
    const stories = await Story.find();
    return stories;
  },
  
  findWithFilters: async (options) => {
    const { page = 1, limit = 12, keyword, categories, status, sortBy = 'createdAt', userId } = options;
    const skip = (page - 1) * limit;
    
    let query = {};
    
    if (keyword && keyword.trim()) {
      query.title = { contains: keyword.trim(), caseInsensitive: true };
    }
    
    if (status) {
      query.status = status;
    }
    
    let allStoriesMatched = await Story.find(query);
    
    if (categories && categories.length > 0) {
      allStoriesMatched = allStoriesMatched.filter(story => {
        if (!story.categories || story.categories.length === 0) return false;
        return categories.every(cat => 
          story.categories.some(storyCat => 
            storyCat.toLowerCase() === cat.toLowerCase()
          )
        );
      });
    }
    
    switch (sortBy) {
      case 'views':
        allStoriesMatched.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case 'title':
        allStoriesMatched.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'rating':
        allStoriesMatched.sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0));
        break;
      case 'createdAt':
      default:
        allStoriesMatched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }
    
    const total = allStoriesMatched.length;
    const stories = allStoriesMatched.slice(skip, skip + limit);
    
    if (userId) {
      for (let story of stories) {
        const userRating = await Rating.findOne({
          storyId: story.id,
          userId: userId
        });
        story.userRating = userRating ? userRating.value : null;
      }
    }
    
    return {
      stories,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    };
  },
  
  findOne: async (storyId, isEdit = false, userId = null) => {
    const story = await Story.findOne({ id: storyId });
    if (!story) return null;
    
    const chapters = await Chapter.find({ story: story.slug }).sort('chapterNumber ASC');
    story.chapters = chapters;
    
    if (!isEdit) {
      await Story.updateOne({ id: storyId }).set({ views: story.views + 1 });
    }
    
    if (userId) {
      const userRating = await Rating.findOne({
        storyId: storyId,
        userId: userId
      });
      story.userRating = userRating ? userRating.value : null;
    }
    
    return story;
  },
  
  findBySlug: async (slug, userId = null) => {
    const story = await Story.findOne({ slug: slug });
    if (!story) return null;
    
    const chapters = await Chapter.find({ story: story.slug }).sort('chapterNumber ASC');
    story.chapters = chapters;
    
    if (userId) {
      const userRating = await Rating.findOne({
        storyId: story.id,
        userId: userId
      });
      story.userRating = userRating ? userRating.value : null;
    }
    
    return story;
  },
  
  rateStory: async (storyId, userId, value) => {
    const story = await Story.findOne({ id: storyId });
    if (!story) {
      throw new Error('Story not found');
    }
    
    if (value < 1 || value > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    
    const existingRating = await Rating.findOne({
      storyId: storyId,
      userId: userId
    });
    
    if (existingRating) {
      await Rating.updateOne({ id: existingRating.id }).set({ value: value, updatedAt: Date.now() });
    } else {
      await Rating.create({
        storyId: storyId,
        userId: userId,
        value: value
      });
    }
    
    const allRatings = await Rating.find({ storyId: storyId });
    const totalRatings = allRatings.length;
    const sumRatings = allRatings.reduce((sum, r) => sum + r.value, 0);
    const avgRating = sumRatings / totalRatings;
    
    await Story.updateOne({ id: storyId }).set({
      ratingAvg: Math.round(avgRating * 10) / 10,
      ratingCount: totalRatings
    });
    
    return {
      ratingAvg: Math.round(avgRating * 10) / 10,
      ratingCount: totalRatings,
      userRating: value
    };
  },
  
  getUserRating: async (storyId, userId) => {
    if (!userId) return null;
    const rating = await Rating.findOne({ storyId: storyId, userId: userId });
    return rating ? rating.value : null;
  },
  
  readChapter: async (chapterId, userId = null) => {
    const chapter = await Chapter.findOne({ id: chapterId });
    if (!chapter) return null;
    
    if (userId) {
      const story = await Story.findOne({ slug: chapter.story });
      if (story) {
        const existing = await History.findOne({
          user: userId,
          story: chapter.story,
          chapter: chapterId
        });
        
        if (!existing) {
          await History.create({
            user: userId,
            story: chapter.story,
            chapter: chapterId,
            chapterNumber: chapter.chapterNumber,
            lastReadAt: Date.now()
          });
        } else {
          await History.updateOne({ id: existing.id }).set({
            lastReadAt: Date.now()
          });
        }
      }
    }
    
    return chapter;
  },
  
  // ===== SỬA: Thêm author =====
  create: async (data) => {
    const { title, slug, description, coverImage, categories, author } = data;
    
    const existing = await Story.findOne({ slug });
    if (existing) {
      throw new Error('Slug already exists');
    }
    
    const story = await Story.create({
      title,
      slug,
      author: author,
      description: description || '',
      coverImage: coverImage || '',
      categories: categories || [],
      status: 'approved',
      views: 0,
      ratingAvg: 0,
      ratingCount: 0
    }).fetch();
    
    return story;
  },
  
  // ===== SỬA: Chỉ admin hoặc author mới được update =====
  update: async (storyId, data, currentUser) => {
    const story = await Story.findOne({ id: storyId });
    if (!story) {
      throw new Error('Story not found');
    }
    
    // Kiểm tra quyền: chỉ admin hoặc author mới được sửa
    if (currentUser.role !== 'admin' && story.author !== currentUser.id) {
      throw new Error('Forbidden');
    }
    
    const updated = await Story.updateOne({ id: storyId }).set(data).fetch();
    return updated;
  },
  
  // ===== SỬA: Chỉ admin hoặc author mới được xóa =====
  delete: async (storyId, currentUser) => {
    const story = await Story.findOne({ id: storyId });
    if (!story) return false;
    
    // Kiểm tra quyền: chỉ admin hoặc author mới được xóa
    if (currentUser.role !== 'admin' && story.author !== currentUser.id) {
      throw new Error('Forbidden');
    }
    
    await Chapter.destroy({ story: story.slug });
    await Rating.destroy({ storyId: storyId });
    await Story.destroyOne({ id: storyId });
    
    return true;
  },
  
  getForEdit: async (storyId) => {
    const story = await Story.findOne({ id: storyId });
    return story;
  },
  
  getCategories: async () => {
    const stories = await Story.find();
    const categorySet = new Set();
    
    stories.forEach(story => {
      if (story.categories && Array.isArray(story.categories)) {
        story.categories.forEach(cat => {
          if (cat && typeof cat === 'string') {
            categorySet.add(cat);
          }
        });
      }
    });
    
    const categories = Array.from(categorySet).sort();
    
    if (categories.length === 0) {
      return ['Hành động', 'Phiêu lưu', 'Hài hước', 'Lãng mạn', 'Kinh dị', 'Huyền bí'];
    }
    
    return categories;
  },
  
  // ===== SỬA: Thêm kiểm tra quyền =====
  createChapter: async (data, currentUser) => {
    const { story: storySlug, chapterNumber, title, content } = data;
    
    const story = await Story.findOne({ slug: storySlug });
    if (!story) {
      throw new Error('Story not found');
    }
    
    // Kiểm tra quyền: chỉ admin hoặc author mới được thêm chapter
    if (currentUser.role !== 'admin' && story.author !== currentUser.id) {
      throw new Error('Forbidden');
    }
    
    const existing = await Chapter.findOne({ story: storySlug, chapterNumber });
    if (existing) {
      throw new Error(`Chapter ${chapterNumber} already exists`);
    }
    
    const chapter = await Chapter.create({
      story: storySlug,
      chapterNumber,
      title: title || `Chương ${chapterNumber}`,
      content,
      views: 0
    }).fetch();
    
    return chapter;
  },
  
  // ===== SỬA: Thêm kiểm tra quyền =====
  updateChapter: async (chapterId, data, currentUser) => {
    const chapter = await Chapter.findOne({ id: chapterId });
    if (!chapter) {
      throw new Error('Chapter not found');
    }
    
    const story = await Story.findOne({ slug: chapter.story });
    
    // Kiểm tra quyền: chỉ admin hoặc author mới được sửa
    if (currentUser.role !== 'admin' && story.author !== currentUser.id) {
      throw new Error('Forbidden');
    }
    
    const updated = await Chapter.updateOne({ id: chapterId }).set(data).fetch();
    return updated;
  },
  
  // ===== SỬA: Thêm kiểm tra quyền =====
  deleteChapter: async (chapterId, currentUser) => {
    const chapter = await Chapter.findOne({ id: chapterId });
    if (!chapter) {
      throw new Error('Chapter not found');
    }
    
    const story = await Story.findOne({ slug: chapter.story });
    
    // Kiểm tra quyền: chỉ admin hoặc author mới được xóa
    if (currentUser.role !== 'admin' && story.author !== currentUser.id) {
      throw new Error('Forbidden');
    }
    
    await Chapter.destroyOne({ id: chapterId });
    return true;
  }
};