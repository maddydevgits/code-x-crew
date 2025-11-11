// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VerificationContract
 * @dev Smart contract for storing and verifying certificate hashes on blockchain
 */
contract VerificationContract {
    struct CertificateRecord {
        string hash;
        address owner;
        uint256 timestamp;
        bool verified;
        string certificateType;
    }

    mapping(string => CertificateRecord) public certificates;
    mapping(address => string[]) public userCertificates;
    
    address public admin;
    uint256 public totalCertificates;

    event CertificateRegistered(
        string indexed hash,
        address indexed owner,
        uint256 timestamp,
        string certificateType
    );

    event CertificateVerified(
        string indexed hash,
        address indexed verifier,
        uint256 timestamp
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Register a certificate hash on the blockchain
     * @param _hash The SHA-256 hash of the certificate
     * @param _certificateType Type of certificate (education, employment, etc.)
     */
    function registerCertificate(string memory _hash, string memory _certificateType) public {
        require(bytes(certificates[_hash].hash).length == 0, "Certificate already registered");
        require(bytes(_hash).length > 0, "Hash cannot be empty");

        certificates[_hash] = CertificateRecord({
            hash: _hash,
            owner: msg.sender,
            timestamp: block.timestamp,
            verified: false,
            certificateType: _certificateType
        });

        userCertificates[msg.sender].push(_hash);
        totalCertificates++;

        emit CertificateRegistered(_hash, msg.sender, block.timestamp, _certificateType);
    }

    /**
     * @dev Verify a certificate
     * @param _hash The certificate hash to verify
     */
    function verifyCertificate(string memory _hash) public onlyAdmin {
        require(bytes(certificates[_hash].hash).length > 0, "Certificate not found");
        require(!certificates[_hash].verified, "Certificate already verified");

        certificates[_hash].verified = true;

        emit CertificateVerified(_hash, msg.sender, block.timestamp);
    }

    /**
     * @dev Get certificate details
     * @param _hash The certificate hash
     * @return hash The certificate hash
     * @return owner The owner address
     * @return timestamp The timestamp
     * @return verified The verification status
     * @return certificateType The certificate type
     */
    function getCertificate(string memory _hash) public view returns (
        string memory hash,
        address owner,
        uint256 timestamp,
        bool verified,
        string memory certificateType
    ) {
        CertificateRecord memory cert = certificates[_hash];
        require(bytes(cert.hash).length > 0, "Certificate not found");
        return (cert.hash, cert.owner, cert.timestamp, cert.verified, cert.certificateType);
    }

    /**
     * @dev Check if certificate exists
     * @param _hash The certificate hash
     * @return bool True if certificate exists
     */
    function certificateExists(string memory _hash) public view returns (bool) {
        return bytes(certificates[_hash].hash).length > 0;
    }

    /**
     * @dev Get all certificates for a user
     * @param _user The user address
     * @return string[] Array of certificate hashes
     */
    function getUserCertificates(address _user) public view returns (string[] memory) {
        return userCertificates[_user];
    }
}

