import Head from 'next/head';

interface SEOData {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  focusKeyword: string;
  robots: string;
  schemaType: string;
}

interface SEOHeadProps {
  seo?: SEOData;
  pageTitle?: string;
  pageDescription?: string;
  canonicalUrl?: string;
  siteName?: string;
  siteUrl?: string;
}

export default function SEOHead({ 
  seo, 
  pageTitle,
  pageDescription,
  canonicalUrl,
  siteName = "IntraConstruct.ro",
  siteUrl = "https://intraconstruct.ro" 
}: SEOHeadProps) {
  const title = seo?.title || pageTitle || siteName;
  const description = seo?.description || pageDescription || "Portal de construcții din România";
  // Build canonical: prefer explicit seo.canonical, else canonicalUrl.
  // Accept absolute URLs; if relative path, prefix with siteUrl.
  const rawCanonical = seo?.canonical || canonicalUrl || '/';
  const isAbs = /^https?:\/\//i.test(rawCanonical);
  const canonical = isAbs ? rawCanonical : `${siteUrl.replace(/\/$/, '')}${rawCanonical.startsWith('/') ? '' : '/'}${rawCanonical}`;
  const robots = seo?.robots || "index, follow";

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonical} />
      {seo?.focusKeyword && <meta name="keywords" content={seo.focusKeyword} />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={seo?.ogTitle || title} />
      <meta property="og:description" content={seo?.ogDescription || description} />
      <meta property="og:site_name" content={siteName} />
      {(() => {
        const fallbackOg = `${siteUrl.replace(/\/$/, '')}/og-default.jpg`;
        const ogImage = seo?.ogImage || fallbackOg;
        return (
          <>
            <meta property="og:image" content={ogImage} />
            <meta property="og:image:alt" content={seo?.ogTitle || title} />
          </>
        );
      })()}

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonical} />
      <meta property="twitter:title" content={seo?.twitterTitle || title} />
      <meta property="twitter:description" content={seo?.twitterDescription || description} />
      {(() => {
        const fallbackOg = `${siteUrl.replace(/\/$/, '')}/og-default.jpg`;
        const twImage = seo?.twitterImage || seo?.ogImage || fallbackOg;
        return <meta property="twitter:image" content={twImage} />;
      })()}

      {/* Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": seo?.schemaType || "WebPage",
            "name": title,
            "description": description,
            "url": canonical,
            ...(seo?.ogImage && { "image": seo.ogImage }),
            "publisher": {
              "@type": "Organization",
              "name": siteName,
              "url": siteUrl
            }
          })
        }}
      />
    </Head>
  );
}
