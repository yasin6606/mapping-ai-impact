(function () {
  'use strict';

  var root = document.documentElement;
  var themeKey = 'insights-theme';
  var regions = {
    us: {
      name: 'United States',
      value: 183,
      description: 'The project’s Energy page gives an approximate recent-year value of 183 TWh for the United States.'
    },
    china: {
      name: 'China',
      value: 102,
      description: 'The project’s Energy page gives an approximate recent-year value of 102 TWh for China.'
    },
    europe: {
      name: 'Europe',
      value: 68,
      description: 'The project’s Energy page gives an approximate recent-year value of 68 TWh for Europe.'
    },
    'asia-pacific': {
      name: 'Asia Pacific*',
      value: 150,
      description: 'The project’s Energy page gives an approximate recent-year value of 150 TWh for Asia Pacific as a bloc. This bloc includes China and overlaps the China estimate.'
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
  }

  var largestRegionalValue = Math.max.apply(null, Object.keys(regions).map(function (id) {
    return regions[id].value;
  }));
  document.querySelectorAll('.map-marker').forEach(function (marker) {
    var radius = 26 * Math.sqrt(Number(marker.getAttribute('data-value')) / largestRegionalValue);
    marker.querySelector('.marker-bubble').setAttribute('r', radius.toFixed(2));
  });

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
