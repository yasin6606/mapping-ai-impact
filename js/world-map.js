(function () {
  'use strict';

  var root = document.documentElement;
  var themeKey = 'insights-theme';
  var regions = {
    us: {
      name: 'United States',
      value: 183,
      description: 'The Energy page identifies the United States as the largest share in its recent IEA-style regional breakdown.',
      context: 'The regional chart lists the United States at about 183 TWh, ahead of China and Europe.',
      caveat: 'This rounded regional estimate is not a facility-level measurement or a footprint for an individual data centre.',
      relatedPage: 'energy.html',
      relatedLabel: 'Explore energy demand and scenarios →'
    },
    china: {
      name: 'China',
      value: 102,
      description: 'The Energy page places China after the United States in its recent IEA-style regional breakdown.',
      context: 'The regional chart lists China at about 102 TWh, after the United States.',
      caveat: 'This rounded regional estimate is not a facility-level measurement or a footprint for an individual data centre.',
      relatedPage: 'energy.html',
      relatedLabel: 'Explore energy demand and scenarios →'
    },
    europe: {
      name: 'Europe',
      value: 68,
      description: 'The Energy page places Europe after the United States and China in its recent IEA-style regional breakdown.',
      context: 'The Europe page identifies the UK, Germany, France and the Netherlands among the region’s densest data-centre markets. It also notes that facility counts describe distribution, not electricity use.',
      caveat: 'The ~68 TWh figure is a rounded regional estimate, not the footprint of any one country or facility. National electricity mixes also differ.',
      relatedPage: 'europe.html',
      relatedLabel: 'Explore European location and grid context →'
    },
    'asia-pacific': {
      name: 'Asia Pacific*',
      value: 150,
      description: 'The Energy page shows Asia Pacific as a bloc estimate and notes that the region includes China.',
      context: 'The regional chart lists Asia Pacific at about 150 TWh as a bloc.',
      caveat: 'Asia Pacific includes China, so this estimate overlaps the separate China value and must not be added to it.',
      relatedPage: 'energy.html',
      relatedLabel: 'Explore energy demand and scenarios →'
    }
  };
  var globalEstimates = [
    { year: 2020, value: 269, status: 'Historical / recent estimate' },
    { year: 2023, value: 361, status: 'Historical / recent estimate' },
    { year: 2024, value: 416, status: 'Recent estimate' },
    { year: 2025, value: 485, status: 'Recent estimate' },
    { year: 2030, value: 950, status: 'Base-case projection' }
  ];

  function syncTheme() {
    var dark = root.getAttribute('data-theme') !== 'light';
    document.querySelectorAll('.theme-toggle, .theme-toggle-fixed').forEach(function (button) {
      button.textContent = dark ? '☀' : '☾';
      button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  try {
    var savedTheme = localStorage.getItem(themeKey);
    if (savedTheme === 'light' || savedTheme === 'dark') root.setAttribute('data-theme', savedTheme);
  } catch (_) {
    // Theme controls still work for this page session when storage is unavailable.
  }
  syncTheme();
  document.querySelectorAll('.theme-toggle, .theme-toggle-fixed').forEach(function (button) {
    button.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem(themeKey, next);
      } catch (_) {
        // The selected theme remains applied to the current page.
      }
      syncTheme();
    });
  });

  function selectRegion(id) {
    var region = regions[id];
    if (!region) return;
    document.querySelectorAll('[data-region]').forEach(function (control) {
      var selected = control.getAttribute('data-region') === id;
      control.setAttribute('aria-pressed', selected ? 'true' : 'false');
      control.classList.toggle('is-selected', selected);
    });
    document.getElementById('region-title').textContent = region.name;
    document.getElementById('region-value').textContent = '~' + region.value + ' TWh';
    document.getElementById('region-description').textContent = region.description;
    document.getElementById('region-context').textContent = region.context;
    document.getElementById('region-caveat').textContent = region.caveat;
    var relatedLink = document.getElementById('region-link');
    relatedLink.href = region.relatedPage;
    relatedLink.textContent = region.relatedLabel;
  }

  var largestRegionalValue = Math.max.apply(null, Object.keys(regions).map(function (id) {
    return regions[id].value;
  }));
  document.querySelectorAll('.map-marker').forEach(function (marker) {
    var radius = 26 * Math.sqrt(Number(marker.getAttribute('data-value')) / largestRegionalValue);
    marker.querySelector('.marker-bubble').setAttribute('r', radius.toFixed(2));
  });

  // Draw the legend circles at the size the matching bubbles have on screen.
  function sizeLegend() {
    var map = document.getElementById('world-map');
    var scale = map.getBoundingClientRect().width / map.viewBox.baseVal.width;
    [['.legend-bubble-small', regions.europe.value], ['.legend-bubble-large', regions.us.value]].forEach(function (item) {
      var bubble = document.querySelector(item[0]);
      var size = (2 * 26 * Math.sqrt(item[1] / largestRegionalValue) * scale).toFixed(1) + 'px';
      bubble.style.width = size;
      bubble.style.height = size;
    });
  }
  sizeLegend();
  window.addEventListener('resize', sizeLegend);

  document.querySelectorAll('.region-choice').forEach(function (button) {
    button.addEventListener('click', function () {
      selectRegion(button.getAttribute('data-region'));
    });
  });
  document.querySelectorAll('.map-marker').forEach(function (marker) {
    marker.addEventListener('click', function () {
      selectRegion(marker.getAttribute('data-region'));
    });
    marker.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectRegion(marker.getAttribute('data-region'));
      }
    });
  });

  function selectYear(index) {
    var estimate = globalEstimates[index];
    if (!estimate) return;
    document.getElementById('year-slider').value = index;
    document.getElementById('global-value').textContent = estimate.value + ' TWh';
    document.getElementById('global-period-label').textContent = estimate.year + ' · ' + estimate.status.toLowerCase();
    document.getElementById('map-global-total').firstChild.textContent = estimate.value + ' ';
    document.getElementById('map-global-year').textContent = estimate.year + ' · ' + estimate.status.toLowerCase();
    document.getElementById('global-period-note').textContent = estimate.status === 'Base-case projection'
      ? 'IEA-style Base-case projection for all data centres, not an AI-only estimate.'
      : 'Worldwide data-centre electricity consumption; not an AI-only estimate.';

    document.querySelectorAll('[data-year-index]').forEach(function (control) {
      var selected = Number(control.getAttribute('data-year-index')) === index;
      control.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    document.querySelectorAll('.trend-point').forEach(function (point) {
      var selected = Number(point.getAttribute('data-year-index')) === index;
      point.classList.toggle('is-current', selected);
      point.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function drawGlobalTrend() {
    var x = function (year) { return 56 + (year - 2020) / 10 * 744; };
    var y = function (value) { return 170 - value / 1000 * 125; };
    var history = globalEstimates.slice(0, 4);
    var projection = globalEstimates.slice(3);
    function pathFor(data) {
      return data.map(function (estimate, index) {
        return (index === 0 ? 'M' : 'L') + x(estimate.year).toFixed(1) + ',' + y(estimate.value).toFixed(1);
      }).join(' ');
    }
    document.getElementById('trend-history').setAttribute('d', pathFor(history));
    document.getElementById('trend-projection').setAttribute('d', pathFor(projection));

    var group = document.getElementById('trend-points');
    globalEstimates.forEach(function (estimate, index) {
      var point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      point.setAttribute('class', 'trend-point' + (estimate.year === 2030 ? ' trend-point-projection' : ''));
      point.setAttribute('cx', x(estimate.year));
      point.setAttribute('cy', y(estimate.value));
      point.setAttribute('r', 6);
      point.setAttribute('tabindex', '0');
      point.setAttribute('role', 'button');
      point.setAttribute('data-year-index', index);
      point.setAttribute('data-projected', estimate.year === 2030 ? 'true' : 'false');
      point.setAttribute('aria-label', estimate.year + ': ' + estimate.value + ' terawatt-hours, ' + estimate.status);
      point.setAttribute('aria-pressed', 'false');
      var title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = estimate.year + ': ' + estimate.value + ' TWh · ' + estimate.status;
      point.appendChild(title);
      point.addEventListener('click', function () { selectYear(index); });
      point.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectYear(index);
        }
      });
      group.appendChild(point);

      var label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('class', 'trend-year-label');
      label.setAttribute('x', x(estimate.year));
      label.setAttribute('y', 195);
      label.textContent = estimate.year;
      group.appendChild(label);
    });
  }

  document.querySelectorAll('.year-buttons button').forEach(function (button) {
    button.addEventListener('click', function () {
      selectYear(Number(button.getAttribute('data-year-index')));
    });
  });
  document.getElementById('year-slider').addEventListener('input', function (event) {
    selectYear(Number(event.target.value));
  });
  drawGlobalTrend();
  selectYear(2);
  selectRegion('us');
  // Browsers may restore the slider position on reload or back navigation.
  window.addEventListener('pageshow', function () {
    selectYear(Number(document.getElementById('year-slider').value));
  });

  fetch('../assets/world-land.svg')
    .then(function (response) {
      if (!response.ok) throw new Error('World map geometry could not be loaded.');
      return response.text();
    })
    .then(function (source) {
      var documentMap = new DOMParser().parseFromString(source, 'image/svg+xml');
      var land = documentMap.getElementById('world-land');
      if (!land || documentMap.querySelector('parsererror')) throw new Error('World map geometry is invalid.');
      document.getElementById('map-land').appendChild(document.importNode(land, true));
      document.getElementById('map-status').textContent = 'World geography loaded · 177 countries and territories';
    })
    .catch(function (error) {
      console.error('World map:', error);
      document.getElementById('map-status').textContent = 'World geography is unavailable; regional estimates remain listed below.';
    });
})();
