// Load dashboard data
async function loadDashboard() {
  try {
    const data = await apiRequest('/certificates');
    const certificates = data.certificates || [];

    // Update stats
    document.getElementById('totalCertificates').textContent = certificates.length;
    document.getElementById('verifiedCount').textContent = certificates.filter(c => c.verified).length;
    document.getElementById('pendingCount').textContent = certificates.filter(c => !c.verified).length;

    // Display certificates
    displayCertificates(certificates);
  } catch (error) {
    console.error('Error loading dashboard:', error);
    document.getElementById('certificatesList').innerHTML = `
      <div class="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg">
        <div class="flex items-center">
          <i class="fas fa-exclamation-circle mr-2"></i>
          <div>
            <p class="font-semibold">Error loading certificates</p>
            <p class="text-sm">${error.message}</p>
          </div>
        </div>
      </div>
    `;
  }
}

// Display certificates list
function displayCertificates(certificates) {
  const container = document.getElementById('certificatesList');

  if (certificates.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16">
        <div class="bg-gradient-to-br from-indigo-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <i class="fas fa-certificate text-5xl text-indigo-600"></i>
        </div>
        <p class="text-xl font-bold text-gray-900 mb-2">No certificates yet</p>
        <p class="text-sm text-gray-600 mb-6">Register your first certificate to get started</p>
        <a href="register-certificate.html" class="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold">
          <i class="fas fa-plus-circle mr-2"></i>Register Certificate
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = certificates.map(cert => `
    <div class="bg-white border-2 border-gray-100 rounded-xl p-5 hover:border-indigo-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-start space-x-4 mb-3">
            <div class="bg-gradient-to-br from-indigo-500 to-purple-600 w-14 h-14 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <i class="fas fa-certificate text-white text-xl"></i>
            </div>
            <div class="flex-1">
              <div class="flex items-center flex-wrap gap-2 mb-2">
                <h3 class="text-lg font-bold text-gray-900">${cert.title}</h3>
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                  cert.verified 
                    ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200' 
                    : 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border border-yellow-200'
                }">
                  <i class="fas fa-${cert.verified ? 'check-circle' : 'clock'} mr-1"></i>${cert.verified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <p class="text-sm text-gray-600 mb-3 flex items-center">
                <i class="fas fa-building text-xs mr-2 text-indigo-500"></i>${cert.issuer}
              </p>
              <div class="flex flex-wrap items-center gap-3 text-sm">
                <span class="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium text-xs">
                  <i class="fas fa-tag mr-1"></i>${cert.certificateType.charAt(0).toUpperCase() + cert.certificateType.slice(1)}
                </span>
                <span class="text-gray-500 flex items-center">
                  <i class="fas fa-calendar text-xs mr-1"></i>${formatDate(cert.issueDate)}
                </span>
                ${cert.expiryDate ? `
                <span class="text-gray-500 flex items-center">
                  <i class="fas fa-calendar-times text-xs mr-1"></i>Expires: ${formatDate(cert.expiryDate)}
                </span>
                ` : ''}
                ${cert.blockchainTxHash ? `
                <span class="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-medium border border-green-200 flex items-center">
                  <i class="fas fa-link mr-1"></i>On Blockchain
                </span>
                ` : ''}
                ${cert.certificateNumber ? `
                <span class="text-gray-500 flex items-center text-xs">
                  <i class="fas fa-barcode mr-1"></i>#${cert.certificateNumber}
                </span>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
        <div class="flex flex-col space-y-2 ml-4">
          ${cert.verified && cert.hash ? `
          <a href="verify.html?hash=${cert.hash}" 
            class="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm font-semibold text-center">
            <i class="fas fa-eye mr-1"></i>View
          </a>
          ` : `
          <button onclick="verifyCertificate('${cert._id}')" 
            class="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm font-semibold">
            <i class="fas fa-check-circle mr-1"></i>Verify
          </button>
          `}
          ${cert.fileUrl ? `
          <a href="${cert.fileUrl}" target="_blank" 
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all text-sm font-medium text-center border border-gray-200">
            <i class="fas fa-download mr-1"></i>Download
          </a>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// Verify certificate
async function verifyCertificate(certificateId) {
  if (!confirm('Are you sure you want to verify this certificate?')) {
    return;
  }

  try {
    const data = await apiRequest('/certificates/verify', {
      method: 'POST',
      body: JSON.stringify({ certificateId }),
    });

    showSuccess('successMessage', 'Certificate verified successfully!');
    setTimeout(() => {
      loadDashboard(); // Reload to show updated status
    }, 1000);
  } catch (error) {
    showError('errorMessage', error.message || 'Failed to verify certificate');
  }
}

// Make verifyCertificate available globally
window.verifyCertificate = verifyCertificate;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('dashboard.html')) {
    loadDashboard();
  }
});

