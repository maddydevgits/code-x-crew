// Admin panel functionality

let currentTab = 'users';

// Tab switching
document.addEventListener('DOMContentLoaded', () => {
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      switchTab(tab);
    });
  });

  // Load initial data
  loadDashboard();
  loadUsers();
});

function switchTab(tab) {
  currentTab = tab;

  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active', 'text-indigo-600', 'border-indigo-600');
    btn.classList.add('text-gray-500');
  });

  const activeBtn = document.querySelector(`[data-tab="${tab}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active', 'text-indigo-600', 'border-indigo-600');
    activeBtn.classList.remove('text-gray-500');
  }

  // Update tab content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.add('hidden');
  });

  const activeContent = document.getElementById(`${tab}Tab`);
  if (activeContent) {
    activeContent.classList.remove('hidden');
  }

  // Load tab-specific data
  switch (tab) {
    case 'users':
      loadUsers();
      break;
    case 'certificates':
      loadCertificates();
      break;
    case 'verifications':
      loadVerifications();
      break;
    case 'audit':
      loadAuditLogs();
      break;
  }
}

// Load admin dashboard stats
async function loadDashboard() {
  try {
    const data = await apiRequest('/admin/dashboard');
    
    document.getElementById('totalUsers').textContent = data.stats.totalUsers || 0;
    document.getElementById('totalCertificates').textContent = data.stats.totalCertificates || 0;
    document.getElementById('verifiedCount').textContent = data.stats.totalVerifications || 0;
    document.getElementById('pendingCount').textContent = data.stats.pendingVerifications || 0;
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// Load users
async function loadUsers() {
  try {
    const data = await apiRequest('/admin/users');
    displayUsers(data.users || []);
  } catch (error) {
    document.getElementById('usersList').innerHTML = `
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
        Error loading users: ${error.message}
      </div>
    `;
  }
}

function displayUsers(users) {
  const container = document.getElementById('usersList');
  
  if (users.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-users text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500 text-lg">No users found</p>
      </div>
    `;
    return;
  }

  container.innerHTML = users.map(user => `
    <div class="bg-white border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-center space-x-3 mb-2">
            <div class="bg-gradient-to-br from-indigo-500 to-purple-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg">
              <i class="fas fa-user text-white text-lg"></i>
            </div>
            <div>
              <h3 class="font-bold text-lg text-gray-900">${user.firstName} ${user.lastName}</h3>
              <p class="text-sm text-gray-600 flex items-center">
                <i class="fas fa-envelope text-xs mr-1"></i>${user.email}
              </p>
            </div>
          </div>
          <div class="flex items-center space-x-4 mt-3">
            <span class="px-3 py-1 text-xs font-semibold rounded-full ${
              user.role === 'admin' ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border border-purple-200' : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300'
            }">
              <i class="fas fa-${user.role === 'admin' ? 'user-shield' : 'user'} mr-1"></i>${user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
            <span class="text-xs text-gray-500 flex items-center">
              <i class="fas fa-calendar text-xs mr-1"></i>Joined: ${formatDate(user.createdAt)}
            </span>
          </div>
        </div>
        <div class="flex space-x-2 ml-4">
          <select onchange="updateUserRole('${user._id}', this.value)" 
            class="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-300">
            <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </div>
      </div>
    </div>
  `).join('');
}

// Update user role
async function updateUserRole(userId, role) {
  try {
    await apiRequest(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
    showSuccess('successMessage', 'User role updated successfully');
    loadUsers();
  } catch (error) {
    showError('errorMessage', error.message);
  }
}

// Load certificates
async function loadCertificates() {
  try {
    const data = await apiRequest('/admin/certificates');
    displayCertificates(data.certificates || []);
  } catch (error) {
    document.getElementById('certificatesList').innerHTML = `
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
        Error loading certificates: ${error.message}
      </div>
    `;
  }
}

function displayCertificates(certificates) {
  const container = document.getElementById('certificatesList');
  
  if (certificates.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-certificate text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500 text-lg">No certificates found</p>
      </div>
    `;
    return;
  }

  container.innerHTML = certificates.map(cert => `
    <div class="bg-white border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-start space-x-3 mb-3">
            <div class="bg-gradient-to-br from-indigo-500 to-purple-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <i class="fas fa-certificate text-white text-lg"></i>
            </div>
            <div class="flex-1">
              <h3 class="font-bold text-lg text-gray-900 mb-1">${cert.title}</h3>
              <p class="text-sm text-gray-600 mb-2 flex items-center">
                <i class="fas fa-building text-xs mr-1"></i>${cert.issuer}
              </p>
              <div class="flex flex-wrap items-center gap-3 text-sm">
                <span class="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium text-xs">
                  <i class="fas fa-tag mr-1"></i>${cert.certificateType}
                </span>
                <span class="text-gray-500 text-xs">
                  <i class="fas fa-user mr-1"></i>${cert.userId?.firstName || 'N/A'} ${cert.userId?.lastName || ''}
                </span>
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                  cert.verified ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200' : 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border border-yellow-200'
                }">
                  <i class="fas fa-${cert.verified ? 'check-circle' : 'clock'} mr-1"></i>${cert.verified ? 'Verified' : 'Pending'}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="flex space-x-2 ml-4">
          ${!cert.verified ? `
          <button onclick="verifyCertificateAdmin('${cert._id}')" 
            class="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm font-semibold">
            <i class="fas fa-check-circle mr-1"></i>Verify
          </button>
          ` : `
          <span class="px-4 py-2 bg-green-100 text-green-800 rounded-xl text-sm font-semibold border border-green-200">
            <i class="fas fa-check-circle mr-1"></i>Verified
          </span>
          `}
        </div>
      </div>
    </div>
  `).join('');
}

// Verify certificate (admin)
async function verifyCertificateAdmin(certificateId) {
  if (!confirm('Verify this certificate on blockchain?')) {
    return;
  }

  try {
    const data = await apiRequest('/certificates/verify', {
      method: 'POST',
      body: JSON.stringify({ certificateId }),
    });

    alert('Certificate verified successfully!');
    loadCertificates(); // Reload list
  } catch (error) {
    alert('Error: ' + (error.message || 'Failed to verify certificate'));
  }
}

// Make function available globally
window.verifyCertificateAdmin = verifyCertificateAdmin;

// Load verifications
async function loadVerifications() {
  try {
    const data = await apiRequest('/admin/verifications');
    displayVerifications(data.verifications || []);
  } catch (error) {
    document.getElementById('verificationsList').innerHTML = `
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
        Error loading verifications: ${error.message}
      </div>
    `;
  }
}

function displayVerifications(verifications) {
  const container = document.getElementById('verificationsList');
  
  if (verifications.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-check-double text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500 text-lg">No verifications found</p>
      </div>
    `;
    return;
  }

  container.innerHTML = verifications.map(ver => `
    <div class="bg-white border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
      <div class="flex items-start space-x-4">
        <div class="bg-gradient-to-br from-green-500 to-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
          <i class="fas fa-check-double text-white text-lg"></i>
        </div>
        <div class="flex-1">
          <h3 class="font-bold text-lg text-gray-900 mb-1">${ver.certificateId?.title || 'N/A'}</h3>
          <p class="text-sm text-gray-600 mb-3 flex items-center">
            <i class="fas fa-user text-xs mr-1"></i>${ver.userId?.firstName || 'N/A'} ${ver.userId?.lastName || ''}
          </p>
          <div class="flex flex-wrap items-center gap-3">
            <span class="px-3 py-1 rounded-full text-xs font-semibold ${
              ver.status === 'verified' ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200' : 
              ver.status === 'pending' ? 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border border-yellow-200' : 
              'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200'
            }">
              <i class="fas fa-${ver.status === 'verified' ? 'check-circle' : ver.status === 'pending' ? 'clock' : 'times-circle'} mr-1"></i>${ver.status.charAt(0).toUpperCase() + ver.status.slice(1)}
            </span>
            <span class="text-xs text-gray-500 flex items-center">
              <i class="fas fa-calendar text-xs mr-1"></i>${formatDateTime(ver.verificationDate || ver.createdAt)}
            </span>
            ${ver.verifierId ? `
            <span class="text-xs text-gray-500 flex items-center">
              <i class="fas fa-user-shield text-xs mr-1"></i>Verified by: ${ver.verifierId?.firstName || 'Admin'} ${ver.verifierId?.lastName || ''}
            </span>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Load audit logs
async function loadAuditLogs() {
  try {
    const data = await apiRequest('/admin/audit-logs?limit=50');
    displayAuditLogs(data.logs || []);
  } catch (error) {
    document.getElementById('auditLogs').innerHTML = `
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
        Error loading audit logs: ${error.message}
      </div>
    `;
  }
}

function displayAuditLogs(logs) {
  const container = document.getElementById('auditLogs');
  
  if (logs.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-history text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500 text-lg">No audit logs found</p>
      </div>
    `;
    return;
  }

  const actionIcons = {
    'create': 'fa-plus-circle',
    'update': 'fa-edit',
    'delete': 'fa-trash',
    'login': 'fa-sign-in-alt',
    'logout': 'fa-sign-out-alt',
    'verify': 'fa-check-circle',
    'view': 'fa-eye'
  };

  const actionColors = {
    'create': 'from-blue-500 to-cyan-600',
    'update': 'from-yellow-500 to-orange-600',
    'delete': 'from-red-500 to-pink-600',
    'login': 'from-green-500 to-emerald-600',
    'logout': 'from-gray-500 to-gray-600',
    'verify': 'from-purple-500 to-indigo-600',
    'view': 'from-indigo-500 to-purple-600'
  };

  container.innerHTML = logs.map(log => {
    const icon = actionIcons[log.action] || 'fa-circle';
    const color = actionColors[log.action] || 'from-gray-500 to-gray-600';
    return `
    <div class="bg-white border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
      <div class="flex items-start space-x-4">
        <div class="bg-gradient-to-br ${color} w-12 h-12 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
          <i class="fas ${icon} text-white text-lg"></i>
        </div>
        <div class="flex-1">
          <div class="flex items-center space-x-3 mb-2">
            <span class="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              ${log.action.charAt(0).toUpperCase() + log.action.slice(1)}
            </span>
            <span class="px-3 py-1 text-xs font-medium rounded-lg bg-gray-100 text-gray-700">
              <i class="fas fa-tag mr-1"></i>${log.resourceType}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-sm">
            <span class="text-gray-600 flex items-center">
              <i class="fas fa-user text-xs mr-1"></i>${log.userId?.firstName || 'System'} ${log.userId?.lastName || ''}
            </span>
            <span class="text-gray-500 flex items-center">
              <i class="fas fa-clock text-xs mr-1"></i>${formatDateTime(log.timestamp)}
            </span>
            ${log.ipAddress ? `
            <span class="text-gray-500 flex items-center">
              <i class="fas fa-network-wired text-xs mr-1"></i>${log.ipAddress}
            </span>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
    `;
  }).join('');
}

// Make updateUserRole available globally
window.updateUserRole = updateUserRole;

