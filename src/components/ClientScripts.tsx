'use client';

import Script from 'next/script';

export default function ClientScripts() {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  return (
    <>
      {/* CookieYes CMP (client-only to avoid SSR/CSR mismatch) */}
      <Script
        id="cookieyes"
        src="https://cdn-cookieyes.com/client_data/104db019f451055530d66c28/script.js"
        strategy="afterInteractive"
      />

      {/* Google Consent Mode v2: default to denied */}
      <Script id="consent-default" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);} 
          gtag('consent', 'default', {
            'ad_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'analytics_storage': 'denied'
          });
          gtag('set', 'ads_data_redaction', true);
        `}
      </Script>

      {/* Google Tag Manager */}
      {gtmId && (
        <Script id="gtm-loader" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){
              w[l]=w[l]||[];w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
              var f=d.getElementsByTagName(s)[0], j=d.createElement(s), dl=l!='dataLayer'?'&l='+l:'';
              j.async=true; j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl; f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${gtmId}');
          `}
        </Script>
      )}
    </>
  );
}
