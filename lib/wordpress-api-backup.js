// WordPress API Configuration
const POST_TYPES = {
  COMPANIES: 'companies',
  PRODUCTS: 'products',
  SERVICES: 'services',
  PROFESSIONALS: 'professionals',
  POSTS: 'posts'
};

/**
 * WordPress API Client for IntraConstruct.ro
 */
class WordPressAPI {
  constructor() {
    this.baseURL = process.env.NODE_ENV === 'production' 
      ? 'https://intraconstruct.ro/api/wordpress'
      : '/api/wordpress';
    this.customApiURL = '/api/wordpress';
    console.log('WordPressAPI initialized with baseURL:', this.baseURL);
  }

  // Helper method to extract SEO data
  extractSEOData(post) {
    const seo = post.rank_math_seo || {};
    return {
      title: seo.title || post.title?.rendered || '',
      description: seo.description || post.excerpt?.rendered?.replace(/<[^>]*>/g, '') || '',
      keywords: seo.focus_keyword || '',
      canonical: seo.canonical_url || '',
      robots: seo.robots || '',
      ogTitle: seo.og_title || post.title?.rendered || '',
      ogDescription: seo.og_description || post.excerpt?.rendered?.replace(/<[^>]*>/g, '') || '',
      ogImage: seo.og_image || post.featured_media_url || '',
      twitterTitle: seo.twitter_title || post.title?.rendered || '',
      twitterDescription: seo.twitter_description || post.excerpt?.rendered?.replace(/<[^>]*>/g, '') || '',
      twitterImage: seo.twitter_image || post.featured_media_url || ''
    };
  }

  /**
   * Generic fetch method with error handling
   */
  async fetchAPI(endpoint, options = {}) {
    console.log('=== FETCH DEBUG ===');
    console.log('Fetching URL:', endpoint);
    console.log('Base URL:', this.baseURL);
    console.log('Endpoint:', endpoint);
    console.log('Options:', options);
    console.log('Full constructed URL:', `${this.baseURL}${endpoint}`);
    console.log('==================');

    try {
      const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        ...options,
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
   * Get posts with optional parameters
   */
  async getPosts(postType, params = {}) {
    const queryParams = new URLSearchParams({
      per_page: 10,
      _embed: true,
      ...params,
    });

    const posts = await this.fetchAPI(`/${postType}?${queryParams}`);
    
    // Process each post to extract featured image, categories, and tags
    return posts.map(post => {
      if (post._embedded && post._embedded['wp:featuredmedia']) {
        post.featured_media_url = post._embedded['wp:featuredmedia'][0]?.source_url;
      }
      
      if (post._embedded && post._embedded['wp:term']) {
        const categories = post._embedded['wp:term'].find(terms => 
          terms.some(term => term.taxonomy === 'category')
        ) || [];
        post.categories_data = categories.filter(term => term.taxonomy === 'category');
      }
      
      if (post._embedded && post._embedded['wp:term']) {
        const tags = post._embedded['wp:term'].find(terms => 
          terms.some(term => term.taxonomy === 'post_tag')
        ) || [];
        post.tags_data = tags.filter(term => term.taxonomy === 'post_tag');
      }
      
      post.seo_data = this.extractSEOData(post);
      
      return post;
    });
  }

  /**
   * Get single post by ID
   */
  async getPost(postType, id) {
    return this.fetchAPI(`/${postType}/${id}?_embed=true`);
  }

  /**
   * Get post by slug
   */
  async getPostBySlug(postType, slug) {
    try {
      const response = await fetch(`https://cms.intraconstruct.ro/wp-json/wp/v2/${postType}?slug=${slug}&_embed=true`);
      const posts = await response.json();
      
      if (posts && posts.length > 0) {
        return this.processPostData(posts[0]);
      }
      
      return null;
    } catch (error) {
      console.error(`Error fetching ${postType} post by slug:`, error);
      throw error;
    }
  }

  /**
   * Process post data with embedded content
   */
  processPostData(post) {
    // Extract featured image URL
    if (post._embedded && post._embedded['wp:featuredmedia']) {
      post.featured_media_url = post._embedded['wp:featuredmedia'][0]?.source_url;
    }
    
    // Extract categories
    if (post._embedded && post._embedded['wp:term']) {
      const categories = post._embedded['wp:term'].find(terms => 
        terms.some(term => term.taxonomy === 'category')
      ) || [];
      post.categories_data = categories.filter(term => term.taxonomy === 'category');
    }
    
    // Extract tags
    if (post._embedded && post._embedded['wp:term']) {
      const tags = post._embedded['wp:term'].find(terms => 
        terms.some(term => term.taxonomy === 'post_tag')
      ) || [];
      post.tags_data = tags.filter(term => term.taxonomy === 'post_tag');
    }
    
    // Extract SEO data
    post.seo_data = this.extractSEOData(post);
    
    return post;
  }

  /**
   * Get taxonomy terms
   */
  async getTaxonomyTerms(taxonomy) {
    return this.fetchAPI(`/${taxonomy}`);
  }

  /**
   * Search functionality
   */
  async search(query, postTypes = ['posts'], params = {}) {
    const searchParams = new URLSearchParams({
      search: query,
      per_page: 10,
      _embed: true,
      ...params,
    });

    const results = [];
    
    for (const postType of postTypes) {
      try {
        const posts = await this.fetchAPI(`/${postType}?${searchParams}`);
        results.push(...posts.map(post => ({ ...post, post_type: postType })));
      } catch (error) {
        console.error(`Error searching ${postType}:`, error);
      }
    }

    return results;
  }

  /**
   * Get companies
   */
  async getCompanies(params = {}) {
    return this.getPosts(POST_TYPES.COMPANIES, params);
  }

  /**
   * Get single company
   */
  async getCompany(id) {
    return this.getPost(POST_TYPES.COMPANIES, id);
  }

  /**
   * Get single company by slug
   */
  async getCompanyBySlug(slug) {
    try {
      const response = await fetch(`https://cms.intraconstruct.ro/wp-json/wp/v2/companies?slug=${slug}&_embed=true`);
      
      if (!response.ok) {
        return null;
      }
      
      const companies = await response.json();
      
      if (companies && companies.length > 0) {
        return this.processCompanyData(companies[0]);
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching company by slug:', error);
      return null;
    }
  }

  /**
   * Process company data with ACF fields
   */
  processCompanyData(company) {
    // Get ACF fields from meta
    const acf = {};
    if (company.meta) {
      Object.keys(company.meta).forEach(key => {
        if (company.meta[key] && company.meta[key].length > 0) {
          acf[key] = company.meta[key][0];
        }
      });
    }

    return {
      ...company,
      acf: acf
    };
  }

  /**
   * Get products
   */
  async getProducts(params = {}) {
    return this.getPosts(POST_TYPES.PRODUCTS, params);
  }

  /**
   * Get single product
   */
  async getProduct(id) {
    return this.getPost(POST_TYPES.PRODUCTS, id);
  }

  /**
   * Get product by slug
   */
  async getProductBySlug(slug) {
    return this.getPostBySlug(POST_TYPES.PRODUCTS, slug);
  }

  /**
   * Get services
   */
  async getServices(params = {}) {
    return this.getPosts(POST_TYPES.SERVICES, params);
  }

  /**
   * Get single service
   */
  async getService(id) {
    return this.getPost(POST_TYPES.SERVICES, id);
  }

  /**
   * Get service by slug
   */
  async getServiceBySlug(slug) {
    return this.getPostBySlug(POST_TYPES.SERVICES, slug);
  }

  /**
   * Get professionals
   */
  async getProfessionals(params = {}) {
    return this.getPosts(POST_TYPES.PROFESSIONALS, params);
  }

  /**
   * Get single professional
   */
  async getProfessional(id) {
    return this.getPost(POST_TYPES.PROFESSIONALS, id);
  }

  /**
   * Get professional by slug
   */
  async getProfessionalBySlug(slug) {
    return this.getPostBySlug(POST_TYPES.PROFESSIONALS, slug);
  }

  /**
   * Get construction categories
   */
  async getConstructionCategories() {
    return this.getTaxonomyTerms('construction_category');
  }

  /**
   * Get locations
   */
  async getLocations() {
    return this.getTaxonomyTerms('locations');
  }

  /**
   * Get professional types
   */
  async getProfessionalTypes() {
    return this.getTaxonomyTerms('professional_type');
  }

  /**
   * Get projects
   */
  async getProjects(options = {}) {
    try {
      const { page = 1, perPage = 10, company = null } = options;
      let endpoint = `/proiecte?page=${page}&per_page=${perPage}`;
      
      if (company) {
        endpoint += `&company=${company}`;
      }
      
      const response = await this.fetchAPI(endpoint);
      return response;
    } catch (error) {
      console.error('Error fetching projects:', error);
      return [];
    }
  }

  /**
   * Get project by slug
   */
  async getProjectBySlug(slug) {
    try {
      const response = await fetch(`https://cms.intraconstruct.ro/wp-json/wp/v2/proiecte?slug=${slug}`);
      const data = await response.json();
      return data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('Error fetching project by slug:', error);
      return null;
    }
  }
}

// Export singleton instance
export const wordpressAPI = new WordPressAPI();
export default wordpressAPI;
