// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: 2026 foreachidea
// SPDX-FileNotice: Part of the ddg-decent-search-cats script.

// ==UserScript==
// @name         DuckDuckGo - Decent Search Cats
// @namespace    https://github.com/foreachidea/ddg-decent-search-cats
// @version      2.1
// @description  Rebuild DuckDuckGo search category navigation: All, Images, Videos and adding Open Street Maps and Google Maps. News, Shopping and vertical More menu removed. 
// @match        *://*.duckduckgo.com/*
// @match        *://duckduckgo.com/*
// @homepageURL  https://github.com/foreachidea/ddg-decent-search-cats
// @updateURL    https://raw.githubusercontent.com/foreachidea/ddg-decent-search-cats/main/ddg-decent-search-cats.user.js
// @downloadURL  https://raw.githubusercontent.com/foreachidea/ddg-decent-search-cats/main/ddg-decent-search-cats.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==


(function ()
{
    'use strict';

    // --------------------------------------------------
    // Configuration
    // --------------------------------------------------

    const CFG =
    {
        selectors:
        {
            categoryList: '#react-duckbar ul:first-of-type',
            searchInput: 'input[name="q"]'
        },

        classes:
        {
            categoryItem: 'kFFXe30DOpq5j1hbWU1q uHPaz1NVFLwooyN_82Xl kt6UuUXSyv0OuHss0m3B CacXtJfGtE47SYE_l9Hn',
            active: 'SnptgjT2zdOhGYfNng6g'
        },

        categories:
        [
            {
                label: 'Images',
                ia: 'images',
                url: query => createDuckDuckGoUrl(query, 'images')
            },
            {
                label: 'Videos',
                ia: 'videos',
                url: query => createDuckDuckGoUrl(query, 'videos')
            },
            {
                label: 'Open Street Map',
                url: query => `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`
            },
            {
                label: 'Google Map',
                url: query => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
            }
        ]
    };
	
	let duckbarObserver = null;


    // --------------------------------------------------
    // URL generation
    // --------------------------------------------------

    function createDuckDuckGoUrl(query, category)
    {
        const url = new URL('https://duckduckgo.com/');

        url.searchParams.set('t', 'ffab');
        url.searchParams.set('q', query);
        url.searchParams.set('ia', category);
        url.searchParams.set('iax', category);

        return url.href;
    }


    function getSearchQuery()
    {
        return new URLSearchParams(location.search).get('q')
            || document.querySelector(CFG.selectors.searchInput)?.value
            || '';
    }


    // --------------------------------------------------
    // DOM utilities
    // --------------------------------------------------

    function createCategory(item, activeCategory)
    {
        const li = document.createElement('li');
        const a = document.createElement('a');

        a.className = CFG.classes.categoryItem;
        a.textContent = item.label;
        a.href = item.url(getSearchQuery());

        if (item.ia)
        {
            a.dataset.ia = item.ia;
        }

        a.classList.toggle(
            CFG.classes.active,
            Boolean(item.ia && item.ia === activeCategory)
        );

        li.appendChild(a);

        return li;
    }


    function hideDefaultCategories(container)
    {
        [...container.children].slice(1).forEach(item =>
        {
            item.style.display = 'none';
        });
    }


    function hideMoreButton(container)
    {
        const moreButton = [...container.querySelectorAll('button')]
            .find(button => button.textContent.trim() === 'More');

        moreButton?.closest('li')?.style.setProperty('display', 'none');
    }


    // --------------------------------------------------
    // Navigation
    // --------------------------------------------------

    function renderNavigation(container)
    {
        const activeCategory = new URLSearchParams(location.search).get('ia');

        hideDefaultCategories(container);

        CFG.categories.forEach(item =>
        {
            container.appendChild(createCategory(item, activeCategory));
        });
    }
	
	function observeCategoryList(container)
    {
        duckbarObserver?.disconnect();

        duckbarObserver = new MutationObserver(() =>
        {
            hideMoreButton(container);
        });

        duckbarObserver.observe(container,
        {
            childList: true,
            subtree: true
        });
    }


    function resetNavigation(container)
    {
        container.querySelectorAll('li:not(:first-child) a').forEach(link =>
        {
            link.classList.remove(CFG.classes.active);
        });

        hideMoreButton(container);
        observeCategoryList(container);
    }


    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------

    function initialise()
    {
        const container = document.querySelector(CFG.selectors.categoryList);

        if (!container || container.children.length <= 1)
        {
            return false;
        }

        renderNavigation(container);
		hideMoreButton(container);
        observeCategoryList(container);

        return true;
    }


    function observeHeader()
    {
        const observer = new MutationObserver(() =>
        {
            if (initialise())
            {
                observer.disconnect();
            }
        });

        observer.observe(document.documentElement,
        {
            childList: true,
            subtree: true
        });

        // Handle case where header already exists.
        if (initialise())
        {
            observer.disconnect();
        }
    }


    function handleAllClick()
    {
        const container = document.querySelector(CFG.selectors.categoryList);

        if (container)
        {
            resetNavigation(container);
        }
    }


    // --------------------------------------------------
    // Start
    // --------------------------------------------------

    observeHeader();

    document.addEventListener('click', event =>
    {
        const allLink = event.target.closest('#react-duckbar ul:first-of-type li:first-child a');

        if (allLink)
        {
            handleAllClick();
        }
    });

})();
