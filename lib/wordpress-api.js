// WordPress API Configuration
const POST_TYPES = {
  COMPANIES: 'companies',
  PRODUCTS: 'products',
  SERVICES: 'services',
  PROJECTS: 'projects',
  PROFESSIONALS: 'professionals',
  POSTS: 'posts',
  INDUSTRIAL_APPLICATIONS: 'industrial_applications'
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
  }

  // Helper method to extract SEO data from Rank Math
  extractSEOData(post) {
    const seo = post.rank_math_seo || {};
    return {
      // Basic SEO
      title: seo.title || '',
      description: seo.description || '',
      focus_keyword: seo.focus_keyword || '',
      canonical_url: seo.canonical_url || '',
      robots: seo.robots || 'index, follow',
      
      // Open Graph
      og_title: seo.og_title || '',
      og_description: seo.og_description || '',
      og_image: seo.og_image || '',
      
      // Twitter
      twitter_title: seo.twitter_title || '',
      twitter_description: seo.twitter_description || '',
      twitter_image: seo.twitter_image || '',
      
      // Schema
      schema_type: seo.schema_type || 'Article',
      
      // Additional Rank Math fields
      breadcrumb_title: seo.breadcrumb_title || '',
      pillar_content: seo.pillar_content || false,
      cornerstone_content: seo.cornerstone_content || false
    };
  }

  // Method to get CNC Laser cluster posts with SEO optimization
  async getCNCLaserClusterPosts(params = {}) {
    try {
      const queryParams = new URLSearchParams({
        per_page: 20,
        _embed: true,
        search: 'laser cnc tăiere',
        ...params,
      });

      const posts = await this.fetchAPI(`/posts?${queryParams}`);
      
      // Process posts and prioritize those with laser/cnc focus keywords
      return posts.map(post => {
        const processedPost = {
          ...post,
          seo_data: this.extractSEOData(post)
        };
        
        // Add cluster relevance score
        const focusKeyword = processedPost.seo_data.focus_keyword.toLowerCase();
        processedPost.cluster_relevance = 0;
        
        if (focusKeyword.includes('laser')) processedPost.cluster_relevance += 3;
        if (focusKeyword.includes('cnc')) processedPost.cluster_relevance += 3;
        if (focusKeyword.includes('tăiere')) processedPost.cluster_relevance += 2;
        if (focusKeyword.includes('metal')) processedPost.cluster_relevance += 1;
        if (focusKeyword.includes('precizie')) processedPost.cluster_relevance += 1;
        
        return processedPost;
      }).sort((a, b) => b.cluster_relevance - a.cluster_relevance);
      
    } catch (error) {
      console.error('Error fetching CNC Laser cluster posts:', error);
      return [];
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
   * Get posts by type with optional parameters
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
   * Get categories
   */
  async getCategories() {
    try {
      const categories = await this.fetchAPI('/categories');
      return categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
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
    
    // Extract geographic zones
    if (post._embedded && post._embedded['wp:term']) {
      const zones = post._embedded['wp:term'].find(terms => 
        terms.some(term => term.taxonomy === 'geographic_zones')
      ) || [];
      post.geographic_zones = zones.filter(term => term.taxonomy === 'geographic_zones');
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
   * Process company data with ACF fields and geographic zones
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

    // Extract geographic zones from embedded terms
    let geographic_zones = [];
    if (company._embedded && company._embedded['wp:term']) {
      const zones = company._embedded['wp:term'].find(terms => 
        terms.some(term => term.taxonomy === 'geographic_zones')
      ) || [];
      geographic_zones = zones.filter(term => term.taxonomy === 'geographic_zones');
    }

    return {
      ...company,
      acf: acf,
      geographic_zones: geographic_zones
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
   * Get geographic zones (hierarchical taxonomy)
   */
  async getGeographicZones() {
    return this.getTaxonomyTerms('geographic_zones');
  }

  /**
   * Get companies by geographic zone
   */
  async getCompaniesByZone(zoneId, params = {}) {
    const queryParams = new URLSearchParams({
      geographic_zones: zoneId,
      per_page: 10,
      _embed: true,
      ...params,
    });

    return this.getPosts(POST_TYPES.COMPANIES, queryParams);
  }

  /**
   * Get services by geographic zone
   */
  async getServicesByZone(zoneId, params = {}) {
    const queryParams = new URLSearchParams({
      geographic_zones: zoneId,
      per_page: 10,
      _embed: true,
      ...params,
    });

    return this.getPosts(POST_TYPES.SERVICES, queryParams);
  }

  /**
   * Get service by slug
   */
  async getServiceBySlug(slug) {
    try {
      // Try custom API endpoint first for complete ACF data
      const customResponse = await fetch(`https://cms.intraconstruct.ro/wp-json/intraconstruct/v1/services/${slug}`);
      
      if (customResponse.ok) {
        const service = await customResponse.json();
        return service;
      }
      
      // Fallback to standard API
      const services = await this.fetchAPI(`/services?slug=${slug}&_embed=true`);
      
      if (!services || services.length === 0) {
        return null;
      }

      // Process the service data using existing processPostData method
      return this.processPostData(services[0]);
    } catch (error) {
      console.error('Error fetching service by slug:', error);
      return null;
    }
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
   * Get projects
   */
  async getProjects(params = {}) {
    return this.getPosts(POST_TYPES.PROJECTS, params);
  }

  /**
   * Get project by slug
   */
  async getProjectBySlug(slug) {
    try {
      // Try custom API endpoint first for complete ACF data
      const customResponse = await fetch(`https://cms.intraconstruct.ro/wp-json/intraconstruct/v1/projects/${slug}`);
      
      if (customResponse.ok) {
        const project = await customResponse.json();
        return project;
      }
      
      // Fallback to standard API
      const projects = await this.fetchAPI(`/projects?slug=${slug}&_embed=true`);
      
      if (!projects || projects.length === 0) {
        return null;
      }

      // Process the project data using existing processPostData method
      return this.processPostData(projects[0]);
    } catch (error) {
      console.error('Error fetching project by slug:', error);
      return null;
    }
  }

  /**
   * Get projects by category
   */
  async getProjectsByCategory(categoryId, params = {}) {
    return this.getPosts(POST_TYPES.PROJECTS, {
      ...params,
      categories: categoryId
    });
  }

  /**
   * Industrial Applications methods
   */
  async getIndustrialApplications(params = {}) {
    return this.getPosts(POST_TYPES.INDUSTRIAL_APPLICATIONS, params);
  }

  async getIndustrialApplicationBySlug(slug) {
    try {
      const response = await this.makeRequest(`/wp/v2/${POST_TYPES.INDUSTRIAL_APPLICATIONS}?slug=${slug}&_embed=true`);
      return response[0] || null;
    } catch (error) {
      console.error('Error fetching industrial application:', error);
      return null;
    }
  }

  async getIndustrialApplicationsByCategory(categorySlug, params = {}) {
    return this.getPosts(POST_TYPES.INDUSTRIAL_APPLICATIONS, {
      ...params,
      industry_category: categorySlug
    });
  }
}

// Export singleton instance
export const wordpressAPI = new WordPressAPI();
export default wordpressAPI;
