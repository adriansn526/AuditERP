/**
 * SEO Clusters Configuration
 * Centralized configuration for all service clusters
 */

export const SEO_CLUSTERS = {
  'cnc-laser': {
    id: 'cnc-laser',
    name: 'CNC Laser',
    pillarPage: '/cnc-laser',
    clusterPage: '/blog/cluster/cnc-laser',
    focusKeyword: 'tăiere laser cnc',
    description: 'Servicii specializate de tăiere laser CNC pentru table metalice',
    priority: 1, // Highest priority
    status: 'active',
    articles: [
      {
        slug: 'ghid-complet-materiale-taiere-laser-cnc',
        title: 'Ghid Complet: Ce Materiale Pot Fi Tăiate cu Laserul CNC',
        focusKeyword: 'materiale tăiere laser cnc',
        type: 'pillar',
        status: 'published',
        wordCount: 319
      },
      {
        slug: 'dxf-vs-dwg-diferente-taiere-laser',
        title: 'DXF vs DWG: Care Format Este Cel Mai Bun pentru Tăiere Laser',
        focusKeyword: 'dxf vs dwg tăiere laser',
        type: 'technical',
        status: 'published',
        wordCount: 250
      },
      {
        slug: 'precizie-taiere-laser-factori-influenta',
        title: 'Factorii Care Influențează Precizia în Tăierea Laser CNC',
        focusKeyword: 'precizie tăiere laser factori',
        type: 'technical',
        status: 'published',
        wordCount: 280
      },
      {
        slug: 'costuri-taiere-laser-romania-2025',
        title: 'Analiza Costurilor pentru Tăiere Laser în România 2025',
        focusKeyword: 'costuri tăiere laser romania 2025',
        type: 'commercial',
        status: 'published',
        wordCount: 298
      },
      {
        slug: 'taiere-laser-signage-litere-volumetrice',
        title: 'Tăiere Laser pentru Signage: Litere Volumetrice și Panouri',
        focusKeyword: 'tăiere laser signage litere volumetrice',
        type: 'application',
        status: 'published',
        wordCount: 256
      }
      // TODO: Add remaining 7 articles
    ]
  },

  'taiere-plasma': {
    id: 'taiere-plasma',
    name: 'Tăiere Plasmă',
    pillarPage: '/taiere-plasma',
    clusterPage: '/blog/cluster/taiere-plasma',
    focusKeyword: 'tăiere plasmă cnc',
    description: 'Servicii profesionale de tăiere cu plasmă pentru table groase',
    priority: 2,
    status: 'planned',
    articles: [
      {
        slug: 'ghid-complet-taiere-plasma-cnc',
        title: 'Ghid Complet: Tăiere Plasmă CNC - Tot Ce Trebuie Să Știi',
        focusKeyword: 'tăiere plasmă cnc',
        type: 'pillar',
        status: 'draft'
      },
      {
        slug: 'laser-vs-plasma-comparatie-detaliata',
        title: 'Laser vs Plasmă: Care Tehnologie Este Potrivită Pentru Proiectul Tău',
        focusKeyword: 'laser vs plasmă comparație',
        type: 'comparison',
        status: 'draft'
      },
      {
        slug: 'materiale-taiere-plasma-grosimi-maxime',
        title: 'Materiale și Grosimi Maxime pentru Tăiere cu Plasmă',
        focusKeyword: 'materiale tăiere plasmă grosimi',
        type: 'technical',
        status: 'draft'
      },
      {
        slug: 'costuri-taiere-plasma-romania-2025',
        title: 'Costuri Tăiere Plasmă în România 2025 - Analiză Completă',
        focusKeyword: 'costuri tăiere plasmă romania',
        type: 'commercial',
        status: 'draft'
      },
      {
        slug: 'aplicatii-industriale-taiere-plasma',
        title: 'Aplicații Industriale ale Tăierii cu Plasmă',
        focusKeyword: 'aplicații tăiere plasmă industriale',
        type: 'application',
        status: 'draft'
      }
      // TODO: Add remaining 7 articles
    ]
  },

  'indoire-table': {
    id: 'indoire-table',
    name: 'Îndoire Table',
    pillarPage: '/indoire-table',
    clusterPage: '/blog/cluster/indoire-table',
    focusKeyword: 'îndoire table cnc',
    description: 'Servicii specializate de îndoire table metalice cu prese CNC',
    priority: 3,
    status: 'planned',
    articles: [
      {
        slug: 'ghid-complet-indoire-table-cnc',
        title: 'Ghid Complet: Îndoire Table CNC - Tehnici și Aplicații',
        focusKeyword: 'îndoire table cnc',
        type: 'pillar',
        status: 'draft'
      },
      {
        slug: 'calculul-razei-indoire-table-metalice',
        title: 'Cum Se Calculează Raza de Îndoire pentru Table Metalice',
        focusKeyword: 'calcul rază îndoire table',
        type: 'technical',
        status: 'draft'
      },
      {
        slug: 'tolerante-precizie-indoire-cnc',
        title: 'Toleranțe și Precizie în Îndoirea CNC a Tablelor',
        focusKeyword: 'toleranțe îndoire cnc precizie',
        type: 'technical',
        status: 'draft'
      }
      // TODO: Add remaining 9 articles
    ]
  },

  'sudura': {
    id: 'sudura',
    name: 'Sudură Profesională',
    pillarPage: '/sudura-profesionala',
    clusterPage: '/blog/cluster/sudura',
    focusKeyword: 'sudură profesională',
    description: 'Servicii complete de sudură TIG, MIG/MAG și sudură robotizată',
    priority: 4,
    status: 'planned',
    articles: [
      {
        slug: 'ghid-complet-sudura-profesionala',
        title: 'Ghid Complet: Sudură Profesională - Tipuri și Aplicații',
        focusKeyword: 'sudură profesională tipuri',
        type: 'pillar',
        status: 'draft'
      },
      {
        slug: 'tig-vs-mig-mag-comparatie-sudura',
        title: 'TIG vs MIG/MAG: Care Metodă de Sudură Este Potrivită',
        focusKeyword: 'tig vs mig mag comparație',
        type: 'comparison',
        status: 'draft'
      }
      // TODO: Add remaining 10 articles
    ]
  },

  'vopsire': {
    id: 'vopsire',
    name: 'Vopsire Electrostatică',
    pillarPage: '/vopsire-electrostatica',
    clusterPage: '/blog/cluster/vopsire',
    focusKeyword: 'vopsire electrostatică',
    description: 'Servicii profesionale de vopsire electrostatică cu pulbere',
    priority: 5,
    status: 'planned',
    articles: [
      {
        slug: 'ghid-complet-vopsire-electrostatica',
        title: 'Ghid Complet: Vopsire Electrostatică cu Pulbere',
        focusKeyword: 'vopsire electrostatică pulbere',
        type: 'pillar',
        status: 'draft'
      },
      {
        slug: 'avantaje-vopsire-electrostatica-vs-lichida',
        title: 'Vopsire Electrostatică vs Vopsire Lichidă: Avantaje și Dezavantaje',
        focusKeyword: 'vopsire electrostatică vs lichidă',
        type: 'comparison',
        status: 'draft'
      }
      // TODO: Add remaining 10 articles
    ]
  }
};

/**
 * Get cluster configuration by ID
 */
export function getCluster(clusterId) {
  return SEO_CLUSTERS[clusterId] || null;
}

/**
 * Get all active clusters
 */
export function getActiveClusters() {
  return Object.values(SEO_CLUSTERS).filter(cluster => cluster.status === 'active');
}

/**
 * Get all clusters sorted by priority
 */
export function getAllClustersSorted() {
  return Object.values(SEO_CLUSTERS).sort((a, b) => a.priority - b.priority);
}

/**
 * Get cluster statistics
 */
export function getClusterStats(clusterId) {
  const cluster = getCluster(clusterId);
  if (!cluster) return null;

  const published = cluster.articles.filter(a => a.status === 'published').length;
  const draft = cluster.articles.filter(a => a.status === 'draft').length;
  const total = cluster.articles.length;
  const completion = total > 0 ? Math.round((published / total) * 100) : 0;

  return {
    clusterId,
    name: cluster.name,
    published,
    draft,
    total,
    completion,
    status: cluster.status
  };
}

/**
 * Get overall SEO strategy statistics
 */
export function getOverallStats() {
  const clusters = Object.values(SEO_CLUSTERS);
  const totalArticles = clusters.reduce((sum, c) => sum + c.articles.length, 0);
  const publishedArticles = clusters.reduce((sum, c) => 
    sum + c.articles.filter(a => a.status === 'published').length, 0
  );
  const activeClusters = clusters.filter(c => c.status === 'active').length;
  const plannedClusters = clusters.filter(c => c.status === 'planned').length;

  return {
    totalClusters: clusters.length,
    activeClusters,
    plannedClusters,
    totalArticles,
    publishedArticles,
    overallCompletion: totalArticles > 0 ? Math.round((publishedArticles / totalArticles) * 100) : 0
  };
}

export default SEO_CLUSTERS;
