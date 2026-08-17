/* ==========================================================================
   MEPCO COLLEGE PORTAL — CLIENT-SIDE INTERACTIVITY
   1. Live field validation for the Registration form
   2. Live field validation for the Contact form
   3. Live course search filtering on the Course Catalogue page
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------------------------------------------------------------------
     Helper: attach an inline error message under a field
  --------------------------------------------------------------------- */
  function getErrorEl(field) {
    let err = field.parentElement.querySelector('.field-error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-error';
      err.setAttribute('role', 'alert');
      err.style.color = '#B23B3B';
      err.style.fontSize = '0.78rem';
      err.style.fontWeight = '400';
      field.parentElement.appendChild(err);
    }
    return err;
  }

  function setFieldValid(field, message) {
    const err = getErrorEl(field);
    if (message) {
      field.style.borderColor = '#B23B3B';
      field.setAttribute('aria-invalid', 'true');
      err.textContent = message;
    } else {
      field.style.borderColor = '';
      field.removeAttribute('aria-invalid');
      err.textContent = '';
    }
  }

  /* ---------------------------------------------------------------------
     Field-level validators (return an error string, or '' if valid)
  --------------------------------------------------------------------- */
  const validators = {
    fullname: function (v) {
      if (!v.trim()) return 'Please enter your name.';
      if (v.trim().length < 3) return 'Name must be at least 3 characters.';
      if (!/^[A-Za-z .]+$/.test(v)) return 'Name should only contain letters and spaces.';
      return '';
    },
    regno: function (v) {
      if (!v.trim()) return 'Please enter your register number.';
      if (!/^[A-Za-z0-9]{6,15}$/.test(v)) return 'Register number should be 6–15 letters/digits, no spaces.';
      return '';
    },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
      return '';
    },
    mobile: function (v) {
      if (!v.trim()) return 'Please enter your mobile number.';
      if (!/^[0-9]{10}$/.test(v)) return 'Mobile number must be exactly 10 digits.';
      return '';
    },
    dob: function (v) {
      if (!v) return 'Please select your date of birth.';
      const year = parseInt(v.split('-')[0], 10);
      if (year < 2000 || year > 2010) return 'Date of birth must be between 2000 and 2010.';
      return '';
    },
    semester: function (v) {
      if (!v) return 'Please select your semester.';
      return '';
    },
    credits: function (v) {
      if (!v) return 'Please enter the number of credits.';
      const n = Number(v);
      if (n < 12 || n > 24) return 'Credits must be between 12 and 24.';
      return '';
    },
    regdate: function (v) {
      if (!v) return 'Please select a registration date.';
      return '';
    }
  };

  /* ---------------------------------------------------------------------
     Registration form wiring
  --------------------------------------------------------------------- */
  const regForm = document.querySelector('form[action="#"] #fullname')
    ? document.getElementById('fullname').closest('form')
    : null;

  if (regForm) {
    // Auto-fill registration date with today's date as a sensible default
    const regDateField = document.getElementById('regdate');
    if (regDateField && !regDateField.value) {
      regDateField.valueAsDate = new Date();
    }

    // Wire up live validation on blur + input for every field we have a validator for
    Object.keys(validators).forEach(function (id) {
      const field = document.getElementById(id);
      if (!field) return;
      const check = function () {
        setFieldValid(field, validators[id](field.value));
      };
      field.addEventListener('blur', check);
      field.addEventListener('input', check);
    });

    const deptRadios = regForm.querySelectorAll('input[name="department"]');
    const deptFieldset = deptRadios.length ? deptRadios[0].closest('fieldset') : null;
    const courseChecks = regForm.querySelectorAll('input[name="courses"]');
    const courseFieldset = courseChecks.length ? courseChecks[0].closest('fieldset') : null;

    function checkRadioGroup() {
      const anyChecked = Array.from(deptRadios).some(function (r) { return r.checked; });
      showGroupError(deptFieldset, anyChecked ? '' : 'Please select your department.');
      return anyChecked;
    }
    function checkCourseGroup() {
      const anyChecked = Array.from(courseChecks).some(function (c) { return c.checked; });
      showGroupError(courseFieldset, anyChecked ? '' : 'Please select at least one course.');
      return anyChecked;
    }
    function showGroupError(fieldset, message) {
      if (!fieldset) return;
      let err = fieldset.querySelector('.field-error');
      if (!err) {
        err = document.createElement('span');
        err.className = 'field-error';
        err.setAttribute('role', 'alert');
        err.style.display = 'block';
        err.style.color = '#B23B3B';
        err.style.fontSize = '0.78rem';
        err.style.marginTop = '8px';
        fieldset.appendChild(err);
      }
      err.textContent = message;
    }

    deptRadios.forEach(function (r) { r.addEventListener('change', checkRadioGroup); });
    courseChecks.forEach(function (c) { c.addEventListener('change', checkCourseGroup); });

    // Status banner shown after submission attempt
    function getStatusBanner() {
      let banner = regForm.querySelector('.form-status');
      if (!banner) {
        banner = document.createElement('div');
        banner.className = 'form-status';
        banner.setAttribute('role', 'status');
        banner.style.marginTop = '16px';
        banner.style.padding = '12px 16px';
        banner.style.borderRadius = '6px';
        banner.style.fontSize = '0.9rem';
        regForm.querySelector('.form-actions').insertAdjacentElement('afterend', banner);
      }
      return banner;
    }

    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let firstInvalid = null;
      let allValid = true;

      Object.keys(validators).forEach(function (id) {
        const field = document.getElementById(id);
        if (!field) return;
        const message = validators[id](field.value);
        setFieldValid(field, message);
        if (message) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      const deptOk = checkRadioGroup();
      const courseOk = checkCourseGroup();
      if (!deptOk && !firstInvalid) firstInvalid = deptRadios[0];
      if (!courseOk && !firstInvalid) firstInvalid = courseChecks[0];
      allValid = allValid && deptOk && courseOk;

      const banner = getStatusBanner();
      if (allValid) {
        banner.style.background = '#E6F0E8';
        banner.style.color = '#3F7D4E';
        banner.style.border = '1px solid #3F7D4E';
        banner.textContent = 'All details look good — registration ready to submit.';
      } else {
        banner.style.background = '#F5E6E6';
        banner.style.color = '#B23B3B';
        banner.style.border = '1px solid #B23B3B';
        banner.textContent = 'Please fix the highlighted fields before submitting.';
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Contact form wiring (lighter validation)
  --------------------------------------------------------------------- */
  const contactEmail = document.getElementById('c-email');
  if (contactEmail) {
    const contactForm = contactEmail.closest('form');
    const nameField = document.getElementById('c-name');
    const messageField = document.getElementById('c-message');

    function validateContact() {
      let ok = true;
      if (!nameField.value.trim()) { setFieldValid(nameField, 'Please enter your name.'); ok = false; }
      else setFieldValid(nameField, '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.value)) { setFieldValid(contactEmail, 'Enter a valid email address.'); ok = false; }
      else setFieldValid(contactEmail, '');

      if (!messageField.value.trim()) { setFieldValid(messageField, 'Please enter a message.'); ok = false; }
      else setFieldValid(messageField, '');

      return ok;
    }

    [nameField, contactEmail, messageField].forEach(function (f) {
      f.addEventListener('blur', validateContact);
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validateContact()) {
        alert('Message ready to send — connect this form to your backend of choice.');
      } else {
        nameField.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Live course search filter (Course Catalogue page)
  --------------------------------------------------------------------- */
  const searchInput = document.getElementById('course-search');
  const ledgerTable = document.querySelector('table.ledger');

  if (searchInput && ledgerTable) {
    const rows = Array.from(ledgerTable.querySelectorAll('tbody tr'));

    function filterRows() {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      rows.forEach(function (row) {
        const text = row.textContent.toLowerCase();
        const match = query === '' || text.indexOf(query) !== -1;
        row.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });

      let emptyMsg = ledgerTable.parentElement.querySelector('.no-results');
      if (visibleCount === 0) {
        if (!emptyMsg) {
          emptyMsg = document.createElement('p');
          emptyMsg.className = 'no-results';
          emptyMsg.style.padding = '16px';
          emptyMsg.style.color = 'var(--color-ink-soft)';
          emptyMsg.textContent = 'No courses match your search.';
          ledgerTable.insertAdjacentElement('afterend', emptyMsg);
        }
      } else if (emptyMsg) {
        emptyMsg.remove();
      }
    }

    searchInput.addEventListener('input', filterRows);

    const searchForm = searchInput.closest('form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        filterRows();
      });
    }
  }

});
