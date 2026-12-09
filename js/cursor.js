/**
 * ====================================================================
 * DYNAMIC CONTRAST SPARKLE CURSOR
 * ====================================================================
 */

(function() {
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var H = document.documentElement;
  var CUR = {
    "#D37F0F": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%23D37F0F'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16",
    "#C1541B": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%23C1541B'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16",
    "#9F3223": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%239F3223'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16",
    "#672F25": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%23672F25'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16",
    "#382F2D": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%23382F2D'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16",
    "#F1E3B1": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'22'%20height%3D'31'%20viewBox%3D'-2%20-1%2024%2034'%3E%3Cdefs%3E%3Cfilter%20id%3D's'%20x%3D'-30%25'%20y%3D'-30%25'%20width%3D'160%25'%20height%3D'160%25'%3E%3CfeDropShadow%20dx%3D'0.6'%20dy%3D'0.9'%20stdDeviation%3D'0.7'%20flood-color%3D'%23382F2D'%20flood-opacity%3D'.55'%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20d%3D'M11.6%200.6%20C10.47%2013.68%2011.26%2015.36%2018.2%2014.6%20C11.22%2016.33%2010.07%2018.34%208.6%2031.4%20C9.56%2018.33%208.74%2016.65%201.8%2017.4%20C8.78%2015.67%209.96%2013.65%2011.6%200.6%20Z'%20fill%3D'%23F1E3B1'%20filter%3D'url(%23s)'%2F%3E%3C%2Fsvg%3E\") 11 16"
  };

  var ORD = ['#D37F0F', '#C1541B', '#9F3223', '#672F25', '#382F2D', '#F1E3B1'];

  function lin(v) {
    v = v / 255;
    return v > 0.03928 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92;
  }
  function lum(c) {
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  }
  function hex(h) {
    return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    return x > y ? (x + 0.05) / (y + 0.05) : (y + 0.05) / (x + 0.05);
  }
  function pick(bg) {
    var best = ORD[0], br = 0;
    for (var i = 0; i < ORD.length; i++) {
      var r = ratio(hex(ORD[i]), bg);
      if (r >= 3) return ORD[i];
      if (r > br) { br = r; best = ORD[i]; }
    }
    return best;
  }

  var cur = '#D37F0F';
  H.style.setProperty('--fdmcur', CUR[cur]);

  document.addEventListener('mousemove', function(e) {
    var el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el) return;
    var bg = window.getComputedStyle(el).backgroundColor;
    var rgb = bg.match(/\d+/g);
    if (rgb && rgb.length >= 3) {
      var chosen = pick([parseInt(rgb[0]), parseInt(rgb[1]), parseInt(rgb[2])]);
      if (chosen !== cur) {
        cur = chosen;
        H.style.setProperty('--fdmcur', CUR[cur]);
      }
    }
  }, { passive: true });
})();
