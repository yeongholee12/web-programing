// Apps Script 웹 앱 주소
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyi2Zktz3JM_iXVbJzT0asr341wbnnOosPGrFwXekB00GvedMInofQPCnIXdBqGVLLPuQ/exec';

function isValidId(value) {
  return /^[a-z0-9]{4,12}$/.test(value);
}

function isValidEmail(value) {
  return value.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

$(function () {
  // 제작자 프로필 카드 펼치고 접기
  $('#creator-btn').on('click', function () {
    var $panel = $('#creator-panel');
    $panel.stop(true, true).slideToggle(250, function () {
      var isVisible = $panel.is(':visible');
      $('#creator-btn').attr('aria-expanded', isVisible ? 'true' : 'false');
    });
  });

  // 모바일 메뉴 상태 전환
  $('#menu-btn').on('click', function () {
    var $nav = $('#main-nav');
    $nav.stop(true, true).toggleClass('open');
    var expanded = $nav.hasClass('open');
    $(this).attr('aria-expanded', expanded ? 'true' : 'false');
  });

  // 회원가입 제출 처리
  $('#signup-form').on('submit', function (e) {
    e.preventDefault();

    const userid = $('#userid').val().trim();
    const name = $('#name').val().trim();
    const email = $('#email').val().trim();
    const consent = $('#consent').is(':checked');

    if (!isValidId(userid)) {
      $('#save-msg').css('color', '#F87171').text('아이디는 영문 소문자와 숫자 4~12자로 입력하세요.');
      return;
    }
    if (name === '' || name.length > 20) {
      $('#save-msg').css('color', '#F87171').text('이름을 확인해 주세요.');
      return;
    }
    if (!isValidEmail(email)) {
      $('#save-msg').css('color', '#F87171').text('이메일 형식을 확인해 주세요.');
      return;
    }
    if (!consent) {
      $('#save-msg').css('color', '#F87171').text('개인정보 수집에 동의해야 가입할 수 있습니다.');
      return;
    }

    $('#submit-btn').prop('disabled', true);
    $('#save-msg').css('color', '#34D399').text('전송 중입니다...');

    fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ userid: userid, name: name, email: email, consent: consent })
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.ok) {
          $('#save-msg').css('color', '#34D399').text(result.message);
          $('#signup-form')[0].reset();
        } else {
          $('#save-msg').css('color', '#F87171').text(result.message);
        }
      })
      .catch(function () {
        $('#save-msg').css('color', '#F87171').text('결과를 확인하지 못했습니다. 스프레드시트에 기록됐는지 확인한 뒤, 같은 아이디로 다시 시도하세요.');
      })
      .finally(function () {
        $('#submit-btn').prop('disabled', false);
      });
  });

  // 멤버 로그인(가입 확인) 처리
  $('#login-form').on('submit', function (e) {
    e.preventDefault();

    const userid = $('#login-userid').val().trim();
    const email = $('#login-email').val().trim();

    if (!isValidId(userid)) {
      $('#login-msg').css('color', '#F87171').text('아이디는 영문 소문자와 숫자 4~12자로 입력하세요.');
      return;
    }
    if (!isValidEmail(email)) {
      $('#login-msg').css('color', '#F87171').text('이메일 형식을 확인해 주세요.');
      return;
    }

    $('#login-btn').prop('disabled', true);
    $('#login-msg').css('color', '#34D399').text('확인 중입니다...');

    const queryUrl = APPS_SCRIPT_URL +
      '?userid=' + encodeURIComponent(userid) +
      '&email=' + encodeURIComponent(email);

    fetch(queryUrl, { method: 'GET' })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.ok) {
          $('#login-msg').css('color', '#34D399').text(result.message);
        } else {
          $('#login-msg').css('color', '#F87171').text(result.message);
        }
      })
      .catch(function () {
        $('#login-msg').css('color', '#F87171').text('로그인 확인 중 오류가 발생했습니다.');
      })
      .finally(function () {
        $('#login-btn').prop('disabled', false);
      });
  });
});