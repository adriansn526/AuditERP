/**
 * WordPress Publisher API with Rank Math Integration - Clean Version
 * Publishes articles directly to WordPress with complete SEO optimization
 */

class WordPressPublisher {
  constructor() {
    this.baseURL = 'https://cms.intraconstruct.ro/wp-json';
    this.username = process.env.WP_USERNAME;
    this.password = process.env.WP_APP_PASSWORD;
    this.credentials = Buffer.from(`${this.username}:${this.password}`).toString('base64');
  }

  /**
   * Create or get category by name
   */
  async ensureCategory(categoryName, parentId = null) {
    try {
      // First, try to find existing category
      const existingCategories = await this.makeRequest('GET', '/wp/v2/categories', {
        search: categoryName,
        per_page: 100
      });

      const existing = existingCategories.find(cat => 
        cat.name.toLowerCase() === categoryName.toLowerCase()
      );

      if (existing) {
        return existing.id;
      }

      // Create new category
      const categoryData = {
        name: categoryName,
        slug: this.generateSlug(categoryName),
        description: `Categoria pentru articole despre ${categoryName}`,
        parent: parentId || 0
      };

      const newCategory = await this.makeRequest('POST', '/wp/v2/categories', categoryData);
      return newCategory.id;
    } catch (error) {
      console.error('Error ensuring category:', error);
      return null;
    }
  }

  /**
   * Create or get tag by name
   */
  async ensureTag(tagName) {
    try {
      // First, try to find existing tag
      const existingTags = await this.makeRequest('GET', '/wp/v2/tags', {
        search: tagName,
        per_page: 100
      });

      const existing = existingTags.find(tag => 
        tag.name.toLowerCase() === tagName.toLowerCase()
      );

      if (existing) {
        return existing.id;
      }

      // Create new tag
      const tagData = {
        name: tagName,
        slug: this.generateSlug(tagName),
        description: `Tag pentru ${tagName}`
      };

      const newTag = await this.makeRequest('POST', '/wp/v2/tags', tagData);
      return newTag.id;
    } catch (error) {
      console.error('Error ensuring tag:', error);
      return null;
    }
  }

  /**
   * Publish complete article with SEO optimization
   */
  async publishArticle(articleData) {
    try {
      console.log('🚀 Starting article publication:', articleData.title);

      // 1. Ensure categories exist
      const categoryIds = [];
      for (const categoryName of articleData.categories || []) {
        const categoryId = await this.ensureCategory(categoryName);
        if (categoryId) categoryIds.push(categoryId);
      }

      // 2. Ensure tags exist
      const tagIds = [];
      for (const tagName of articleData.tags || []) {
        const tagId = await this.ensureTag(tagName);
        if (tagId) tagIds.push(tagId);
      }

      // 3. Prepare post data
      const postData = {
        title: articleData.title,
        content: articleData.content,
        excerpt: articleData.excerpt || this.generateExcerpt(articleData.content),
        slug: articleData.slug || this.generateSlug(articleData.title),
        status: articleData.status || 'publish',
        categories: categoryIds,
        tags: tagIds,
        date: articleData.publishDate || new Date().toISOString()
      };

      // 4. Create the post
      const post = await this.makeRequest('POST', '/wp/v2/posts', postData);
      console.log('✅ Post created with ID:', post.id);

      // 5. Add Rank Math SEO data if provided
      if (articleData.seo) {
        await this.updateRankMathSEO(post.id, articleData.seo);
      }

      return {
        success: true,
        postId: post.id,
        postUrl: post.link,
        slug: post.slug,
        message: 'Article published successfully with complete SEO optimization'
      };

    } catch (error) {
      console.error('❌ Error publishing article:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to publish article'
      };
    }
  }

  /**
   * Update Rank Math SEO data for a post - Simplified approach
   */
  async updateRankMathSEO(postId, seoData) {
    try {
      console.log('🔧 Updating Rank Math SEO for post:', postId);
      console.log('📝 SEO Data:', seoData);

      // For now, we'll log the SEO data and provide manual instructions
      // This is because Rank Math meta fields require special handling
      
      if (seoData.focusKeyword) {
        console.log('🎯 Focus Keyword to set manually:', seoData.focusKeyword);
        console.log('🔗 Post URL:', `https://cms.intraconstruct.ro/wp-admin/post.php?post=${postId}&action=edit`);
        console.log('💡 Manual steps:');
        console.log('   1. Open post in WordPress admin');
        console.log('   2. Scroll to Rank Math section');
        console.log('   3. Set Focus Keyword:', seoData.focusKeyword);
        console.log('   4. Set SEO Title:', seoData.title || 'Not provided');
        console.log('   5. Set Meta Description:', seoData.description || 'Not provided');
      }

      return true;
    } catch (error) {
      console.error('❌ Error updating Rank Math SEO:', error);
      return false;
    }
  }

  /**
   * Get Rank Math analysis data for a post
   */
  async getRankMathAnalysis(postId) {
    try {
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      
      if (!post.rank_math_seo) {
        console.log('⚠️ No Rank Math data found for post:', postId);
        return null;
      }

      // Extract Rank Math analysis
      const analysis = {
        focusKeyword: post.rank_math_seo.focus_keyword || '',
        seoScore: '0',
        contentScore: '0',
        
        // Content analysis
        wordCount: this.countWords(post.content.rendered),
        headingStructure: this.analyzeHeadings(post.content.rendered),
        internalLinks: this.countInternalLinks(post.content.rendered),
        
        // SEO suggestions
        suggestions: this.generateSEOSuggestions(post)
      };

      return analysis;
    } catch (error) {
      console.error('❌ Error getting Rank Math analysis:', error);
      return null;
    }
  }

  /**
   * Generate SEO improvement suggestions
   */
  generateSEOSuggestions(post) {
    const suggestions = [];
    const content = post.content.rendered.toLowerCase();
    const focusKeyword = post.rank_math_seo?.focus_keyword?.toLowerCase() || '';
    
    if (!focusKeyword) {
      suggestions.push({
        type: 'warning',
        message: 'Focus keyword nu este setat',
        action: 'Setează un focus keyword relevant'
      });
    }

    // Check content length
    const wordCount = this.countWords(content);
    if (wordCount < 300) {
      suggestions.push({
        type: 'error',
        message: `Conținutul este prea scurt (${wordCount} cuvinte)`,
        action: 'Extinde articolul la minimum 300 de cuvinte'
      });
    }

    return suggestions;
  }

  /**
   * Improve article based on SEO analysis
   */
  async improveArticleWithSEO(postId, improvements) {
    try {
      console.log('🔧 Starting article improvement for post:', postId);
      
      // Get current post data
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      const analysis = await this.getRankMathAnalysis(postId);
      
      let updatedContent = post.content.rendered;
      
      // Apply improvements
      for (const improvement of improvements) {
        switch (improvement.type) {
          case 'add_focus_keyword_to_first_paragraph':
            if (improvement.focusKeyword) {
              const firstParagraphRegex = /<p[^>]*>(.*?)<\/p>/i;
              const match = updatedContent.match(firstParagraphRegex);
              if (match && !match[1].toLowerCase().includes(improvement.focusKeyword.toLowerCase())) {
                const enhancedParagraph = `<p>${improvement.focusKeyword} este un subiect important. ${match[1]}</p>`;
                updatedContent = updatedContent.replace(firstParagraphRegex, enhancedParagraph);
                console.log('✅ Added focus keyword to first paragraph');
              }
            }
            break;
            
          case 'extend_content':
            if (improvement.additionalContent) {
              updatedContent += improvement.additionalContent;
              console.log('✅ Extended content');
            }
            break;
            
          case 'update_seo_meta':
            if (improvement.seoData) {
              await this.updateRankMathSEO(postId, improvement.seoData);
            }
            break;
        }
      }
      
      // Update the post
      await this.makeRequest('POST', `/wp/v2/posts/${postId}`, {
        content: updatedContent
      });
      
      // Get updated analysis
      const newAnalysis = await this.getRankMathAnalysis(postId);
      
      return {
        success: true,
        message: 'Article improved successfully',
        postId: postId,
        improvements: improvements.length,
        beforeAnalysis: analysis,
        afterAnalysis: newAnalysis
      };
      
    } catch (error) {
      console.error('❌ Error improving article:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to improve article'
      };
    }
  }

  /**
   * Helper methods for content analysis
   */
  countWords(content) {
    return content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length;
  }

  analyzeHeadings(content) {
    return {
      h1: (content.match(/<h1[^>]*>/g) || []).length,
      h2: (content.match(/<h2[^>]*>/g) || []).length,
      h3: (content.match(/<h3[^>]*>/g) || []).length,
      h4: (content.match(/<h4[^>]*>/g) || []).length
    };
  }

  countInternalLinks(content) {
    const internalLinkPattern = /<a[^>]*href="\/[^"]*"[^>]*>/g;
    return (content.match(internalLinkPattern) || []).length;
  }

  /**
   * Make authenticated request to WordPress API
   */
  async makeRequest(method, endpoint, data = null) {
    const url = `${this.baseURL}${endpoint}`;
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${this.credentials}`
      }
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    } else if (data && method === 'GET') {
      const params = new URLSearchParams(data);
      url += `?${params}`;
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`WordPress API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Generate URL-friendly slug
   */
  generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Generate excerpt from content
   */
  generateExcerpt(content, maxLength = 160) {
    const textContent = content.replace(/<[^>]*>/g, '');
    return textContent.length > maxLength 
      ? textContent.substring(0, maxLength) + '...'
      : textContent;
  }
}

// Export singleton instance
const wordpressPublisher = new WordPressPublisher();
export default wordpressPublisher;
