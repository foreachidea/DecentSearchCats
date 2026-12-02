// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: 2026 foreachidea
// SPDX-FileNotice: Part of the ddg-decent-map script.

// ==UserScript==
// @name         DuckDuckGo - Decent Map
// @namespace    https://github.com/foreachidea/ddg-decent-map
// @version      1.0
// @description  Replace DuckDuckGo search header's "Maps" link with "OSM" (OpenStreetMap) and "gMap" (Google Maps) links.
// @match        *://*.duckduckgo.com/*
// @match        *://duckduckgo.com/*
// @homepageURL  https://github.com/foreachidea/ddg-decent-map
// @supportURL   https://github.com/foreachidea/ddg-decent-map/issues
// @updateURL    https://raw.githubusercontent.com/foreachidea/ddg-decent-map/main/ddg-decent-map.user.js
// @downloadURL  https://raw.githubusercontent.com/foreachidea/ddg-decent-map/main/ddg-decent-map.user.js
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function ()
{
  	  
    'use strict';

    function updateHeader()
    {
      	// find DuckDuckGo header
        const header = document.querySelector('#react-duckbar');

        if (!header) return;

      
      	// find 'Maps' link and elements it is nested in
        const mapLink = [...header.querySelectorAll('ul li > a')]
            .find(a => a.textContent.trim() === 'Maps');

        if (!mapLink) return;

        const mapLi = mapLink.closest('li');
        const ul = mapLi?.parentElement;

        if (!mapLi || !ul) return;

      	
      	// get user query
        const query =
            new URLSearchParams(location.search).get('q') ||
            document.querySelector('input[name="q"]')?.value ||
            '';

        if (!query) return;

      	
      	// replace 'Maps' with 'osm' and 'gMap'
        const createTab = (label, baseUrl) =>
        {
            const li = mapLi.cloneNode(false);
            const a = mapLink.cloneNode(false);

            a.textContent = label;
            a.href = baseUrl + encodeURIComponent(query);

            li.appendChild(a);

            return li;
        };

        const osm = createTab(
            'OSM',
            'https://www.openstreetmap.org/search?query='
        );

        const gmap = createTab(
            'gMap',
            'https://www.google.com/maps/search/?api=1&query='
        );

        mapLi.replaceWith(osm, gmap);
      
      	
      	// stop observing page mutations after the links update
      	observer.disconnect();
    }

  
  	// observe page for mutations. header is loaded with react, after page load
    const observer = new MutationObserver(updateHeader);

    observer.observe(document.documentElement,
    {
        childList: true,
        subtree: true
    });
  
})();
