(async function () {
  if (window.dataReady) await window.dataReady;

  const detailsGrid = document.getElementById('ctaDetailsGrid');
  const form = document.getElementById('ctaForm');
  if (!detailsGrid && !form) return;

  // ----- Contact details grid (Call / WhatsApp / Email / Office) -----
  if (detailsGrid) {
    const offices = window.OFFICES_DATA || [];
    const hub = offices.find(o => o.isHub) || offices[0] || {};
    const contact = window.CONTACT_CONTENT_DATA || {};
    const whatsappNumber = (contact.whatsappNumber || '').replace(/[^0-9]/g, '');
    const callPhone = contact.generalPhone || hub.phoneDisplay || '';
    const callPhoneHref = (contact.generalPhone || hub.phone || '').replace(/[^0-9+]/g, '');
    const email = contact.generalEmail || hub.email || '';
    const officeLine = (hub.address || '').split(',').slice(-3, -1).join(',').trim() || hub.title || 'Dubai, UAE';

    const items = [];
    if (callPhone) items.push({
      icon: '<path d="M4 5c0-.6.4-1 1-1h3.1c.5 0 .9.3 1 .8l.9 3.4c.1.4 0 .9-.4 1.1L8 10.6c1 2.3 2.9 4.2 5.2 5.2l1.3-1.6c.3-.3.7-.4 1.1-.4l3.4.9c.5.1.8.5.8 1V19c0 .6-.4 1-1 1h-1C9.9 20 4 14.1 4 6V5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      label: 'Call', value: callPhone, href: `tel:${callPhoneHref}`
    });
    if (whatsappNumber) items.push({
      icon: '<path d="M20 12a8 8 0 1 1-3.6-6.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M20 4 12 12l3-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      label: 'WhatsApp', value: contact.whatsappNumberDisplay || `+${whatsappNumber}`, href: `https://wa.me/${whatsappNumber}`
    });
    if (email) items.push({
      icon: '<rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      label: 'Email', value: email, href: `mailto:${email}`
    });
    items.push({
      icon: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" stroke="currentColor" stroke-width="1.8"/>',
      label: 'Office', value: officeLine, href: null
    });

    detailsGrid.innerHTML = items.map(it => `
      <div class="cta-detail">
        <div class="cta-detail-label"><svg viewBox="0 0 24 24" fill="none">${it.icon}</svg>${it.label}</div>
        <div class="cta-detail-value">${it.href ? `<a href="${it.href}">${it.value}</a>` : it.value}</div>
      </div>`).join('');
  }

  // ----- Form submission -----
  if (form) {
    const noteEl = document.getElementById('ctaFormNote');
    const submitBtn = document.getElementById('ctaSubmitBtn');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (noteEl) noteEl.textContent = '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      try {
        if (!window.SUPABASE_URL || !window.supabase) throw new Error('not configured');
        const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
        const interest = document.getElementById('cta_interest').value;
        const rawMessage = document.getElementById('cta_message').value.trim();
        const message = interest ? `Interested in: ${interest}${rawMessage ? '\n\n' + rawMessage : ''}` : rawMessage;
        const { error } = await client.from('leads').insert({
          lead_type: 'contact',
          name: document.getElementById('cta_name').value,
          phone: document.getElementById('cta_phone').value,
          email: document.getElementById('cta_email').value,
          message
        });
        if (error) throw error;
        if (noteEl) noteEl.textContent = "Thanks, we've received your message and will be in touch within one business day.";
        form.reset();
      } catch (err) {
        if (noteEl) noteEl.textContent = 'Something went wrong. Please WhatsApp or call us directly instead.';
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = 'Connect With HomesPartner &rarr;'; }
      }
    });
  }
})();
