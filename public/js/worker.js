document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth('worker');
  await loadRequests();

  document.getElementById('request-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const body = {
      equipment_id: document.getElementById('equipment_id').value,
      location: document.getElementById('location').value,
      priority: document.getElementById('priority').value,
      description: document.getElementById('description').value
    };

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (res.ok) {
        showFormAlert('success', '✅ Request submitted successfully!');
        document.getElementById('request-form').reset();
        await loadRequests();
      } else {
        showFormAlert('danger', `❌ ${data.message}`);
      }
    } catch (err) {
      showFormAlert('danger', '❌ Network error');
    }
  });
});

async function loadRequests() {
  const tbody = document.getElementById('requests-table');
  tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3">
    <div class="spinner-border text-primary spinner-border-sm"></div> Loading...
  </td></tr>`;

  try {
    const res = await fetch('/api/requests', { credentials: 'include' });
    const data = await res.json();
    const requests = data.requests;

    if (!requests.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">
        <i class="bi bi-inbox fs-3 d-block mb-2"></i>No requests yet
      </td></tr>`;
      return;
    }

    tbody.innerHTML = requests.map(r => `
      <tr>
        <td><small class="text-muted">#${r.id}</small></td>
        <td><strong>${r.equipment_id}</strong><br>
          <small class="text-muted">${r.location || '—'}</small></td>
        <td>${priorityBadge(r.priority)}</td>
        <td>${statusBadge(r.status)}</td>
        <td>${r.assigned_to_name || '<span class="text-muted">Unassigned</span>'}</td>
        <td><small>${formatDate(r.created_at)}</small></td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Failed to load</td></tr>`;
  }
}

function showFormAlert(type, msg) {
  document.getElementById('form-alert').innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show py-2">
      ${msg}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}