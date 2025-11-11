// Certificate registration form handler
document.addEventListener('DOMContentLoaded', () => {
  const certificateForm = document.getElementById('certificateForm');
  if (certificateForm) {
    certificateForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData();
      formData.append('certificateType', document.getElementById('certificateType').value);
      formData.append('title', document.getElementById('title').value);
      formData.append('issuer', document.getElementById('issuer').value);
      formData.append('issueDate', document.getElementById('issueDate').value);
      formData.append('expiryDate', document.getElementById('expiryDate').value || '');
      formData.append('certificateNumber', document.getElementById('certificateNumber').value || '');
      formData.append('rfidTagId', document.getElementById('rfidTagId').value || '');

      const fileInput = document.getElementById('certificateFile');
      if (fileInput.files.length > 0) {
        formData.append('file', fileInput.files[0]);
      }

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/certificates/register`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        showSuccess('successMessage', 'Certificate registered successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1500);
      } catch (error) {
        showError('errorMessage', error.message);
      }
    });
  }
});

// Load certificate details
async function loadCertificateDetails(certificateId) {
  try {
    const data = await apiRequest(`/certificates/${certificateId}`);
    return data.certificate;
  } catch (error) {
    console.error('Error loading certificate:', error);
    throw error;
  }
}

// Get verification by hash
async function getVerificationByHash(hash) {
  try {
    const response = await fetch(`${API_BASE_URL}/certificates/verify/${hash}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Verification not found');
    }

    return data;
  } catch (error) {
    console.error('Error loading verification:', error);
    throw error;
  }
}

