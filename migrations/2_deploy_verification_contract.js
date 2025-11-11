const VerificationContract = artifacts.require('VerificationContract');

module.exports = function (deployer) {
  deployer.deploy(VerificationContract);
};

