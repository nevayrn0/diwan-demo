// إعدادات Supabase (المفتاح العام، آمن للاستخدام في الصفحة، والصلاحيات محمية داخل قاعدة البيانات)
  const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
  const SUPABASE_KEY = 'YOUR_SUPABASE_PUBLISHABLE_KEY';

  const form = document.getElementById('volunteerForm');
  const successBox = document.getElementById('successBox');
  const errorBox = document.getElementById('errorBox');
  const submitBtn = document.getElementById('submitBtn');
  const requiredInputs = form.querySelectorAll('[required]');
  const requiredGroups = form.querySelectorAll('[data-required="true"]');

  const val = (id) => document.getElementById(id).value.trim() || null;
  const radio = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || null;
  const checkedValues = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
  const isChecked = (name) => form.querySelector(`input[name="${name}"]`)?.checked === true;

  // حماية من البوتات: وقت عرض الاستمارة (الحد الأدنى لملئها 3 ثواني)
  const formLoadedAt = Date.now();

  function markError(el, isError) {
    el.classList.toggle('invalid', isError);
  }

  function buildPayload() {
    const experience = radio('experience');
    // const level = radio('level');
    const committee2 = radio('committee2');
    return {
      full_name: val('fullName'),
      email: val('email'),
      phone: val('phone'),
      city: val('city'),
      age: parseInt(val('age'), 10),
      education: val('education'),
      major: val('major'),
      job: val('job'),
      committee_1: radio('committee1'),
      committee_2: committee2 === 'لا توجد' ? null : committee2,
      fit_reason: val('fit'),
      skills: checkedValues('skills'),
      had_experience: experience === 'نعم' ? true : experience === 'لا' ? false : null,
      experience_details: val('experienceDetails'),
      motivation: val('why'),
      // other_skills: val('otherSkills'),
      // skill_level: level ? parseInt(level, 10) : null,
      // tools: val('tools'),
      // portfolio_url: val('portfolio'),
      // available_days: checkedValues('days'),
      // weekly_hours: val('hours'),
      // preferred_times: checkedValues('times'),
      // commitment: radio('commit'),
      // duration: val('duration'),
      contribution: val('contribution'),
      heard_from: val('source'),
      consent_terms: isChecked('consent1'),
      consent_confidentiality: isChecked('consent2'),
      consent_data: isChecked('consent3'),
      consent_media: isChecked('consent4'),
    };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.style.display = 'none';

    // حماية من البوتات: لو الحقل المخفي اتملأ أو الاستمارة اتبعتت أسرع من اللازم،
    // نظهر رسالة نجاح وهمية من غير ما نسجل الطلب (من غير ما نكشف طريقة الكشف)
    const honeypot = document.getElementById('website');
    if ((honeypot && honeypot.value !== '') || Date.now() - formLoadedAt < 3000) {
      form.style.display = 'none';
      successBox.style.display = 'block';
      successBox.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    let valid = true;

    requiredInputs.forEach((input) => {
      const ok = input.value.trim() !== '' &&
        (input.type !== 'email' || input.checkValidity());
      markError(input, !ok);
      if (!ok) valid = false;
    });

    requiredGroups.forEach((group) => {
      const name = group.dataset.name;
      const min = parseInt(group.dataset.min || '1', 10);
      const count = form.querySelectorAll(`input[name="${name}"]:checked`).length;
      const ok = count >= min;
      markError(group, !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      const firstError = form.querySelector('.invalid');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري الإرسال...';

    try {
      const tsInput = form.querySelector('[name="cf-turnstile-response"]');
      const token = tsInput ? tsInput.value : '';
      if (!token) throw new Error('Captcha not completed');
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, payload: buildPayload() }),
      });

      if (!res.ok) throw new Error('Insert failed: ' + res.status);

      form.style.display = 'none';
      successBox.style.display = 'block';
      successBox.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      errorBox.style.display = 'block';
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      submitBtn.disabled = false;
      submitBtn.textContent = 'إرسال الاستمارة';
    }
  });

