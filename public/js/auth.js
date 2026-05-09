// Shared auth utilities used by all dashboard pages

// Check session and redirect if wrong role
async function checkAuth(requiredRole) {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) {
      window.location.href = '/login.html';
      return null;
    }
    const data = await res.json();
    const user = data.user;

    if (requiredRole && user.role !== requiredRole) {
      alert('Access denied. Redirecting to your dashboard.');
      redirectByRole(user.role);
      return null;
    }

    // Set username in navbar
    const nameEl = document.getElementById('user-name');
    if (nameEl) nameEl.textContent = user.username;

    return user;
  } catch (err) {
    window.location.href = '/login.html';
    return null;
  }
}

function redirectByRole(role) {
  if (role === 'admin') window.location.href = '/admin.html';
  else if (role === 'technician') window.location.href = '/technician.html';
  else window.location.href = '/worker.html';
}

// Logout handler — wire up to any logout button
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      window.location.href = '/login.html';
    });
  }
});

// Helpers
function priorityBadge(priority) {
  const map = {
    low: 'badge-priority-low',
    medium: 'badge-priority-medium',
    high: 'badge-priority-high',
    critical: 'badge-priority-critical'
  };
  return `<span class="badge rounded-pill ${map[priority] || ''}">${priority.toUpperCase()}</span>`;
}

function statusBadge(status) {
  const map = {
    'Pending': 'badge-status-pending',
    'In Progress': 'badge-status-inprogress',
    'Resolved': 'badge-status-resolved'
  };
  return `<span class="badge rounded-pill ${map[status] || ''}">${status}</span>`;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}