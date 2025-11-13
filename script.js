$(document).ready(function() {

  // === TABS ===
  $('.tab-btn').on('click', function() {
    const tab = $(this).data('tab');
    $('.tab-btn').removeClass('active');
    $('.tab-content').removeClass('active');
    $(this).addClass('active');
    $('#' + tab).addClass('active');
  });

  // === SCROLL (jQuery) ===
  $('a[href^="#"]').on('click', function(e) {
    const target = this.getAttribute('href');
    if (target.length > 1 && $(target).length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: $(target).offset().top }, 600);
    }
  });

  // === AJAX: 3 ЦИТАТЫ ЧЕРЕЗ API (БЫСТРО + КЭШ) ===
  let quoteCache = [];
  let currentIndex = 0;

  $('#loadQuote').on('click', function() {
    const $btn = $(this);
    const $next = $('#nextQuote');

    if (quoteCache.length >= 3) {
      showQuote(0);
      $next.show();
      return;
    }

    $btn.text('LOADING...').prop('disabled', true);
    $('.quote-item').removeClass('active').find('.text').text('...').end().find('.author').text('—');

    const API = 'https://api.quotable.io/quotes/random?limit=3&tags=technology|science';
    const PROXY = 'https://api.allorigins.win/get?url=';

    $.ajax({
      url: PROXY + encodeURIComponent(API),
      method: 'GET',
      cache: false,
      timeout: 5000
    })
    .done(function(res) {
      try {
        const data = JSON.parse(res.contents);
        if (Array.isArray(data) && data.length >= 3) {
          quoteCache = data.map(q => ({ text: q.content, author: q.author }));
          localStorage.setItem('quoteCache', JSON.stringify(quoteCache));
          showQuote(0);
          $next.show();
        } else throw '';
      } catch { fallback(); }
    })
    .fail(fallback)
    .always(() => {
      $btn.text('LOAD QUOTES').prop('disabled', false);
    });

    function fallback() {
      quoteCache = [
        { text: "Technology is best when it brings people together.", author: "Matt Mullenweg" },
        { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
        { text: "The advance of technology is based on making it fit in so that you don't really even notice it.", author: "Bill Gates" }
      ];
      showQuote(0);
      $next.show();
    }
  });

  $('#nextQuote').on('click', function() {
    currentIndex = (currentIndex + 1) % 3;
    showQuote(currentIndex);
  });

  function showQuote(i) {
    $('.quote-item').removeClass('active');
    $(`#quote-${i + 1} .text`).text(quoteCache[i].text);
    $(`#quote-${i + 1} .author`).text('— ' + quoteCache[i].author);
    $(`#quote-${i + 1}`).addClass('active');
  }

  // Кэш при загрузке
  $(window).on('load', () => {
    const cached = localStorage.getItem('quoteCache');
    if (cached) {
      try {
        quoteCache = JSON.parse(cached);
        if (quoteCache.length >= 3) {
          showQuote(0);
          $('#nextQuote').show();
        }
      } catch { localStorage.removeItem('quoteCache'); }
    }
  });

  // === DRAG & DROP ===
  $('#draggable').draggable({
    containment: 'document',
    cursor: 'grabbing',
    revert: false,
    helper: 'clone',
    appendTo: 'body',
    zIndex: 10000,
    start: function() {
      $(this).addClass('dragging');
      $('.ui-draggable-dragging').css({
        boxShadow: '0 12px 30px rgba(255,255,255,0.25)',
        transform: 'rotate(5deg) scale(1.05)',
        opacity: 0.95
      });
    },
    drag: function(e, ui) {
      ui.helper.css('transform', 'rotate(5deg) scale(1.05)');
    },
    stop: function() {
      $(this).removeClass('dragging');
    }
  });

  $('#dropzone').droppable({
    accept: '#draggable',
    tolerance: 'pointer',
    activeClass: 'ui-droppable-active',
    hoverClass: 'ui-droppable-hover',
    drop: function(e, ui) {
      const $dropzone = $(this);
      const $clone = ui.helper;
      $clone.css({
        position: 'absolute',
        left: $dropzone.width() / 2 - $clone.width() / 2,
        top: $dropzone.height() / 2 - $clone.height() / 2,
        transform: 'rotate(0deg) scale(1)'
      }).appendTo($dropzone);
      ui.draggable.css('visibility', 'hidden');
      $dropzone.find('p').text('SUCCESS!').css('color', '#0f0');
      $dropzone.addClass('success');
      setTimeout(() => {
        $dropzone.removeClass('success');
        $dropzone.find('p').text('DROP HERE').css('color', '#aaa');
        ui.draggable.css('visibility', 'visible');
        $clone.remove();
      }, 1800);
    }
  });

  // === jQuery UI Datepicker ===
  $('#datepicker').datepicker({
    dateFormat: 'dd/mm/yy',
    showAnim: 'fadeIn',
    changeMonth: true,
    changeYear: true,
    showOtherMonths: true,
    selectOtherMonths: true,
    dayNamesMin: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    beforeShow: function() {
      setTimeout(() => $('#ui-datepicker-div').addClass('nothing-datepicker'), 0);
    }
  });

  // === КАСТОМНЫЙ КАЛЕНДАРЬ ===
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const $year = $('#custom-year'), $month = $('#custom-month'), $day = $('#custom-day'), $output = $('#custom-date');

  for (let y = currentYear - 10; y <= currentYear + 10; y++) $year.append(`<option value="${y}">${y}</option>`);
  $year.val(currentYear);
  months.forEach((m, i) => $month.append(`<option value="${i}">${m}</option>`));
  $month.val(new Date().getMonth());

  function updateDays() {
    const year = parseInt($year.val()), month = parseInt($month.val()) + 1;
    const daysInMonth = new Date(year, month, 0).getDate();
    $day.empty();
    for (let d = 1; d <= daysInMonth; d++) $day.append(`<option value="${d}">${d}</option>`);
    $day.val(1); updateOutput();
  }

  function updateOutput() {
    const y = $year.val(), m = String(parseInt($month.val()) + 1).padStart(2, '0'), d = String($day.val()).padStart(2, '0');
    $output.text(`Selected: ${d}/${m}/${y}`).css('opacity', 1);
  }

  $year.on('change', updateDays);
  $month.on('change', updateDays);
  $day.on('change', updateOutput);
  updateDays();

  // === SCROLL REVEAL ===
  function checkScroll() {
    $('.section').each(function() {
      const top = $(this).offset().top, height = $(this).outerHeight();
      const scroll = $(window).scrollTop(), windowHeight = $(window).height();
      if (scroll > top - windowHeight + height / 2) $(this).addClass('visible');
    });
  }
  $(window).on('scroll', checkScroll).trigger('scroll');

  // === STICKY NAVBAR ===
  const header = $('.header'), heroHeight = $('.hero').outerHeight();
  $(window).on('scroll', function() {
    const scroll = $(window).scrollTop();
    header.toggleClass('sticky', scroll > heroHeight);
  });

// === Клик по стрелке — прыжок + скролл ===
$('.bounce-arrow').on('click', function() {
  $(this).addClass('jump');
  setTimeout(() => $(this).removeClass('jump'), 400);

  $('html, body').animate({
    scrollTop: $('#tabs').offset().top
  }, 800);
});
});