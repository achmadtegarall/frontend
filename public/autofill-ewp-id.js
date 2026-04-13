(function() {
  console.log('🔧 Auto-filling EWP Only + ID form...');

  function setValue(selector, value) {
    const el = document.querySelector(selector);
    if (el) {
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    console.warn('⚠️ Not found:', selector);
    return false;
  }

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // --- MODE DETECTION ---
  const isOnFormPage = !!document.querySelector('.ewp-wrapper');
  const isOnStep1 = !!document.querySelector('.option-card.ewp-card');

  if (isOnFormPage) {
    console.log('📋 Detected form page, filling directly...');
    fillForms();
    return;
  }

  if (!isOnStep1) {
    console.warn('⚠️ Harus dijalankan dari /type-form (step 1) atau /EWP/ID/form (halaman form).');
    return;
  }

  // === FROM STEP 1 ===
  document.querySelector('.option-card.ewp-card').click();
  console.log('✅ Clicked EWP Only card');

  setTimeout(() => {
    const idCard = document.querySelector('.option-card.id-selection-card');
    if (!idCard) { console.warn('⚠️ ID card not found'); return; }
    idCard.click();
    console.log('✅ Clicked ID type card');
    setTimeout(fillForms, 1000);
  }, 600);

  function fillForms() {
    setValue('input[name="subjectRequest"]', 'Weekly Fiber Optic Maintenance');
    setValue('input[name="company"]', 'PT Maju Bersama Teknologi');
    setValue('input[name="picName"]', 'Rina Mulyani');
    setValue('input[name="email"]', 'rina.mulyani@mbt.com');
    setValue('input[name="phone"]', '081345678901');
    setValue('input[name="vendor"]', 'PT Solusi Teknik Prima');

    const catRadio = document.querySelector('input[name="category"][value="Vendor & Contractor"]')
      || document.querySelector('input[name="category"]');
    if (catRadio) catRadio.click();

    const workCatRadio = document.querySelector('input[name="workCategory"][value="Project"]')
      || document.querySelector('input[name="workCategory"]');
    if (workCatRadio) workCatRadio.click();

    const workAreaCatRadio = document.querySelector('input[name="workAreaCategory"][value="Telco"]')
      || document.querySelector('input[name="workAreaCategory"]');
    if (workAreaCatRadio) workAreaCatRadio.click();

    setValue('textarea[name="workDetail"]',
      'Instalasi kabel fiber optic baru untuk meningkatkan bandwidth koneksi data center. Pekerjaan meliputi cable laying, termination, dan testing connectivity.');

    setValue('input[placeholder*="floor" i]', 'Level 2');
    setValue('input[placeholder*="area" i]', 'Network Room B');

    const numInput = document.querySelector('input[type="number"]');
    if (numInput) { numInput.value = '2'; numInput.dispatchEvent(new Event('input', { bubbles: true })); }

    const locRadio = document.querySelector('input[name="location"][value="JB"]');
    if (locRadio) locRadio.click();

    setTimeout(() => {
      const dateInputs = document.querySelectorAll('.date-range-container input[type="date"]');
      if (dateInputs[0]) { dateInputs[0].value = today; dateInputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
      if (dateInputs[1]) { dateInputs[1].value = tomorrowStr; dateInputs[1].dispatchEvent(new Event('input', { bubbles: true })); }

      setTimeout(() => {
        const workerRows = document.querySelectorAll('.workers-list-id tbody tr');
        workerRows.forEach((row, i) => {
          const inputs = row.querySelectorAll('input[type="text"]');
          if (inputs[0]) { inputs[0].value = `Worker ${i + 1}`; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (inputs[1]) { inputs[1].value = `317401${1990000000 + i}`; inputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
        });
        console.log('✅ EWP Only + ID form auto-filled!');
      }, 800);
    }, 500);
  }
})();
