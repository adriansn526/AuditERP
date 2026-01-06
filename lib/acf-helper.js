/**
 * ACF Helper for fetching custom fields directly from WordPress database
 */

export async function getACFFields(postId, baseURL) {
  try {
    // Since ACF fields are stored as post meta, we need to fetch them differently
    // Let's create a custom endpoint call or use a workaround
    
    const response = await fetch(`${baseURL}/companies/${postId}`);
    const post = await response.json();
    
    // If ACF fields are empty in API, fetch them manually from meta
    if (!post.acf || Object.keys(post.acf).length === 0) {
      // Try to get meta fields directly
      const metaResponse = await fetch(`${baseURL}/companies/${postId}?_fields=meta`);
      const metaData = await metaResponse.json();
      
      if (metaData.meta) {
        // Convert meta array format to object format
        const acfFields = {};
        Object.keys(metaData.meta).forEach(key => {
          if (metaData.meta[key] && metaData.meta[key].length > 0) {
            acfFields[key] = metaData.meta[key][0];
          }
        });
        return acfFields;
      }
    }
    
    return post.acf || {};
  } catch (error) {
    console.error('Error fetching ACF fields:', error);
    return {};
  }
}

export function processCompanyData(company) {
  // Ensure ACF fields are properly formatted
  const acf = company.acf || {};
  
  // If ACF is empty but we have meta data, use that
  if (Object.keys(acf).length === 0 && company.meta) {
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
