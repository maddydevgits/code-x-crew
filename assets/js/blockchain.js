// Blockchain status and verification functions

// Get blockchain status
async function getBlockchainStatus() {
  try {
    const data = await apiRequest('/blockchain/status');
    return data;
  } catch (error) {
    console.error('Error getting blockchain status:', error);
    return { connected: false, error: error.message };
  }
}

// Verify certificate on blockchain
async function verifyOnBlockchain(hash) {
  try {
    const data = await apiRequest(`/blockchain/verify/${hash}`);
    return data;
  } catch (error) {
    console.error('Error verifying on blockchain:', error);
    throw error;
  }
}

// Get certificate proof from blockchain
async function getCertificateProof(hash) {
  try {
    const data = await apiRequest(`/blockchain/proof/${hash}`);
    return data;
  } catch (error) {
    console.error('Error getting certificate proof:', error);
    throw error;
  }
}

// Display blockchain proof
function displayBlockchainProof(proof) {
  if (!proof || !proof.blockchain) {
    return '<p class="text-gray-500">Blockchain proof not available</p>';
  }

  const { blockchain } = proof;
  const isVerified = blockchain.verified;

  return `
    <div class="bg-white rounded-lg border-2 ${isVerified ? 'border-green-500' : 'border-yellow-500'} p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">
          <i class="fas fa-link text-indigo-600 mr-2"></i>Blockchain Verification
        </h3>
        <span class="px-3 py-1 rounded-full ${isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
          ${isVerified ? 'Verified' : 'Pending'}
        </span>
      </div>
      
      <div class="space-y-3">
        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
          <span class="text-sm text-gray-600">Transaction Hash</span>
          <span class="font-mono text-xs text-gray-900 break-all max-w-xs">${blockchain.transactionHash || 'N/A'}</span>
        </div>
        
        <!-- Block number removed - can be retrieved from transaction receipt if needed -->
        
        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
          <span class="text-sm text-gray-600">Owner Address</span>
          <span class="font-mono text-xs text-gray-900 break-all max-w-xs">${blockchain.owner || 'N/A'}</span>
        </div>
        
        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
          <span class="text-sm text-gray-600">Timestamp</span>
          <span class="font-semibold text-gray-900">${blockchain.timestamp ? new Date(blockchain.timestamp * 1000).toLocaleString() : 'N/A'}</span>
        </div>
      </div>
    </div>
  `;
}

