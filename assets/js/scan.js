// NFC/RFID scanning functionality
let scanning = false;

document.addEventListener('DOMContentLoaded', () => {
  const startScanBtn = document.getElementById('startScanBtn');
  const verifyTagBtn = document.getElementById('verifyTagBtn');
  const scanArea = document.getElementById('scanArea');

  // Start scan button
  if (startScanBtn) {
    startScanBtn.addEventListener('click', async () => {
      if (scanning) return;

      scanning = true;
      startScanBtn.disabled = true;
      startScanBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Scanning...';

      // Check if browser supports NFC
      if ('NDEFReader' in window) {
        try {
          const ndef = new NDEFReader();
          await ndef.scan();

          ndef.addEventListener('reading', async (event) => {
            const tagId = event.serialNumber;
            await verifyTag(tagId);
          });

          scanArea.innerHTML = `
            <i class="fas fa-mobile-alt text-6xl text-indigo-600 mb-4 animate-pulse"></i>
            <p class="text-lg font-semibold text-gray-700 mb-2">Scanning for NFC tags...</p>
            <p class="text-sm text-gray-500">Place your NFC tag near the device</p>
          `;
        } catch (error) {
          console.error('NFC error:', error);
          // Fallback to simulation
          simulateScan();
        }
      } else {
        // Browser doesn't support NFC, use simulation
        simulateScan();
      }
    });
  }

  // Manual verification
  if (verifyTagBtn) {
    verifyTagBtn.addEventListener('click', async () => {
      const tagId = document.getElementById('manualTagId').value.trim();
      if (!tagId) {
        showError('errorMessage', 'Please enter a tag ID');
        return;
      }
      await verifyTag(tagId);
    });
  }
});

// Simulate NFC scan (for development/testing)
function simulateScan() {
  setTimeout(async () => {
    // Generate a random tag ID for simulation
    const simulatedTagId = Math.random().toString(16).substring(2, 18).toUpperCase();
    await verifyTag(simulatedTagId);
  }, 2000);
}

// Verify tag
async function verifyTag(tagId) {
  try {
    // First, try to find user by NFC tag
    const response = await fetch(`${API_BASE_URL}/certificates/verify/${tagId}`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      displayVerificationResults(data, tagId);
    } else {
      // Try searching by hash if tag ID doesn't work
      showError('errorMessage', 'Tag not found. Please check the tag ID or register a certificate first.');
    }

    // Reset scan state
    scanning = false;
    const startScanBtn = document.getElementById('startScanBtn');
    if (startScanBtn) {
      startScanBtn.disabled = false;
      startScanBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Start Scan';
    }
  } catch (error) {
    showError('errorMessage', `Error verifying tag: ${error.message}`);
    scanning = false;
  }
}

// Display verification results
function displayVerificationResults(data, tagId) {
  const resultsContainer = document.getElementById('scanResults');
  const resultsContent = document.getElementById('resultsContent');

  if (!data.certificate) {
    resultsContent.innerHTML = `
      <div class="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-md">
        Tag ID: ${tagId}<br>
        No certificate found for this tag.
      </div>
    `;
  } else {
    const { certificate, verification, blockchainData } = data;

    resultsContent.innerHTML = `
      <div class="space-y-4">
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <div class="flex items-center space-x-3 mb-3">
            <i class="fas fa-check-circle text-2xl text-green-600"></i>
            <div>
              <h3 class="font-semibold text-gray-900">Tag Verified</h3>
              <p class="text-sm text-gray-600">Tag ID: ${tagId}</p>
            </div>
          </div>
        </div>

        <div class="border border-gray-200 rounded-lg p-4">
          <h4 class="font-semibold text-gray-900 mb-2">Certificate Details</h4>
          <div class="space-y-2 text-sm">
            <p><span class="text-gray-600">Title:</span> <span class="font-medium">${certificate.title}</span></p>
            <p><span class="text-gray-600">Issuer:</span> <span class="font-medium">${certificate.issuer}</span></p>
            <p><span class="text-gray-600">Type:</span> <span class="font-medium capitalize">${certificate.certificateType}</span></p>
            <p><span class="text-gray-600">Issue Date:</span> <span class="font-medium">${formatDate(certificate.issueDate)}</span></p>
            <p><span class="text-gray-600">Status:</span> 
              <span class="px-2 py-1 rounded-full ${certificate.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                ${certificate.verified ? 'Verified' : 'Pending'}
              </span>
            </p>
          </div>
        </div>

        ${blockchainData ? `
        <div class="border border-indigo-200 rounded-lg p-4 bg-indigo-50">
          <h4 class="font-semibold text-gray-900 mb-2">
            <i class="fas fa-link text-indigo-600 mr-2"></i>Blockchain Proof
          </h4>
          <div class="space-y-2 text-sm">
            <p><span class="text-gray-600">Verified:</span> 
              <span class="font-medium">${blockchainData.verified ? 'Yes' : 'No'}</span>
            </p>
            ${certificate.blockchainTxHash ? `
            <p><span class="text-gray-600">Transaction:</span> 
              <span class="font-mono text-xs break-all">${certificate.blockchainTxHash}</span>
            </p>
            ` : ''}
          </div>
        </div>
        ` : ''}

        ${certificate.hash ? `
        <div class="pt-4">
          <a href="verify.html?hash=${certificate.hash}" 
            class="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition">
            <i class="fas fa-external-link-alt mr-2"></i>View Full Details
          </a>
        </div>
        ` : ''}
      </div>
    `;
  }

  resultsContainer.classList.remove('hidden');
  document.getElementById('errorMessage').classList.add('hidden');
}

