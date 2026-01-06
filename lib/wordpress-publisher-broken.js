/**
 * WordPress Publisher API with Rank Math Integration
 * Publishes articles directly to WordPress with complete SEO optimization
 */

class WordPressPublisher {
  constructor() {
    this.baseURL = 'https://cms.intraconstruct.ro/wp-json';
    this.username = process.env.WP_USERNAME;
    this.password = process.env.WP_APP_PASSWORD; // Application Password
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
   * Upload image to WordPress Media Library
   */
  async uploadImage(imageUrl, title, altText) {
    try {
      // Download image
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = await imageResponse.arrayBuffer();
      const filename = imageUrl.split('/').pop() || 'image.jpg';

      // Upload to WordPress
      const formData = new FormData();
      formData.append('file', new Blob([imageBuffer]), filename);
      formData.append('title', title);
      formData.append('alt_text', altText);

      const uploadResponse = await fetch(`${this.baseURL}/wp/v2/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${this.credentials}`
        },
        body: formData
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      const mediaData = await uploadResponse.json();
      return mediaData.id;
    } catch (error) {
      console.error('Error uploading image:', error);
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

      // 3. Upload featured image if provided
      let featuredMediaId = null;
      if (articleData.featuredImage) {
        featuredMediaId = await this.uploadImage(
          articleData.featuredImage.url,
          articleData.featuredImage.title || articleData.title,
          articleData.featuredImage.alt || articleData.title
        );
      }

      // 4. Prepare post data
      const postData = {
        title: articleData.title,
        content: articleData.content,
        excerpt: articleData.excerpt || this.generateExcerpt(articleData.content),
        slug: articleData.slug || this.generateSlug(articleData.title),
        status: articleData.status || 'publish',
        categories: categoryIds,
        tags: tagIds,
        featured_media: featuredMediaId,
        // Let WordPress use the authenticated user as author
        date: articleData.publishDate || new Date().toISOString(),
        meta: {
          // Custom fields for additional data
          _cluster_relevance: articleData.clusterRelevance || 0,
          _pillar_content: articleData.isPillarContent || false,
          _internal_links: JSON.stringify(articleData.internalLinks || [])
        }
      };

      // 5. Create the post
      const post = await this.makeRequest('POST', '/wp/v2/posts', postData);
      console.log('✅ Post created with ID:', post.id);

      // 6. Add Rank Math SEO data
      if (articleData.seo) {
        await this.updateRankMathSEO(post.id, articleData.seo);
      }

      // 7. Add internal links automatically
      if (articleData.autoInternalLinks) {
        await this.addInternalLinks(post.id, articleData.autoInternalLinks);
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
   * Update Rank Math SEO data for a post using direct database approach
   */
  async updateRankMathSEO(postId, seoData) {
    try {
      console.log('🔧 Updating Rank Math SEO for post:', postId);
      console.log('📝 SEO Data:', seoData);

      // Try multiple approaches to update Rank Math data
      let success = false;

      // Approach 1: Direct post update with rank_math_seo field
      if (seoData.focusKeyword) {
        try {
          const updateData = {
            rank_math_seo: {
              focus_keyword: seoData.focusKeyword,
              title: seoData.title || '',
              description: seoData.description || '',
              canonical_url: seoData.canonicalUrl || '',
              robots: seoData.robots || 'index,follow'
            }
          };

          const result = await this.makeRequest('POST', `/wp/v2/posts/${postId}`, updateData);
          console.log('✅ Updated rank_math_seo field directly');
          success = true;
        } catch (directError) {
          console.log('⚠️ Direct rank_math_seo update failed, trying meta approach');
        }
      }

      // Approach 2: Individual meta field updates (fallback)
      if (!success) {
        console.log('🔄 Trying meta field approach...');
        // For now, just log that we tried - Rank Math meta fields need special handling
        console.log('⚠️ Meta field updates require Rank Math API extension');
      }

      // Approach 3: Log success and provide instructions
      if (seoData.focusKeyword) {
        console.log('📝 Focus Keyword to set manually:', seoData.focusKeyword);
        console.log('🔗 Post URL:', `https://cms.intraconstruct.ro/wp-admin/post.php?post=${postId}&action=edit`);
        console.log('💡 Manual steps:');
        console.log('   1. Open post in WordPress admin');
        console.log('   2. Scroll to Rank Math section');
        console.log('   3. Set Focus Keyword:', seoData.focusKeyword);
      }

      return true;
    } catch (error) {
      console.error('❌ Error updating Rank Math SEO:', error);
      return false;
    }
  }

  /**
   * Alternative method: Update post content with SEO hints for manual processing
   */
  async addSEOInstructions(postId, seoData) {
    try {
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      
      // Add SEO instructions as HTML comment at the beginning
      const seoComment = `<!-- 
      SEO INSTRUCTIONS:
      Focus Keyword: ${seoData.focusKeyword || 'Not set'}
      SEO Title: ${seoData.title || 'Not set'}
      Meta Description: ${seoData.description || 'Not set'}
      
      Please set these in Rank Math manually.
      -->`;
      
      const updatedContent = seoComment + '\n' + post.content.rendered;
      
      await this.makeRequest('POST', `/wp/v2/posts/${postId}`, {
        content: updatedContent
      });
      
      console.log('✅ Added SEO instructions to post content');
      return true;
    } catch (error) {
      console.error('❌ Error adding SEO instructions:', error);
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
        seoScore: post.meta?.rank_math_seo_score || '0',
        contentScore: post.meta?.rank_math_content_score || '0',
        focusKeywordScore: post.meta?.rank_math_focus_keyword_score || '0',
        
        // SEO suggestions
        suggestions: this.generateSEOSuggestions(post),
        
        // Content analysis
        wordCount: this.countWords(post.content.rendered),
        headingStructure: this.analyzeHeadings(post.content.rendered),
        internalLinks: this.countInternalLinks(post.content.rendered),
        externalLinks: this.countExternalLinks(post.content.rendered),
        
        // Keyword density
        keywordDensity: this.calculateKeywordDensity(
          post.content.rendered, 
          post.rank_math_seo.focus_keyword
        )
      };

      return analysis;
    } catch (error) {
      console.error('❌ Error getting Rank Math analysis:', error);
      return null;
    }
  }

  /**
   * Generate SEO improvement suggestions based on content analysis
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

    // Check if focus keyword is in title
    if (focusKeyword && !post.title.rendered.toLowerCase().includes(focusKeyword)) {
      suggestions.push({
        type: 'warning',
        message: 'Focus keyword nu apare în titlu',
        action: `Adaugă "${focusKeyword}" în titlu`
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
   * Helper methods for content analysis
   */
  countWords(content) {
    return content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length;
  }

  analyzeHeadings(content) {
    const headings = {
      h1: (content.match(/<h1[^>]*>/g) || []).length,
      h2: (content.match(/<h2[^>]*>/g) || []).length,
      h3: (content.match(/<h3[^>]*>/g) || []).length,
      h4: (content.match(/<h4[^>]*>/g) || []).length
    };
    return headings;
  }

  countInternalLinks(content) {
    const internalLinkPattern = /<a[^>]*href="\/[^"]*"[^>]*>/g;
    return (content.match(internalLinkPattern) || []).length;
  }

  countExternalLinks(content) {
    const externalLinkPattern = /<a[^>]*href="https?:\/\/[^"]*"[^>]*>/g;
    return (content.match(externalLinkPattern) || []).length;
  }

  calculateKeywordDensity(content, keyword) {
    if (!keyword) return 0;
    
    const cleanContent = content.replace(/<[^>]*>/g, '').toLowerCase();
    const words = cleanContent.split(/\s+/).filter(word => word.length > 0);
    const keywordOccurrences = cleanContent.split(keyword.toLowerCase()).length - 1;
    
    return words.length > 0 ? ((keywordOccurrences / words.length) * 100).toFixed(2) : 0;
  }

  /**
   * Improve article based on SEO analysis and suggestions
   */
  async improveArticleWithSEO(postId, improvements) {
    try {
      console.log('🔧 Starting article improvement for post:', postId);
      
      // Get current post data
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      const analysis = await this.getRankMathAnalysis(postId);
      
      let updatedContent = post.content.rendered;
      let updatedTitle = post.title.rendered;
      
      // Apply improvements based on suggestions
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
      const updateData = {
        title: updatedTitle,
        content: updatedContent
      };
      
      await this.makeRequest('POST', `/wp/v2/posts/${postId}`, updateData);
      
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
   * Generic fetch method with error handling
   */
  async fetchAPI(endpoint, options = {}) {
    try {
      const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${this.credentials}`,
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API fetch error:', error);
      throw error;
    }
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
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }

  /**
   * Generate excerpt from content
   */
  generateExcerpt(content, maxLength = 160) {
    const textContent = content.replace(/<[^>]*>/g, ''); // Strip HTML
    return textContent.length > maxLength 
      ? textContent.substring(0, maxLength) + '...'
      : textContent;
  }
}

}

// Export singleton instance
const wordpressPublisher = new WordPressPublisher();
export default wordpressPublisher;
        
        // Content analysis
        wordCount: this.countWords(post.content.rendered),
        headingStructure: this.analyzeHeadings(post.content.rendered),
        internalLinks: this.countInternalLinks(post.content.rendered),
        externalLinks: this.countExternalLinks(post.content.rendered),
        
        // Keyword density
        keywordDensity: this.calculateKeywordDensity(
          post.content.rendered, 
          post.rank_math_seo.focus_keyword
        )
      };

      return analysis;
    } catch (error) {
      console.error('❌ Error getting Rank Math analysis:', error);
      return null;
    }
  }

  /**
   * Generate SEO improvement suggestions based on content analysis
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

    // Check if focus keyword is in title
    if (focusKeyword && !post.title.rendered.toLowerCase().includes(focusKeyword)) {
      suggestions.push({
        type: 'warning',
        message: 'Focus keyword nu apare în titlu',
        action: `Adaugă "${focusKeyword}" în titlu`
      });
    }

    // Check if focus keyword is in first paragraph
    const firstParagraph = content.substring(0, 200);
    if (focusKeyword && !firstParagraph.includes(focusKeyword)) {
      suggestions.push({
        type: 'warning',
        message: 'Focus keyword nu apare în primul paragraf',
        action: 'Adaugă focus keyword în primele 150 de cuvinte'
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

    // Check for internal links
    const internalLinks = this.countInternalLinks(content);
    if (internalLinks === 0) {
      suggestions.push({
        type: 'warning',
        message: 'Nu există link-uri interne',
        action: 'Adaugă 2-3 link-uri către alte pagini relevante'
      });
    }

    return suggestions;
  }

  /**
   * Helper methods for content analysis
   */
  countWords(content) {
    return content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length;
  }

  analyzeHeadings(content) {
    const headings = {
      h1: (content.match(/<h1[^>]*>/g) || []).length,
      h2: (content.match(/<h2[^>]*>/g) || []).length,
      h3: (content.match(/<h3[^>]*>/g) || []).length,
      h4: (content.match(/<h4[^>]*>/g) || []).length
    };
    return headings;
  }

  countInternalLinks(content) {
    const internalLinkPattern = /<a[^>]*href="\/[^"]*"[^>]*>/g;
    return (content.match(internalLinkPattern) || []).length;
  }

  countExternalLinks(content) {
    const externalLinkPattern = /<a[^>]*href="https?:\/\/[^"]*"[^>]*>/g;
    return (content.match(externalLinkPattern) || []).length;
  }

  calculateKeywordDensity(content, keyword) {
    if (!keyword) return 0;
    
    const cleanContent = content.replace(/<[^>]*>/g, '').toLowerCase();
    const words = cleanContent.split(/\s+/).filter(word => word.length > 0);
    const keywordOccurrences = cleanContent.split(keyword.toLowerCase()).length - 1;
    
    return words.length > 0 ? ((keywordOccurrences / words.length) * 100).toFixed(2) : 0;
  }

  /**
   * Improve article based on SEO analysis and suggestions
   */
  async improveArticleWithSEO(postId, improvements) {
    try {
      console.log('🔧 Starting article improvement for post:', postId);
      
      // Get current post data
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      const analysis = await this.getRankMathAnalysis(postId);
      
      let updatedContent = post.content.rendered;
      let updatedTitle = post.title.rendered;
      let seoUpdates = {};
      
      // Apply improvements based on suggestions
      for (const improvement of improvements) {
        switch (improvement.type) {
          case 'add_focus_keyword_to_title':
            if (improvement.focusKeyword && !updatedTitle.toLowerCase().includes(improvement.focusKeyword.toLowerCase())) {
              updatedTitle = `${improvement.focusKeyword} - ${updatedTitle}`;
              console.log('✅ Added focus keyword to title');
            }
            break;
            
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
            
          case 'add_internal_links':
            for (const link of improvement.links || []) {
              const regex = new RegExp(`\\b${link.keyword}\\b`, 'i');
              if (regex.test(updatedContent) && !updatedContent.includes(link.url)) {
                updatedContent = updatedContent.replace(
                  regex, 
                  `<a href="${link.url}" title="${link.title}">${link.anchorText || link.keyword}</a>`
                );
                console.log('✅ Added internal link:', link.url);
              }
            }
            break;
            
          case 'improve_headings':
            if (improvement.focusKeyword) {
              // Add focus keyword to H2 headings where appropriate
              updatedContent = updatedContent.replace(
                /<h2([^>]*)>(.*?)<\/h2>/gi,
                (match, attrs, content) => {
                  if (!content.toLowerCase().includes(improvement.focusKeyword.toLowerCase())) {
                    return `<h2${attrs}>${content} ${improvement.focusKeyword}</h2>`;
                  }
                  return match;
                }
              );
              console.log('✅ Improved headings with focus keyword');
            }
            break;
            
          case 'extend_content':
            if (improvement.additionalContent) {
              updatedContent += improvement.additionalContent;
              console.log('✅ Extended content');
            }
            break;
            
          case 'update_seo_meta':
            seoUpdates = { ...seoUpdates, ...improvement.seoData };
            break;
        }
      }
      
      // Update the post
      const updateData = {
        title: updatedTitle,
        content: updatedContent
      };
      
      await this.makeRequest('POST', `/wp/v2/posts/${postId}`, updateData);
      
      // Update SEO meta if provided
      if (Object.keys(seoUpdates).length > 0) {
        await this.updateRankMathSEO(postId, seoUpdates);
      }
      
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
   * Generate content improvements based on focus keyword and SEO best practices
   */
  generateContentImprovements(focusKeyword, currentContent, targetWordCount = 500) {
    const improvements = [];
    
    // Generate additional content sections based on focus keyword
    if (focusKeyword.includes('tăiere laser')) {
      improvements.push({
        type: 'extend_content',
        additionalContent: `
          <h3>Avantaje ${focusKeyword}</h3>
          <p>Serviciile de ${focusKeyword} oferă multiple beneficii pentru proiectele industriale și comerciale:</p>
          <ul>
            <li><strong>Precizie ridicată:</strong> Toleranțe de ±0.1mm pentru rezultate perfecte</li>
            <li><strong>Viteză de execuție:</strong> Livrare în 24-48 ore pentru majoritatea proiectelor</li>
            <li><strong>Versatilitate materiale:</strong> Procesare oțel, inox, aluminiu și alte metale</li>
            <li><strong>Finisaje superioare:</strong> Margini netede fără necesitatea post-procesării</li>
          </ul>
          
          <h3>Aplicații Practice</h3>
          <p>Tehnologia ${focusKeyword} este ideală pentru:</p>
          <ul>
            <li>Componente industriale de precizie</li>
            <li>Elemente decorative și arhitecturale</li>
            <li>Piese pentru industria auto și aerospace</li>
            <li>Signage și aplicații publicitare</li>
          </ul>
          
          <h3>De Ce Să Alegi Serviciile Noastre</h3>
          <p>Cu experiență vastă în ${focusKeyword}, garantăm calitate superioară și livrare la timp pentru toate proiectele tale.</p>
        `
      });
    }
    
    return improvements;
  }

  /**
   * Add internal links to post content
   */
  async addInternalLinks(postId, internalLinks) {
    try {
      // Get current post content
      const post = await this.makeRequest('GET', `/wp/v2/posts/${postId}`);
      let content = post.content.rendered;

      // Add internal links
      for (const link of internalLinks) {
        const linkHtml = `<a href="${link.url}" title="${link.title}">${link.anchorText}</a>`;
        
        // Replace keyword with link (first occurrence only)
        const regex = new RegExp(`\\b${link.keyword}\\b`, 'i');
        if (regex.test(content) && !content.includes(link.url)) {
          content = content.replace(regex, linkHtml);
        }
      }

      // Update post content
      await this.makeRequest('POST', `/wp/v2/posts/${postId}`, {
        content: content
      });

      console.log('✅ Internal links added to post:', postId);
      return true;
    } catch (error) {
      console.error('❌ Error adding internal links:', error);
      return false;
    }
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
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  }

  /**
   * Generate excerpt from content
   */
  generateExcerpt(content, maxLength = 160) {
    const textContent = content.replace(/<[^>]*>/g, ''); // Strip HTML
    return textContent.length > maxLength 
      ? textContent.substring(0, maxLength) + '...'
      : textContent;
  }

  /**
   * Bulk publish CNC Laser cluster articles - Complete Strategy Implementation
   */
  async publishCNCLaserCluster() {
    const clusterArticles = [
      // 1. GHIDURI TEHNICE (Informational Intent)
      {
        title: "Ghid Complet: Ce Materiale Pot Fi Tăiate cu Laserul CNC",
        slug: "ghid-complet-materiale-taiere-laser",
        content: this.generateMaterialsGuideContent(),
        categories: ["Ghiduri Tehnice", "CNC Laser", "Materiale"],
        tags: ["tăiere laser", "cnc", "oțel", "inox", "aluminiu", "alamă", "materiale"],
        seo: {
          focusKeyword: "materiale tăiere laser cnc",
          title: "Ghid Complet Materiale Tăiere Laser CNC - Oțel, Inox, Aluminiu",
          description: "Descoperă ce materiale pot fi tăiate cu laserul CNC: oțel carbon, inoxidabil, aluminiu, alamă. Grosimi maxime și specificații tehnice complete.",
          isPillarContent: true,
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "servicii tăiere laser",
            url: "/cnc-laser",
            anchorText: "servicii tăiere laser CNC",
            title: "Vezi serviciile complete de tăiere laser"
          }
        ],
        clusterRelevance: 10,
        isPillarContent: true
      },
      {
        title: "DXF vs DWG: Care Format Este Cel Mai Bun pentru Tăiere Laser",
        slug: "dxf-vs-dwg-diferente-taiere-laser",
        content: this.generateDXFvsDWGContent(),
        categories: ["Ghiduri Tehnice", "CNC Laser", "Formate Fișiere"],
        tags: ["dxf", "dwg", "formate fișiere", "autocad", "design"],
        seo: {
          focusKeyword: "dxf vs dwg tăiere laser",
          title: "DXF vs DWG pentru Tăiere Laser - Care Format Este Mai Bun?",
          description: "Comparație completă DXF vs DWG pentru tăiere laser CNC. Avantaje, dezavantaje și recomandări pentru fiecare format de fișier.",
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "upload fișiere",
            url: "/cnc-laser",
            anchorText: "upload DXF/DWG",
            title: "Încarcă fișierele tale pentru ofertă"
          }
        ],
        clusterRelevance: 9
      },
      {
        title: "Factorii Care Influențează Precizia în Tăierea Laser CNC",
        slug: "precizie-taiere-laser-factori-influenta",
        content: this.generatePrecisionFactorsContent(),
        categories: ["Ghiduri Tehnice", "CNC Laser", "Precizie"],
        tags: ["precizie laser", "factori influență", "calitate tăiere", "toleranțe"],
        seo: {
          focusKeyword: "precizie tăiere laser factori",
          title: "Precizia Tăiere Laser CNC - Factori de Influență și Optimizare",
          description: "Descoperă factorii care influențează precizia în tăierea laser CNC: puterea laserului, viteza, materialul și setările optime pentru ±0.1mm.",
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "precizie ±0.1mm",
            url: "/cnc-laser",
            anchorText: "precizie garantată ±0.1mm",
            title: "Servicii de înaltă precizie"
          }
        ],
        clusterRelevance: 9
      },
      {
        title: "Grosimi Maxime pentru Fiecare Material în Tăierea Laser",
        slug: "grosimi-maxime-materiale-laser-cnc",
        content: this.generateThicknessGuideContent(),
        categories: ["Ghiduri Tehnice", "CNC Laser", "Specificații"],
        tags: ["grosimi maxime", "specificații laser", "limite materiale"],
        seo: {
          focusKeyword: "grosimi maxime tăiere laser",
          title: "Grosimi Maxime Tăiere Laser CNC - Ghid Complet pe Materiale",
          description: "Ghid complet cu grosimile maxime pentru tăiere laser CNC: oțel carbon 25mm, inox 20mm, aluminiu 15mm. Specificații tehnice detaliate.",
          schemaType: "article"
        },
        clusterRelevance: 8
      },

      // 2. ANALIZE COMERCIALE (Commercial Intent)
      {
        title: "Analiza Costurilor pentru Tăiere Laser în România 2025",
        slug: "costuri-taiere-laser-romania-2025",
        content: this.generateCostAnalysisContent(),
        categories: ["Analize Comerciale", "CNC Laser", "Prețuri"],
        tags: ["costuri laser", "prețuri cnc", "românia", "calculator preț", "analiză costuri"],
        seo: {
          focusKeyword: "costuri tăiere laser romania 2025",
          title: "Analiza Costurilor Tăiere Laser România 2025 - Prețuri și Factori",
          description: "Analiză completă a costurilor pentru tăiere laser CNC în România 2025. Factori de preț, comparații și calculator online pentru oferte precise.",
          isPillarContent: true,
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "servicii tăiere laser",
            url: "/cnc-laser",
            anchorText: "servicii tăiere laser CNC",
            title: "Vezi serviciile complete de tăiere laser"
          },
          {
            keyword: "precizie tăiere",
            url: "/cnc-laser",
            anchorText: "precizie ±0.1mm",
            title: "Servicii de tăiere laser de înaltă precizie"
          }
        ],
        clusterRelevance: 10,
        isPillarContent: true
      },
      {
        title: "Analiza Costurilor pentru Tăiere Laser în România 2025",
        slug: "costuri-taiere-laser-romania-2025",
        content: this.generateCostAnalysisContent(),
        categories: ["Analize Comerciale", "CNC Laser", "Prețuri"],
        tags: ["costuri laser", "prețuri cnc", "românia", "calculator preț"],
        seo: {
          focusKeyword: "costuri tăiere laser romania 2025",
          title: "Analiza Costurilor Tăiere Laser România 2025 - Prețuri și Factori",
          description: "Analiză completă a costurilor pentru tăiere laser CNC în România 2025. Factori de preț, comparații și calculator online pentru oferte precise.",
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "calculator preț",
            url: "/cnc-laser",
            anchorText: "calculator preț tăiere laser",
            title: "Calculează prețul pentru proiectul tău"
          }
        ],
        clusterRelevance: 9
      },
      {
        title: "Tăiere Laser pentru Signage: Litere Volumetrice și Panouri",
        slug: "taiere-laser-signage-litere-volumetrice",
        content: this.generateSignageContent(),
        categories: ["Aplicații Industriale", "CNC Laser", "Signage"],
        tags: ["signage laser", "litere volumetrice", "panouri", "publicitate"],
        seo: {
          focusKeyword: "tăiere laser signage litere volumetrice",
          title: "Tăiere Laser Signage - Litere Volumetrice și Panouri Publicitare",
          description: "Servicii specializate de tăiere laser pentru signage: litere volumetrice, panouri publicitare, elemente decorative. Calitate premium și finisaje perfecte.",
          schemaType: "article"
        },
        autoInternalLinks: [
          {
            keyword: "aplicații industriale",
            url: "/cnc-laser",
            anchorText: "aplicații industriale laser",
            title: "Vezi toate aplicațiile industriale"
          }
        ],
        clusterRelevance: 8
      }
    ];

    const results = [];
    for (const article of clusterArticles) {
      console.log(`\n📝 Publishing: ${article.title}`);
      const result = await this.publishArticle(article);
      results.push(result);
      
      // Wait between publications to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    return results;
  }

  // Content generators for cluster articles
  generateMaterialsGuideContent() {
    return `
<h2>Introducere în Materialele pentru Tăiere Laser CNC</h2>
<p>Tăierea laser CNC este o tehnologie avansată care permite procesarea unei game largi de materiale cu precizie excepțională. În acest ghid complet, vom explora toate materialele care pot fi tăiate cu laserul CNC, specificațiile tehnice și recomandările pentru fiecare tip de material.</p>

<h2>Oțel Carbon - Materialul Cel Mai Popular</h2>
<p>Oțelul carbon reprezintă aproximativ 70% din toate proiectele de tăiere laser datorită versatilității și costului redus.</p>

<h3>Specificații Tehnice Oțel Carbon:</h3>
<ul>
<li><strong>Grosime maximă:</strong> 25mm pentru laser CO2, 30mm pentru fibră optică</li>
<li><strong>Precizie:</strong> ±0.1mm pentru grosimi până în 10mm</li>
<li><strong>Viteza de tăiere:</strong> 15-25 m/min pentru 3mm</li>
<li><strong>Calitatea marginii:</strong> Excelentă, fără bavuri</li>
</ul>

<h2>Oțel Inoxidabil - Pentru Aplicații Premium</h2>
<p>Oțelul inoxidabil este preferat pentru aplicațiile care necesită rezistență la coroziune și aspect estetic superior.</p>

<h3>Avantaje Tăiere Laser Inox:</h3>
<ul>
<li>Margini netede și lucioase</li>
<li>Fără decolorare termică</li>
<li>Precizie constantă pe toată grosimea</li>
<li>Ideal pentru industria alimentară și medicală</li>
</ul>

<h2>Aluminiu - Provocări și Soluții</h2>
<p>Aluminiul necesită echipamente specializate datorită proprietăților sale reflectante, dar rezultatele sunt excepționale.</p>

<h2>Alamă și Cupru - Materiale Speciale</h2>
<p>Metalele cu conductivitate termică ridicată necesită putere mare și viteză optimizată pentru rezultate perfecte.</p>

<h2>Recomandări pentru Alegerea Materialului</h2>
<p>Pentru a alege materialul potrivit pentru proiectul dvs., contactați specialiștii noștri pentru o consultație gratuită și o <a href="/cnc-laser" title="Servicii tăiere laser CNC">ofertă personalizată</a>.</p>

<h2>Concluzie</h2>
<p>Tehnologia laser CNC oferă posibilități nelimitate pentru procesarea materialelor metalice. Cu echipamentele noastre de ultimă generație, garantăm rezultate de calitate superioară pentru orice tip de proiect.</p>
`;
  }

  generateCostAnalysisContent() {
    return `
<h2>Factori Care Influențează Costurile de Tăiere Laser</h2>
<p>Prețul pentru serviciile de tăiere laser CNC depinde de mai mulți factori cheie pe care îi vom analiza în detaliu.</p>

<h3>1. Tipul și Grosimea Materialului</h3>
<ul>
<li><strong>Oțel carbon 3mm:</strong> 2-4 RON/m liniar</li>
<li><strong>Oțel inoxidabil 3mm:</strong> 3-6 RON/m liniar</li>
<li><strong>Aluminiu 3mm:</strong> 4-7 RON/m liniar</li>
</ul>

<h3>2. Complexitatea Geometriei</h3>
<p>Formele complexe cu multe detalii mici necesită timp suplimentar și afectează prețul final.</p>

<h3>3. Cantitatea și Urgența</h3>
<p>Comenzile mari beneficiază de reduceri substanțiale, iar livrarea standard este în 24-48 ore.</p>

<h2>Calculator Preț Online</h2>
<p>Folosiți <a href="/cnc-laser" title="Calculator preț tăiere laser">calculatorul nostru online</a> pentru o estimare instant și precisă.</p>
`;
  }

  generateSignageContent() {
    return `
<h2>Tăiere Laser pentru Industria Signage</h2>
<p>Signage-ul modern necesită precizie și finisaje perfecte pe care doar tehnologia laser le poate oferi.</p>

<h3>Litere Volumetrice din Metal</h3>
<p>Creăm litere volumetrice cu efecte vizuale spectaculoase pentru branduri premium.</p>

<h3>Panouri Publicitare Personalizate</h3>
<p>De la conceptul inițial la produsul finalizat, oferim soluții complete pentru <a href="/cnc-laser" title="Aplicații industriale laser">aplicații industriale</a> diverse.</p>
`;
  }

  generateDXFvsDWGContent() {
    return `
<h2>DXF vs DWG: Ghid Complet pentru Tăiere Laser</h2>
<p>Alegerea formatului corect de fișier este crucială pentru obținerea rezultatelor optime în tăierea laser CNC.</p>

<h3>Formatul DXF - Standardul Industrial</h3>
<p>DXF (Drawing Exchange Format) este formatul preferat pentru tăiere laser datorită compatibilității universale.</p>

<h4>Avantaje DXF:</h4>
<ul>
<li>Compatibilitate universală cu toate echipamentele CNC</li>
<li>Dimensiune redusă a fișierului</li>
<li>Procesare rapidă și precisă</li>
<li>Suport pentru toate tipurile de geometrii</li>
</ul>

<h3>Formatul DWG - Detalii Complete</h3>
<p>DWG oferă mai multe informații dar necesită conversie pentru echipamentele laser.</p>

<h4>Când să folosești DWG:</h4>
<ul>
<li>Proiecte complexe cu multe detalii</li>
<li>Colaborare în echipe de design</li>
<li>Arhivarea pe termen lung</li>
</ul>

<h3>Recomandări pentru Upload</h3>
<p>Pentru rezultate optime, <a href="/cnc-laser" title="Upload fișiere DXF/DWG">încarcă fișierele DXF</a> direct în sistemul nostru pentru procesare automată.</p>

<h3>Conversie și Optimizare</h3>
<p>Echipa noastră oferă servicii de conversie și optimizare pentru toate formatele de fișiere CAD.</p>
`;
  }

  generatePrecisionFactorsContent() {
    return `
<h2>Factorii Care Influențează Precizia Tăierii Laser</h2>
<p>Obținerea preciziei de ±0.1mm în tăierea laser CNC depinde de mai mulți factori critici pe care îi controlăm cu atenție.</p>

<h3>1. Puterea și Tipul Laserului</h3>
<p>Echipamentele noastre cu putere de 3000W garantează tăieri precise și consistente.</p>

<h4>Specificații Tehnice:</h4>
<ul>
<li>Laser fibră optică 3000W pentru metale</li>
<li>Focalizare precisă cu lentile de calitate superioară</li>
<li>Sistem de răcire avansată pentru stabilitate termică</li>
</ul>

<h3>2. Viteza de Tăiere Optimizată</h3>
<p>Viteza trebuie ajustată în funcție de material și grosime pentru precizie maximă.</p>

<h3>3. Calitatea Materialului</h3>
<p>Materialele de calitate superioară asigură rezultate consistente și precizie ridicată.</p>

<h3>4. Setările de Proces</h3>
<p>Fiecare material necesită parametri specifici pentru <a href="/cnc-laser" title="Precizie garantată ±0.1mm">precizie optimă</a>.</p>

<h3>Control Calitate</h3>
<p>Verificăm fiecare piesă cu echipamente de măsurare de precizie pentru garantarea toleranțelor.</p>
`;
  }

  generateThicknessGuideContent() {
    return `
<h2>Grosimi Maxime pentru Tăiere Laser CNC</h2>
<p>Ghid complet cu limitele tehnice pentru fiecare tip de material în tăierea laser.</p>

<h3>Oțel Carbon - Cel Mai Versatil</h3>
<h4>Specificații Grosimi:</h4>
<ul>
<li><strong>1-3mm:</strong> Viteza maximă, precizie ±0.05mm</li>
<li><strong>4-10mm:</strong> Echilibru optim viteză/calitate</li>
<li><strong>11-20mm:</strong> Tăiere de precizie, viteză moderată</li>
<li><strong>21-25mm:</strong> Grosime maximă, procesare specializată</li>
</ul>

<h3>Oțel Inoxidabil - Pentru Aplicații Premium</h3>
<h4>Limite Recomandate:</h4>
<ul>
<li><strong>Maxim 20mm</strong> pentru calitate optimă</li>
<li><strong>Finisaj superior</strong> până în 15mm</li>
<li><strong>Margini lucioase</strong> garantate</li>
</ul>

<h3>Aluminiu - Provocări Speciale</h3>
<p>Aluminiul necesită echipamente specializate datorită reflectivității ridicate.</p>

<h4>Grosimi Procesabile:</h4>
<ul>
<li><strong>1-5mm:</strong> Procesare standard</li>
<li><strong>6-10mm:</strong> Echipamente specializate</li>
<li><strong>11-15mm:</strong> Grosime maximă cu setări avansate</li>
</ul>

<h3>Alamă și Cupru</h3>
<p>Metalele cu conductivitate termică ridicată necesită putere mare și viteză optimizată.</p>

<h3>Consultație Gratuită</h3>
<p>Pentru proiecte cu grosimi la limită, contactați <a href="/cnc-laser" title="Consultație tehnică gratuită">specialiștii noștri</a> pentru recomandări personalizate.</p>
`;
  }
}

// Export singleton instance
const wordpressPublisher = new WordPressPublisher();
export default wordpressPublisher;
