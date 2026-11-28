/* Shared static/runtime SEO. No visual markup is changed. */
(() => {
  'use strict';
  const canonical = data => data.site.url || 'https://learnwithriko.my.id/';
  const t = (value, language = 'id') => value && typeof value === 'object' ? value[language] ?? value.id : value;
  const stringify = value => JSON.stringify(value, null, 2).replace(/[<>&\u2028\u2029]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4,'0')}`);
  function person(data, language = 'id') {
    const [city, region] = String(t(data.profile.location,language)).split(',').map(x=>x.trim());
    return { '@context':'https://schema.org', '@type':'Person', '@id': canonical(data) + '#person', name:data.profile.name, alternateName:t(data.profile.fullName,language), honorificSuffix: `${t(data.profile.academicName,language).replace(data.profile.name,'').replace(/^,\s*/,'')} | ${t(data.profile.credentials,language)}`, jobTitle:'QA Integrator', description:t(data.profile.bio,language), url:canonical(data), image:data.site.image || new URL('assets/images/social-preview.png',canonical(data)).href, address:{'@type':'PostalAddress',addressLocality:city,addressRegion:region||'',addressCountry:'ID'}, sameAs:data.contacts.filter(item=>item.enabled!==false&&!['email','whatsapp'].includes(item.id)&&/^https:\/\//.test(item.url)).map(item=>item.url) };
  }
  function sync(data, language, error = false) {
    const meta = (attribute,key,value) => { let node=document.head.querySelector(`meta[${attribute}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(attribute,key);document.head.append(node);}node.setAttribute('content',value||''); };
    const title = error ? `${t(data.ui.errorPageTitle,language)} / ${data.profile.name}` : t(data.site.title,language);
    const description = error ? t(data.ui.errorDescription,language) : t(data.site.description,language);
    meta('name','author',data.profile.name);meta('name','keywords',t(data.site.keywords,language)||'Riko Firnando, QA Integrator, Quality Assurance, Manual Testing, Automation Testing, Tangerang');
    meta('name','twitter:card','summary_large_image');meta('name','twitter:title',title);meta('name','twitter:description',description);meta('name','twitter:image',person(data,language).image);
    meta('property','og:image',person(data,language).image);meta('property','og:image:width','1200');meta('property','og:image:height','630');meta('property','og:image:alt',`${data.profile.name} — QA Integrator`);meta('property','og:locale',language==='id'?'id_ID':'en_US');
    if(!error){let link=document.querySelector('link[rel="canonical"]');if(!link){link=document.createElement('link');link.rel='canonical';document.head.append(link);}link.href=canonical(data);meta('property','og:url',canonical(data));let schema=document.getElementById('person-schema');if(!schema){schema=document.createElement('script');schema.type='application/ld+json';schema.id='person-schema';document.head.append(schema);}schema.textContent=stringify(person(data,language));}
  }
  window.PortfolioSEO=Object.freeze({canonical,person,stringify,sync});
})();
