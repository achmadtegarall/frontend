(function() {
  console.log('🔧 Auto-filling EAS (Integrated) + ID form...');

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
  const isOnFormPage = !!document.querySelector('.eas-wrapper, .ewp-wrapper');
  const isOnStep1 = !!document.querySelector('.option-card.eas-card');

  if (isOnFormPage) {
    console.log('📋 Detected form page, filling directly...');
    fillForms();
    return;
  }

  if (!isOnStep1) {
    console.warn('⚠️ Harus dijalankan dari /type-form (step 1) atau /EAS/ID/form (halaman form).');
    return;
  }

  // === FROM STEP 1 ===
  document.querySelector('.option-card.eas-card').click();
  console.log('✅ Clicked EAS card');

  setTimeout(() => {
    const idCard = document.querySelector('.option-card.id-selection-card');
    if (!idCard) { console.warn('⚠️ ID card not found'); return; }
    idCard.click();
    console.log('✅ Clicked ID type card');
    setTimeout(fillForms, 1000);
  }, 600);

  function fillForms() {
    // ===== EAS Form =====
    setValue('input[name="subjectRequest"]', 'Testing Auto-Submission for Project X');
    setValue('input[name="company"]', 'PT Test Automation Indonesia');
    setValue('input[name="picName"]', 'Budi Santoso');
    setValue('input[name="email"]', 'budi.santoso@test.com');
    setValue('input[name="phone"]', '081234567890');
    setValue('input[name="workingArea"]', '3rd Floor, Server Room A');

    const dcSelect = document.querySelector('select[name="dataCenter"]');
    if (dcSelect && dcSelect.options.length > 1) {
      dcSelect.value = dcSelect.options[1].value;
      dcSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }

    setValue('input[name="startDate"]', today);
    setValue('input[name="endDate"]', tomorrowStr);
    setValue('textarea[name="workers"]', 'Ahmad Wijaya\nDewi Lestari\nRudi Hermawan');

    // Equipment table
    setTimeout(() => {
      const table = document.querySelector('.equipment-table');
      if (table) {
        const firstRow = table.querySelectorAll('tbody tr')[0];
        if (firstRow) {
          const selects = firstRow.querySelectorAll('select');
          const inputs = firstRow.querySelectorAll('input[type="text"]');
          const numInputs = firstRow.querySelectorAll('input[type="number"]');
          if (selects[0]) { selects[0].value = selects[0].options[1]?.value || ''; selects[0].dispatchEvent(new Event('change', { bubbles: true })); }
          if (selects[1]) { selects[1].value = selects[1].options[1]?.value || ''; selects[1].dispatchEvent(new Event('change', { bubbles: true })); }
          if (inputs[0]) { inputs[0].value = 'Dell PowerEdge R750'; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[0]) { numInputs[0].value = '800'; numInputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[1]) { numInputs[1].value = '2730'; numInputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[2]) { numInputs[2].value = '25'; numInputs[2].dispatchEvent(new Event('input', { bubbles: true })); }
        }
      }

      // ===== EWP Form =====
      setTimeout(() => {
        setValue('input[name="vendor"]', 'PT Karya Teknik Bersama');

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
          'Instalasi dan konfigurasi server baru untuk data center expansion. Termasuk rack mounting, power cabling, dan network connectivity setup.');

        const floorInput = document.querySelector(
          '.ewp-wrapper input[placeholder*="floor" i], .ewp-wrapper input[placeholder*="lantai" i]'
        );
        if (floorInput) { floorInput.value = 'Level 3'; floorInput.dispatchEvent(new Event('input', { bubbles: true })); }

        const areaInput = document.querySelector(
          '.ewp-wrapper input[placeholder*="area" i], .ewp-wrapper input[placeholder*="area kerja" i]'
        );
        if (areaInput) { areaInput.value = 'Server Room A - Row 5'; areaInput.dispatchEvent(new Event('input', { bubbles: true })); }

        const numInput = document.querySelector('.ewp-wrapper input[type="number"]');
        if (numInput) { numInput.value = '2'; numInput.dispatchEvent(new Event('input', { bubbles: true })); }

        const locRadio = document.querySelector('input[name="location"][value="JB"]');
        if (locRadio) locRadio.click();

        setTimeout(() => {
          const dateInputs = document.querySelectorAll('.ewp-wrapper .date-range-container input[type="date"]');
          if (dateInputs[0]) { dateInputs[0].value = today; dateInputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (dateInputs[1]) { dateInputs[1].value = tomorrowStr; dateInputs[1].dispatchEvent(new Event('input', { bubbles: true })); }

          setTimeout(() => {
            const workerRows = document.querySelectorAll('.workers-list-id tbody tr');
            workerRows.forEach((row, i) => {
              const inputs = row.querySelectorAll('input[type="text"]');
              if (inputs[0]) { inputs[0].value = `Pekerja ${i + 1}`; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
              if (inputs[1]) { inputs[1].value = `317401${1990000000 + i}`; inputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
            });
            console.log('✅ EAS (Integrated) + ID form auto-filled!');
          }, 500);
        }, 500);
      }, 600);
    }, 500);
  }
})();
