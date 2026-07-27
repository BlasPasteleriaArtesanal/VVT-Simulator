
document.addEventListener('DOMContentLoaded', function() {

    // === REFS ===
    var lastnameInput   = document.getElementById('lastname');
    var firstnameInput  = document.getElementById('firstname');
    var emailInput      = document.getElementById('email');
    var emailConfirmInput = document.getElementById('email-confirm');
    var phoneInput      = document.getElementById('phone');
    var birthdateInput  = document.getElementById('birthdate');
    var passportInput   = document.querySelector('input[placeholder*="pasaporte"]') || document.getElementById('passport');
    var radioMailYes    = document.querySelector('input[name="mail_check"][value="yes"]');
    var radioFranceVisas = document.querySelector('input[name="france_visas"][value="entiendo"]');
    var selectRendezvous = document.getElementById('rendezvous-service-0');
    var submitBtn       = document.querySelector('button[type="submit"]') || document.querySelector('.accept');

    // === SLOT FROM SESSION ===
    var slotTime = VVTSimulator.getState('slot_time') || VVTSimulator.getState('time') || '11h50';
    var slotDate = VVTSimulator.getState('slot_day_full') || VVTSimulator.getState('dayFull') || '';
    
    // getState returns an object in new simulator.js
    if (typeof slotTime === 'object' && slotTime !== null) slotTime = slotTime.time || '11h50';
    if (typeof slotDate === 'object' && slotDate !== null) slotDate = slotDate.dayFull || '';
    if (!slotDate || String(slotDate).includes('[object')) {
        var state = VVTSimulator.getState();
        slotTime = state.time || '11h50';
        slotDate = state.dayFull || '';
    }

    var timeEl = document.getElementById('sim-slot-time-text');
    var dateEl = document.getElementById('sim-slot-date-text');
    if (timeEl) timeEl.textContent = slotTime;
    if (dateEl) dateEl.textContent = slotDate;

    // === AUTO-FORMAT BIRTHDATE ===
    if (birthdateInput) {
        birthdateInput.addEventListener('input', function(e) {
            var digits = e.target.value.replace(/\D/g, '').substring(0, 8);
            var out = '';
            for (var i = 0; i < digits.length; i++) {
                if (i === 2 || i === 4) out += '/';
                out += digits[i];
            }
            e.target.value = out;
            validateForm();
        });
    }

    // === SIMPLE VALIDATION: just check non-empty ===
    function validateForm() {
        var ok = true;

        if (!lastnameInput  || !lastnameInput.value.trim())     ok = false;
        if (!firstnameInput || !firstnameInput.value.trim())    ok = false;
        if (!emailInput     || !emailInput.value.trim())        ok = false;
        if (!emailConfirmInput || !emailConfirmInput.value.trim()) ok = false;
        if (!phoneInput     || !phoneInput.value.trim())        ok = false;
        if (!birthdateInput || !birthdateInput.value.trim())    ok = false;
        if (!radioMailYes   || !radioMailYes.checked)           ok = false;
        if (!radioFranceVisas || !radioFranceVisas.checked)     ok = false;
        if (!selectRendezvous || !selectRendezvous.value)       ok = false;

        // Update debug box
        var dbx = document.getElementById('vvt-html-debugger');
        var dbs = document.getElementById('vvt-html-status');
        if (dbx && dbs) {
            dbx.style.background = ok ? '#28a745' : '#dc3545';
            dbs.textContent = ok ? 'TODO VALIDO - boton habilitado' : 
                'Falta: ' +
                (!lastnameInput || !lastnameInput.value.trim() ? 'Apellido ' : '') +
                (!firstnameInput || !firstnameInput.value.trim() ? 'Nombre ' : '') +
                (!emailInput || !emailInput.value.trim() ? 'Email ' : '') +
                (!emailConfirmInput || !emailConfirmInput.value.trim() ? 'EmailConfirm ' : '') +
                (!phoneInput || !phoneInput.value.trim() ? 'Telefono ' : '') +
                (!birthdateInput || !birthdateInput.value.trim() ? 'Nacimiento ' : '') +
                (!radioMailYes || !radioMailYes.checked ? 'Radio-Mail ' : '') +
                (!radioFranceVisas || !radioFranceVisas.checked ? 'Radio-FV ' : '') +
                (!selectRendezvous || !selectRendezvous.value ? 'Select-Rendezvous ' : '');
        }

        if (submitBtn) {
            if (ok) {
                submitBtn.removeAttribute('disabled');
                submitBtn.classList.remove('disabled');
                submitBtn.style.opacity = '1';
                submitBtn.style.cursor = 'pointer';
                submitBtn.style.pointerEvents = 'auto';
            } else {
                submitBtn.setAttribute('disabled', 'disabled');
                submitBtn.classList.add('disabled');
                submitBtn.style.opacity = '0.5';
                submitBtn.style.cursor = 'not-allowed';
                submitBtn.style.pointerEvents = 'none';
            }
        }
        return ok;
    }

    // === ATTACH LISTENERS ===
    document.querySelectorAll('input, select').forEach(function(el) {
        el.addEventListener('input', validateForm);
        el.addEventListener('change', validateForm);
    });

    // === SUBMIT ===
    if (submitBtn) {
        submitBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (!validateForm()) return;
            var fullName = (
                (lastnameInput ? lastnameInput.value : '') + ' ' +
                (firstnameInput ? firstnameInput.value : '')
            ).trim();
            VVTSimulator.setState('applicant_name', fullName);
            VVTSimulator.setState('applicant_email', emailInput ? emailInput.value : '');
            VVTSimulator.setState('applicant_passport', passportInput ? passportInput.value : '');
            VVTSimulator.setState('applicant_phone', phoneInput ? phoneInput.value : '');
            window.location.href = 'paso5.html';
        });
    }

    // Initial run
    validateForm();
});
