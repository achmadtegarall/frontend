(function() {
  console.log('🔧 Auto-filling EAS (Integrated) + JC form...');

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

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const endDate = new Date(today);
  endDate.setDate(today.getDate() + 5);
  const endDateStr = endDate.toISOString().split('T')[0];

  // --- MODE DETECTION ---
  const isOnFormPage = !!document.querySelector('.eas-wrapper, .ewp-wrapper');
  const isOnStep1 = !!document.querySelector('.option-card.eas-card');

  if (isOnFormPage) {
    // === ALREADY ON /EAS/JC/form — Fill directly ===
    console.log('📋 Detected form page, filling directly...');
    fillForms();
    return;
  }

  if (!isOnStep1) {
    console.warn('⚠️ Harus dijalankan dari /type-form (step 1) atau /EAS/JC/form (halaman form).');
    return;
  }

  // === FROM STEP 1: Click BOTH card, then JC card ===
  document.querySelector('.option-card.eas-card').click();
  console.log('✅ Clicked EAS card');

  setTimeout(() => {
    const jcCard = document.querySelector('.option-card.jc-selection-card');
    if (!jcCard) { console.warn('⚠️ JC card not found'); return; }
    jcCard.click();
    console.log('✅ Clicked JC type card');
    setTimeout(fillForms, 1000);
  }, 600);

  function fillForms() {
    // ===== EAS Form =====
    setValue('input[name="subjectRequest"]', 'Maintenance & Construction Project Alpha');
    setValue('input[name="company"]', 'PT Joint Venture Construction');
    setValue('input[name="picName"]', 'Siti Nurhaliza');
    setValue('input[name="email"]', 'siti.nurhaliza@jvc.com');
    setValue('input[name="phone"]', '081298765432');
    setValue('input[name="workingArea"]', 'Ground Floor, Construction Site');

    const dcSelect = document.querySelector('select[name="dataCenter"]');
    if (dcSelect) {
      const cibOpt = Array.from(dcSelect.options).find(o =>
        o.value.toLowerCase().includes('cibitung') || o.value.toLowerCase().includes('jc'));
      dcSelect.value = cibOpt?.value || dcSelect.options[1]?.value || '';
      dcSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }

    setValue('input[name="startDate"]', todayStr);
    setValue('input[name="endDate"]', endDateStr);
    setValue('textarea[name="workers"]', 'Tono Wijaya\nSukarno Hatta\nMega Putri\nDian Sasro\nRudi Tabuti');

    // Equipment table
    setTimeout(() => {
      const table = document.querySelector('.equipment-table');
      if (table) {
        const firstRow = table.querySelectorAll('tbody tr')[0];
        if (firstRow) {
          const selects = firstRow.querySelectorAll('select');
          const textInputs = firstRow.querySelectorAll('input[type="text"]');
          const numInputs = firstRow.querySelectorAll('input[type="number"]');
          if (selects[0]) { selects[0].value = selects[0].options[2]?.value || ''; selects[0].dispatchEvent(new Event('change', { bubbles: true })); }
          if (selects[1]) { selects[1].value = selects[1].options[2]?.value || ''; selects[1].dispatchEvent(new Event('change', { bubbles: true })); }
          if (textInputs[0]) { textInputs[0].value = 'HP ProLiant DL380 Gen10'; textInputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[0]) { numInputs[0].value = '500'; numInputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[1]) { numInputs[1].value = '1706'; numInputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
          if (numInputs[2]) { numInputs[2].value = '18'; numInputs[2].dispatchEvent(new Event('input', { bubbles: true })); }
        }
      }

      // ===== EWP Form =====
      setTimeout(() => {
        setValue('input[name="vendor"]', 'PT Berkah Konstruksi Nusantara');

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
          'Proyek renovasi dan perawatan rutin data center: pengecekan sistem kelistrikan, perbaikan AC, dan maintenance infrastruktur jaringan.');

        const floorInput = document.querySelector(
          '.ewp-wrapper input[placeholder*="floor" i], .ewp-wrapper input[placeholder*="lantai" i]'
        );
        if (floorInput) { floorInput.value = 'Ground Floor'; floorInput.dispatchEvent(new Event('input', { bubbles: true })); }

        const areaInput = document.querySelector(
          '.ewp-wrapper input[placeholder*="area" i], .ewp-wrapper input[placeholder*="area kerja" i]'
        );
        if (areaInput) { areaInput.value = 'Main Data Center Hall'; areaInput.dispatchEvent(new Event('input', { bubbles: true })); }

        const numInput = document.querySelector('.ewp-wrapper input[type="number"]');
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
            if (timeInputs[i]) { timeInputs[i].value = '08:00'; timeInputs[i].dispatchEvent(new Event('input', { bubbles: true })); }
            if (timeInputs[i + 1]) { timeInputs[i + 1].value = '17:00'; timeInputs[i + 1].dispatchEvent(new Event('input', { bubbles: true })); }
          }

          // Worker rows
          setTimeout(() => {
            const workerRows = document.querySelectorAll('.workers-list-jc .worker-row');
            workerRows.forEach((row, i) => {
              const inputs = row.querySelectorAll('input[type="text"]');
              if (inputs[0]) { inputs[0].value = `Worker ${i + 1}`; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
              if (inputs[1]) { inputs[1].value = `33010${10000000000 + i}`; inputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
              if (inputs[2]) { inputs[2].value = `0856${10000000 + i}`; inputs[2].dispatchEvent(new Event('input', { bubbles: true })); }
            });
            console.log('✅ EAS (Integrated) + JC form auto-filled!');
          }, 800);
        }, 500);
      }, 500);
    }, 500);
  }
})();
