document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth('technician');
  await loadTasks();

  document.getElementById('save-update-btn').addEventListener('click', async () => {
    const id = document.getElementById('update-request-id').value;
    const status = document.getElementById('update-status').value;
    const notes = document.getElementById('update-notes').value;

    try {
      const res = await fetch(`/api/requests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, notes })
      });

      const data = await res.json();

      if (res.ok) {
        bootstrap.Modal.getInstance(document.getElementById('updateModal')).hide();
        await loadTasks();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (err) {
      alert('Network error');
    }
  });
});

async function loadTasks() {
  const tbody = document.getElementById('tasks-table');
  tbody.innerHTML = `<tr><td colspan="8" class="text-center py-3">
    <div class="spinner-border text-success spinner-border-sm"></div> Loading...
  </td></tr>`;

  try {
    const res = await fetch('/api/requests', { credentials: 'include' });
    const data = await res.json();
    const tasks = data.requests;

    // Update counters
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;
    const resolved = tasks.filter(t => t.status === 'Resolved').length;
    document.getElementById('count-inprogress').textContent = inProgress;
    document.getElementById('count-resolved').textContent = resolved;
    document.getElementById('count-total').textContent = tasks.length;

    if (!tasks.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">
        <i class="bi bi-inbox fs-3 d-block mb-2"></i>No tasks assigned yet
      </td></tr>`;
      return;
    }

    tbody.innerHTML = tasks.map(t => `
      <tr>
        <td><small class="text-muted">#${t.id}</small></td>
        <td><strong>${t.equipment_id}</strong></td>
        <td>${t.location || '—'}</td>
        <td>${priorityBadge(t.priority)}</td>
        <td>${statusBadge(t.status)}</td>
        <td>${t.submitted_by_name}</td>
        <td><small>${formatDate(t.created_at)}</small></td>
        <td>
          ${t.status !== 'Resolved' ? `
          <button class="btn btn-sm btn-outline-success" 
            onclick="openUpdateModal(${t.id}, '${t.status}', \`${(t.notes||'').replace(/`/g,"'")}\`)">
            <i class="bi bi-pencil"></i> Update
          </button>` : '<span class="text-success small"><i class="bi bi-check-circle"></i> Done</span>'}
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Failed to load</td></tr>`;
  }
}

function openUpdateModal(id, currentStatus, currentNotes) {
  document.getElementById('update-request-id').value = id;
  document.getElementById('update-status').value = currentStatus;
  document.getElementById('update-notes').value = currentNotes;
  new bootstrap.Modal(document.getElementById('updateModal')).show();
}