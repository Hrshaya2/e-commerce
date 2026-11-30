import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/storefront/Navbar';
import { Footer } from '@/components/storefront/Footer';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { getStoreSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ElectroDealz.lk | Sri Lanka’s #1 Genuine Tech & Gadget Store',
  description:
    'Shop 100% genuine smartwatches, ANC earbuds, JBL speakers, and GaN chargers in Sri Lanka. Split into 3x 0% installments with Koko, Mintpay & Payzy. Same-day Colombo delivery.',
};

const STRIP_EXTENSION_ATTRS_SCRIPT = `(function(){function c(e){if(!e||!e.attributes)return;for(var i=e.attributes.length-1;i>=0;i--){var n=e.attributes[i].name;if(n==='bis_skin_checked'||n==='bis_register'||n.indexOf('bis_')===0||n.indexOf('__processed_')===0){e.removeAttribute(n);}}}function a(){var l=document.getElementsByTagName('*');for(var i=0;i<l.length;i++)c(l[i]);}a();var o=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='attributes'&&m.target){c(m.target);}else if(m.type==='childList'&&m.addedNodes){for(var j=0;j<m.addedNodes.length;j++){var nd=m.addedNodes[j];if(nd&&nd.nodeType===1){c(nd);var s=nd.getElementsByTagName?nd.getElementsByTagName('*'):[];for(var k=0;k<s.length;k++)c(s[k]);}}}}});o.observe(document.documentElement,{attributes:true,childList:true,subtree:true});document.addEventListener('DOMContentLoaded',a,true);window.addEventListener('load',function(){a();setTimeout(function(){o.disconnect();},5000);});})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteData = await getStoreSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans" suppressHydrationWarning>
        <Navbar siteData={siteData} />
        <CartDrawer />
        <main className="flex-1">{children}</main>
        <Footer siteData={siteData} />
      </body>
    </html>
  );
}
