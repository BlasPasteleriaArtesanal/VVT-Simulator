/* simulator.js - Shared logic for VVT Appointment Simulator */

(function () {
  // Global Visual Error Catcher for easier debugging
  window.addEventListener('error', function (event) {
    var errorDiv = document.createElement('div');
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '10px';
    errorDiv.style.left = '10px';
    errorDiv.style.right = '10px';
    errorDiv.style.backgroundColor = '#f8d7da';
    errorDiv.style.color = '#721c24';
    errorDiv.style.border = '2px solid #f5c6cb';
    errorDiv.style.borderRadius = '5px';
    errorDiv.style.padding = '15px';
    errorDiv.style.zIndex = '9999999';
    errorDiv.style.fontFamily = 'monospace';
    errorDiv.style.fontSize = '14px';
    errorDiv.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    errorDiv.innerHTML = '<strong>[Error de Simulador]</strong><br>' + 
                         event.message + '<br>' + 
                         'Archivo: ' + event.filename.split('/').pop() + ' (Línea ' + event.lineno + ')<br><br>' +
                         '<button onclick="this.parentNode.remove()" style="background:#721c24;color:#fff;border:none;padding:5px 10px;cursor:pointer;border-radius:3px;">Cerrar</button>';
    document.body.appendChild(errorDiv);
  });

  document.addEventListener('DOMContentLoaded', function () {
    injectBanner();
    injectProgressBarOnLoad();
    initGlobalState();
    setupNavigationInterceptors();
  });

  function injectBanner() {
    if (document.querySelector('.simulator-banner')) return;
    var banner = document.createElement('div');
    banner.className = 'simulator-banner';
    banner.innerHTML = '⚠️ MODO SIMULADOR - ESTA ES UNA PÁGINA DE PRUEBAS / NO ES EL SITIO OFICIAL DE CITAS ⚠️';
    banner.style.position = 'relative';
    document.body.insertBefore(banner, document.body.firstChild);
  }

  function getOrCreateProgressBar() {
    var bar = document.getElementById('sim-progress-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'sim-progress-bar';
      bar.style.position = 'absolute';
      bar.style.bottom = '0';
      bar.style.left = '0';
      bar.style.height = '3px'; // thin line
      bar.style.backgroundColor = '#000091'; // DSFR dark blue
      bar.style.width = '0%';
      bar.style.opacity = '1';
      bar.style.zIndex = '999999';
      bar.style.pointerEvents = 'none';

      var banner = document.querySelector('.simulator-banner');
      if (banner) {
        banner.appendChild(bar);
      } else {
        bar.style.position = 'fixed';
        bar.style.top = '0';
        document.body.appendChild(bar);
      }
    }
    return bar;
  }

  function runProgressBar(duration, callback) {
    var bar = getOrCreateProgressBar();
    bar.style.transition = 'none';
    bar.style.width = '0%';
    bar.style.opacity = '1';
    
    // Force reflow
    void bar.offsetWidth;

    // Phase 1: Go to 80% quickly
    bar.style.transition = 'width ' + (duration * 0.8 / 1000) + 's cubic-bezier(0.1, 0.5, 0.1, 1)';
    bar.style.width = '85%';

    setTimeout(function() {
      // Phase 2: Finish to 100%
      bar.style.transition = 'width ' + (duration * 0.2 / 1000) + 's ease-in';
      bar.style.width = '100%';
    }, duration * 0.8);

    setTimeout(function() {
      if (typeof callback === 'function') {
        callback();
      }
    }, duration);
  }

  function injectProgressBarOnLoad() {
    var bar = getOrCreateProgressBar();
    bar.style.width = '100%';
    setTimeout(function() {
      bar.style.transition = 'opacity 0.4s ease';
      bar.style.opacity = '0';
    }, 400);
  }

  function navigateWithDelay(url) {
    if (!url || url === '#' || url.startsWith('javascript:')) return;
    var isCalendar = url.indexOf('paso3') !== -1 || url.indexOf('Page3') !== -1;
    var duration = isCalendar ? 7000 : 1000;
    
    runProgressBar(duration, function() {
      window.location.href = url;
    });
  }

  function setupNavigationInterceptors() {
    document.addEventListener('click', function(e) {
      var anchor = e.target.closest('a');
      if (anchor && anchor.href) {
        var href = anchor.getAttribute('href');
        if (href && (href.endsWith('.html') || href.includes('.html?')) && !anchor.target) {
          e.preventDefault();
          navigateWithDelay(href);
        }
      }
    }, true);
  }

  // Calculate dynamic appointment date
  function getAvailableAppointmentDate(baseDate) {
    var d = baseDate ? new Date(baseDate) : new Date();
    d.setMonth(d.getMonth() + 1);
    
    var dayOfWeek = d.getDay();
    if (dayOfWeek === 6) {
      d.setDate(d.getDate() + 2);
    } else if (dayOfWeek === 0) {
      d.setDate(d.getDate() + 1);
    }

    var daysEs = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    var monthsEs = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    var dayName = daysEs[d.getDay()];
    var dayNum = d.getDate();
    var monthName = monthsEs[d.getMonth()];
    var year = d.getFullYear();

    return {
      dateObj: d,
      dayName: dayName,
      dayNum: dayNum,
      monthName: monthName,
      year: year,
      fullFormatted: dayName + ' ' + dayNum + ' ' + (monthName.charAt(0).toUpperCase() + monthName.slice(1)),
      longFormatted: dayNum + ' de ' + monthName + ' de ' + year
    };
  }

  function initGlobalState() {
    if (!sessionStorage.getItem('vvt_service')) {
      sessionStorage.setItem('vvt_service', 'VISAS VVT');
    }
    if (!sessionStorage.getItem('vvt_people')) {
      sessionStorage.setItem('vvt_people', '1');
    }
    if (!sessionStorage.getItem('vvt_slot_time')) {
      sessionStorage.setItem('vvt_slot_time', '11h50');
    }
    
    var dateInfo = getAvailableAppointmentDate();
    if (!sessionStorage.getItem('vvt_slot_date')) {
      sessionStorage.setItem('vvt_slot_date', dateInfo.longFormatted);
      sessionStorage.setItem('vvt_slot_day_full', dateInfo.fullFormatted);
      sessionStorage.setItem('vvt_slot_month_year', dateInfo.monthName + ' ' + dateInfo.year);
    }
  }

  window.VVTSimulator = {
    navigate: navigateWithDelay,
    getAvailableAppointmentDate: getAvailableAppointmentDate,
    
    initCaptcha: function (checkboxEl, spinnerEl, checkEl, onVerifiedCallback) {
      var isVerified = false;
      checkboxEl.addEventListener('click', function () {
        if (isVerified) return;
        checkboxEl.style.display = 'none';
        spinnerEl.style.display = 'block';
        
        setTimeout(function () {
          spinnerEl.style.display = 'none';
          checkEl.style.display = 'block';
          isVerified = true;
          if (typeof onVerifiedCallback === 'function') {
            onVerifiedCallback();
          }
        }, 800);
      });
    },

    getState: function () {
      return {
        service: sessionStorage.getItem('vvt_service') || 'VISAS VVT',
        people: sessionStorage.getItem('vvt_people') || '1',
        date: sessionStorage.getItem('vvt_slot_date') || '19 de agosto de 2026',
        dayFull: sessionStorage.getItem('vvt_slot_day_full') || 'Miércoles 19 Agosto',
        monthYear: sessionStorage.getItem('vvt_slot_month_year') || 'agosto 2026',
        time: sessionStorage.getItem('vvt_slot_time') || '11h50',
        name: sessionStorage.getItem('vvt_applicant_name') || '',
        email: sessionStorage.getItem('vvt_applicant_email') || '',
        passport: sessionStorage.getItem('vvt_applicant_passport') || '',
        phone: sessionStorage.getItem('vvt_applicant_phone') || ''
      };
    },

    setState: function (key, value) {
      sessionStorage.setItem('vvt_' + key, value);
    }
  };
})();
