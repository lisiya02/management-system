let technicians = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth('admin');
  await loadAnalytics();
  await loadRequests();
  await loadTechnicians();

  document.getElementById('confirm-assign-btn').addEventListener('click', async () => {
    const requestId = document.getElementById('assign-request-id').value;
    const techId = document.getElementById('technician-select').value;

    if (!techId) { alert('Please select a technician'); return; }

    try {
      const res = await fetch(`/api/requests/${requestId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ technician_id: techId })
      });

      const data = await res.json();
      if (res.ok) {
        bootstrap.Modal.getInstance(document.getElementById('assignModal')).hide();
        await loadRequests();
        await loadAnalytics();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (err) {
      alert('Network error');
    }
  });
});

async function loadAnalytics() {
  try {
    const res = await fetch('/api/requests/analytics', { credentials: 'include' });
    const data = await res.json();
    document.getElementById('stat-total').textContent = data.total || 0;
    document.getElementById('stat-pending').textContent = data.pending || 0;
    document.getElementById('stat-inprogress').textContent = data.in_progress || 0;
    document.getElementById('stat-resolved').textContent = data.resolved || 0;
  } catch (err) {
    console.error('Analytics error', err);
  }
}

async function loadTechnicians() {
  try {
    const res = await fetch('/api/requests/technicians', { credentials: 'include' });
    const data = await res.json();
    technicians = data.technicians;

    const select = document.getElementById('technician-select');
    select.innerHTML = '<option value="">-- Select Technician --</option>' +
      technicians.map(t => `<option value="${t.id}">${t.username} (${t.email})</option>`).join('');
  } catch (err) {
    console.error('Failed to load technicians');
  }
}

async function loadRequests() {
  const tbody = document.getElementById('requests-table');
  tbody.innerHTML = `<tr><td colspan="9" class="text-center py-3">
    <div class="spinner-border spinner-border-sm"></div> Loading...
  </td></tr>`;

  const status = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;
  const search = document.getElementById('search').value;

  let url = '/api/requests?';
  if (status) url += `status=${encodeURIComponent(status)}&`;
  if (priority) url += `priority=${priority}&`;
  if (search) url += `search=${encodeURIComponent(search)}`;

  try {
    const res = await fetch(url, { credentials: 'include' });
    const data = await res.json();
    const requests = data.requests;

    if (!requests.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">
        <i class="bi bi-inbox fs-3 d-block mb-2"></i>No requests found
      </td></tr>`;
      return;
    }

    tbody.innerHTML = requests.map(r => `
      <tr>
        <td><small class="text-muted">#${r.id}</small></td>
        <td><strong>${r.equipment_id}</strong></td>
        <td><small>${r.description.substring(0, 50)}${r.description.length > 50 ? '...' : ''}</small></td>
        <td>${priorityBadge(r.priority)}</td>
        <td>${statusBadge(r.status)}</td>
        <td>${r.submitted_by_name}</td>
        <td>${r.assigned_to_name || '<span class="text-muted">Unassigned</span>'}</td>
        <td><small>${formatDate(r.created_at)}</small></td>
        <td>
          ${r.status === 'Pending' ? `
          <button class="btn btn-sm btn-dark" onclick="openAssignModal(${r.id})">
            <i class="bi bi-person-plus"></i> Assign
          </button>` : `<span class="text-muted small"><i class="bi bi-person-check"></i> Assigned</span>`}
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center text-danger">Failed to load</td></tr>`;
  }
}

function openAssignModal(requestId) {
  document.getElementById('assign-request-id').value = requestId;
  new bootstrap.Modal(document.getElementById('assignModal')).show();
}