const TOTAL_PAGES = 3;

// ========== State Management ==========
let currentPage = 1;
let labResults = {
  phishingPassed: false,
  passwordStrength: 0
};

// ========== DOM Elements ==========
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pages = document.querySelectorAll('.page');
const pwdInput = document.getElementById('passwordInput');

// ========== Navigation Functions ==========
function showPage(pageNumber) {
  pages.forEach(page => page.classList.remove('active'));
  
  if (pageNumber <= TOTAL_PAGES) {
    document.getElementById(`page-${pageNumber}`)?.classList.add('active');
  } else if (pageNumber === TOTAL_PAGES + 1) {
    document.getElementById('result')?.classList.add('active');
  }
  updateButtons();
}

function updateButtons() {
  prevBtn.style.display = (currentPage === 1 || currentPage === TOTAL_PAGES + 1) ? 'none' : 'inline-block';
  
  if (currentPage === TOTAL_PAGES + 1) {
    nextBtn.style.display = 'none';
  } else if (currentPage === TOTAL_PAGES) {
    nextBtn.innerHTML = 'SUBMIT <br><span class="th-text">วิเคราะห์ผลลัพธ์</span>';
    nextBtn.style.display = 'inline-block';
  } else {
    nextBtn.innerHTML = 'NEXT <br><span class="th-text">ต่อไป</span>';
    nextBtn.style.display = 'inline-block';
  }
}

function nextPage() {
  if (currentPage <= TOTAL_PAGES) {
    currentPage++;
    showPage(currentPage);
    if (currentPage === TOTAL_PAGES + 1) handleSubmit();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    showPage(currentPage);
  }
}

// ========== Stage 1: Phishing ==========
function checkPhishing(isPhishing) {
  const feedback = document.getElementById('phishing-feedback');
  if (isPhishing) {
    feedback.innerHTML = "✅ Correct! Notice the '00' in faceb00k.<br><span class='th-text' style='color:#00C851'>ถูกต้อง! สังเกตที่ URL คือเลข 0 ไม่ใช่ตัว o</span>";
    feedback.style.color = "#00C851";
    labResults.phishingPassed = true;
  } else {
    feedback.innerHTML = "❌ Wrong! Look closely at the URL.<br><span class='th-text' style='color:#ff4444'>พลาดแล้ว! ลองดูที่ URL ดีๆ มันคือเว็บปลอม</span>";
    feedback.style.color = "#ff4444";
    labResults.phishingPassed = false;
  }
}

// ========== Stage 2: Password Strength ==========
pwdInput.addEventListener('input', () => {
  const val = pwdInput.value;
  let score = 0;
  
  const checks = {
    'req-length': val.length >= 8,
    'req-upper': /[A-Z]/.test(val),
    'req-lower': /[a-z]/.test(val),
    'req-num': /[0-9]/.test(val),
    'req-spec': /[^A-Za-z0-9]/.test(val)
  };

  for (const [id, isValid] of Object.entries(checks)) {
    const el = document.getElementById(id);
    if (isValid) {
      el.classList.add('valid');
      score++;
    } else {
      el.classList.remove('valid');
    }
  }
  labResults.passwordStrength = score; 
  document.getElementById('hack-display').innerHTML = "Waiting... <br><span class='th-text'>รอการจำลอง...</span>";
});

let hackInterval;
function simulateHack() {
  clearInterval(hackInterval);
  const display = document.getElementById('hack-display');
  const score = labResults.passwordStrength;
  const pwdLength = pwdInput.value.length;

  if (pwdLength === 0) {
    display.innerHTML = "Please enter a password!<br><span class='th-text'>กรุณาพิมพ์รหัสผ่านก่อนครับ</span>";
    return;
  }

  let ticks = 0;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$";
  
  hackInterval = setInterval(() => {
    ticks++;
    let randomStr = "";
    for(let i=0; i < pwdLength; i++) {
        randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    display.innerHTML = `Hacking: [ ${randomStr} ]<br><span class='th-text' style='color:#c5a059'>กำลังเจาะระบบ...</span>`;

    const crackLimit = (score === 0) ? 5 : (score * 15); 

    if (ticks > crackLimit) {
      clearInterval(hackInterval);
      if (score < 3) {
        display.innerHTML = "💥 HACKED! Password is too weak.<br><span class='th-text' style='color:#ff4444'>แฮกสำเร็จในเสี้ยววินาที! รหัสของคุณเดาง่ายเกินไป</span>";
      } else if (score < 5) {
        display.innerHTML = "⚠️ HACKED! Took some time, but breached.<br><span class='th-text' style='color:#ffbb33'>แฮกสำเร็จ! ต้องใช้เวลาสักพัก แต่ก็ยังโดนเจาะได้</span>";
      } else {
        display.innerHTML = "🛡️ SECURE! Unbreakable in a short time.<br><span class='th-text' style='color:#00C851'>ปลอดภัย! รหัสซับซ้อนเกินกว่าจะเจาะได้ง่ายๆ</span>";
      }
    }
  }, 80); 
}

// ========== Report & html2canvas ==========
function handleSubmit() {
  const resultContent = document.getElementById('result-content');
  
  const passPhishingText = labResults.phishingPassed ? 
    "<span style='color:#00C851'>✅ PASSED <span class='th-text' style='display:inline;'>(ผ่านด่าน)</span></span>" : 
    "<span style='color:#ff4444'>❌ FAILED <span class='th-text' style='display:inline;'>(โดนหลอก)</span></span>";
  
  let pwdText = "";
  if (labResults.passwordStrength === 5) pwdText = "<span style='color:#00C851'>MASTER 🛡️ <span class='th-text' style='display:inline;'>(ปลอดภัยมาก)</span></span>";
  else if (labResults.passwordStrength >= 3) pwdText = "<span style='color:#ffbb33'>MEDIUM ⚠️ <span class='th-text' style='display:inline;'>(ปานกลาง)</span></span>";
  else pwdText = "<span style='color:#ff4444'>WEAK 💥 <span class='th-text' style='display:inline;'>(อันตราย)</span></span>";

  resultContent.innerHTML = `
    <div style="text-align: left; margin-bottom: 15px;">
      <h3 style="color:#c5a059; margin-bottom: 15px; font-size:1.3rem;">Test Results <span class="th-text">ผลการทดสอบของคุณ</span></h3>
      <p style="margin-bottom: 12px; font-size: 1.1rem;"><strong>Stage 1:</strong> ${passPhishingText}</p>
      <p style="font-size: 1.1rem;"><strong>Stage 2:</strong> ${pwdText}<br><span class="th-text" style="margin-top:5px;">(${labResults.passwordStrength}/5 Conditions met)</span></p>
    </div>
    <p style="margin-top: 15px; font-size: 0.85rem; color: #888; text-align: left;">
      Timestamp: ${new Date().toLocaleString('th-TH')}
    </p>
  `;
}

// Save Image
function saveAsImage() {
  const resultBox = document.getElementById('result-content-box');
  const saveBtn = document.getElementById('saveImgBtn');
  
  saveBtn.innerHTML = "SAVING... <br><span class='th-text'>กำลังประมวลผล...</span>";
  saveBtn.disabled = true;

  html2canvas(resultBox, {
    backgroundColor: "#1a1a1a",
    scale: 2 
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = 'CyberLab-Report.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    saveBtn.innerHTML = "SAVE IMAGE <br><span class='th-text'>บันทึกรูปภาพ</span>";
    saveBtn.disabled = false;
  });
}

// ========== Event Listeners ==========
prevBtn.addEventListener('click', prevPage);
nextBtn.addEventListener('click', nextPage);

// ========== Initialize ==========
showPage(currentPage);