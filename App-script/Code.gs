const SHEET_NAME = 'members';
const HEADERS = ['userid', 'name', 'email', 'createdAt', 'consent'];

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || setupSheet();
}

function validate_(data) {
  if (!data || typeof data !== 'object') {
    return '요청 데이터가 올바르지 않습니다.';
  }
  const userid = String(data.userid || '').trim();
  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim();
  const consent = data.consent === true || data.consent === 'Y';

  if (!/^[a-z0-9]{4,12}$/.test(userid)) {
    return '아이디는 영문 소문자와 숫자 4~12자로 입력하세요.';
  }
  if (!name || name.length > 20) {
    return '이름을 확인해 주세요.';
  }
  if (!email || email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return '이메일 형식을 확인해 주세요.';
  }
  if (!consent) {
    return '개인정보 수집에 동의해야 가입할 수 있습니다.';
  }
  return '';
}

function isDuplicate_(sheet, userid) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  return ids.some(function (id) {
    return String(id).trim() === userid;
  });
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const userid = String(params.userid || '').trim();
    const email = String(params.email || '').trim().toLowerCase();

    if (!/^[a-z0-9]{4,12}$/.test(userid) || !email) {
      return json_({ ok: false, message: '아이디와 이메일을 정확히 입력하세요.' });
    }

    const sheet = getSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return json_({ ok: false, message: '등록된 멤버가 없습니다.' });
    }

    const rows = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
    const matched = rows.find(function (row) {
      return String(row[0] || '').trim() === userid &&
             String(row[2] || '').trim().toLowerCase() === email;
    });

    if (matched) {
      return json_({
        ok: true,
        message: '멤버 인증 완료: ' + String(matched[1] || userid) + '님 환영합니다.'
      });
    }

    return json_({ ok: false, message: '일치하는 가입 정보가 없습니다.' });
  } catch (err) {
    return json_({ ok: false, message: '조회 중 오류가 발생했습니다.' });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const problem = validate_(data);
    if (problem) {
      return json_({ ok: false, message: problem });
    }

    const sheet = getSheet_();
    const userid = String(data.userid).trim();
    const name = String(data.name).trim();
    const email = String(data.email).trim();

    if (isDuplicate_(sheet, userid)) {
      return json_({ ok: false, message: '이미 사용 중인 아이디입니다.' });
    }

    sheet.appendRow([userid, name, email, new Date(), 'Y']);
    return json_({ ok: true, message: '가입이 완료되었습니다.' });
  } catch (err) {
    return json_({ ok: false, message: '처리 중 오류가 발생했습니다.' });
  }
}