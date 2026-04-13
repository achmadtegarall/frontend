(function() {
  console.log('🔧 Auto-filling EWP Only + JC form...');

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

  // --- MODE DETECTION ---
  const isOnFormPage = !!document.querySelector('.ewp-wrapper');
  const isOnStep1 = !!document.querySelector('.option-card.ewp-card');

  if (isOnFormPage) {
    console.log('📋 Detected form page, filling directly...');
    fillForms();
    return;
  }

  if (!isOnStep1) {
    console.warn('⚠️ Harus dijalankan dari /type-form (step 1) atau /EWP/JC/form (halaman form).');
    return;
  }

  // === FROM STEP 1 ===
  document.querySelector('.option-card.ewp-card').click();
  console.log('✅ Clicked EWP Only card');

  setTimeout(() => {
    const jcCard = document.querySelector('.option-card.jc-selection-card');
    if (!jcCard) { console.warn('⚠️ JC card not found'); return; }
    jcCard.click();
    console.log('✅ Clicked JC type card');
    setTimeout(fillForms, 1000);
  }, 600);

  function fillForms() {
    setValue('input[name="subjectRequest"]', 'Annual Facility Maintenance & Inspection');
    setValue('input[name="company"]', 'PT Kontraktor Pembangunan Sejahtera');
    setValue('input[name="picName"]', 'Fahmi Abdullah');
    setValue('input[name="email"]', 'fahmi.abdullah@kps.co.id');
    setValue('input[name="phone"]', '082187654321');
    setValue('input[name="vendor"]', 'PT Jasa Konstruksi Andal');

    const catRadio = document.querySelector('input[name="category"][value="Civil"]')
      || document.querySelector('input[name="category"]');
    if (catRadio) catRadio.click();

    const workCatRadio = document.querySelector('input[name="workCategory"][value="Maintenance"]')
      || document.querySelector('input[name="workCategory"]');
    if (workCatRadio) workCatRadio.click();

    const workAreaCatRadio = document.querySelector('input[name="workAreaCategory"][value="IT"]')
      || document.querySelector('input[name="workAreaCategory"]');
    if (workAreaCatRadio) workAreaCatRadio.click();

    setValue('textarea[name="workDetail"]',
      'Maintenance rutin tahunan: pengecekan structure bangunan, HVAC, plumbing, electrical panel, dan fire suppression system.');

    setValue('input[placeholder*="floor" i]', 'All Floors');
    setValue('input[placeholder*="area" i]', 'Entire Data Center Facility');

    const numInput = document.querySelector('input[type="number"]');
    if (numInput) { numInput.value = '5'; numInput.dispatchEvent(new Event('input', { bubbles: true })); }

    const locRadio = document.querySelector('input[name="location"][value="JC1 Cibitung"]');
    if (locRadio) locRadio.click();

    // Activity schedule
    setTimeout(() => {
      const dateInputs = document.querySelectorAll('.activity-table input[type="date"]');
      const timeInputs = document.querySelectorAll('.activity-table input[type="time"]');
      const todayObj = new Date();

      dateInputs.forEach((input, i) => {
        const d = new Date(todayObj);
        d.setDate(todayObj.getDate() + i);
        input.value = d.toISOString().split('T')[0];
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      for (let i = 0; i < timeInputs.length; i += 2) {
        if (timeInputs[i]) { timeInputs[i].value = '07:00'; timeInputs[i].dispatchEvent(new Event('input', { bubbles: true })); }
        if (timeInputs[i + 1]) { timeInputs[i + 1].value = '16:00'; timeInputs[i + 1].dispatchEvent(new Event('input', { bubbles: true })); }
      }

      // Worker rows
      setTimeout(() => {
        const workerRows = document.querySelectorAll('.workers-list-jc .worker-row');
        workerRows.forEach((row, i) => {
          const inputs = row.querySelectorAll('input[type="text"]');
          if (inputs[0]) { inputs[0].value = `Worker Member ${i + 1}`; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (inputs[1]) { inputs[1].value = `32750${10000000000 + i}`; inputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
          if (inputs[2]) { inputs[2].value = `0812${10000000 + i}`; inputs[2].dispatchEvent(new Event('input', { bubbles: true })); }
        });
        console.log('✅ EWP Only + JC form auto-filled!');
      }, 500);
    }, 800);
  }
})();
