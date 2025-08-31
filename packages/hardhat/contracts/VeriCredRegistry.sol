// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title VeriCredRegistry
 * @dev Registry contract for managing approved credential issuers and verification standards
 * @notice This contract maintains a whitelist of approved educational institutions and certification bodies
 */
contract VeriCredRegistry is AccessControl, Pausable {
	bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
	bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

	struct IssuerInfo {
		string name; // Institution/Organization name
		string country; // Country of operation
		string website; // Official website
		string contactEmail; // Contact email
		bool isVerified; // Verification status
		bool isActive; // Active status
		uint256 registrationDate; // Registration timestamp
		uint256 credentialsIssued; // Number of credentials issued
		string[] credentialTypes; // Types of credentials this issuer can issue
	}

	struct CredentialType {
		string name; // e.g., "Bachelor's Degree", "AWS Certification"
		string category; // e.g., "Education", "Professional", "Skill"
		string description; // Description of the credential type
		bool isActive; // Whether this type is active
		uint256 createdDate; // Creation timestamp
	}

	// Storage
	mapping(address => IssuerInfo) public issuers;
	mapping(string => CredentialType) public credentialTypes;
	mapping(address => mapping(string => bool)) public issuerCredentialTypes; // issuer => credentialType => authorized

	address[] public issuerAddresses;
	string[] public credentialTypeNames;

	// Events
	event IssuerRegistered(
		address indexed issuerAddress,
		string name,
		string country,
		address indexed registeredBy
	);

	event IssuerVerified(
		address indexed issuerAddress,
		address indexed verifiedBy
	);

	event IssuerStatusChanged(
		address indexed issuerAddress,
		bool isActive,
		address indexed changedBy
	);

	event CredentialTypeAdded(
		string typeName,
		string category,
		address indexed addedBy
	);

	event IssuerAuthorizedForCredentialType(
		address indexed issuerAddress,
		string credentialType,
		address indexed authorizedBy
	);

	/**
	 * @dev Constructor
	 * @param initialAdmin Address that will receive admin role
	 */
	constructor(address initialAdmin) {
		require(initialAdmin != address(0), "Invalid admin address");

		_grantRole(DEFAULT_ADMIN_ROLE, initialAdmin);
		_grantRole(ADMIN_ROLE, initialAdmin);
		_grantRole(VERIFIER_ROLE, initialAdmin);

		// Add default credential types
		_addCredentialType(
			"Bachelor Degree",
			"Education",
			"Undergraduate degree from accredited institution"
		);
		_addCredentialType(
			"Master Degree",
			"Education",
			"Graduate degree from accredited institution"
		);
		_addCredentialType(
			"PhD",
			"Education",
			"Doctoral degree from accredited institution"
		);
		_addCredentialType(
			"Professional Certificate",
			"Professional",
			"Industry-recognized professional certification"
		);
		_addCredentialType(
			"Skill Badge",
			"Skill",
			"Specific skill verification badge"
		);
		_addCredentialType(
			"Course Completion",
			"Education",
			"Completion certificate for specific courses"
		);
	}

	/**
	 * @dev Register a new issuer
	 * @param issuerAddress Address of the issuer
	 * @param name Institution/Organization name
	 * @param country Country of operation
	 * @param website Official website
	 * @param contactEmail Contact email
	 */
	function registerIssuer(
		address issuerAddress,
		string memory name,
		string memory country,
		string memory website,
		string memory contactEmail
	) external onlyRole(ADMIN_ROLE) whenNotPaused {
		require(issuerAddress != address(0), "Invalid issuer address");
		require(bytes(name).length > 0, "Name required");
		require(bytes(country).length > 0, "Country required");
		require(!issuers[issuerAddress].isActive, "Issuer already registered");

		issuers[issuerAddress] = IssuerInfo({
			name: name,
			country: country,
			website: website,
			contactEmail: contactEmail,
			isVerified: false,
			isActive: true,
			registrationDate: block.timestamp,
			credentialsIssued: 0,
			credentialTypes: new string[](0)
		});

		issuerAddresses.push(issuerAddress);

		emit IssuerRegistered(issuerAddress, name, country, msg.sender);
	}

	/**
	 * @dev Verify an issuer (mark as verified after due diligence)
	 * @param issuerAddress Address of the issuer to verify
	 */
	function verifyIssuer(
		address issuerAddress
	) external onlyRole(VERIFIER_ROLE) whenNotPaused {
		require(issuers[issuerAddress].isActive, "Issuer not registered");
		require(!issuers[issuerAddress].isVerified, "Issuer already verified");

		issuers[issuerAddress].isVerified = true;

		emit IssuerVerified(issuerAddress, msg.sender);
	}

	/**
	 * @dev Change issuer status (activate/deactivate)
	 * @param issuerAddress Address of the issuer
	 * @param isActive New status
	 */
	function setIssuerStatus(
		address issuerAddress,
		bool isActive
	) external onlyRole(ADMIN_ROLE) whenNotPaused {
		require(
			issuers[issuerAddress].registrationDate > 0,
			"Issuer not registered"
		);

		issuers[issuerAddress].isActive = isActive;

		emit IssuerStatusChanged(issuerAddress, isActive, msg.sender);
	}

	/**
	 * @dev Add a new credential type
	 * @param typeName Name of the credential type
	 * @param category Category of the credential
	 * @param description Description of the credential type
	 */
	function addCredentialType(
		string memory typeName,
		string memory category,
		string memory description
	) external onlyRole(ADMIN_ROLE) whenNotPaused {
		_addCredentialType(typeName, category, description);
	}

	/**
	 * @dev Internal function to add credential type
	 */
	function _addCredentialType(
		string memory typeName,
		string memory category,
		string memory description
	) internal {
		require(bytes(typeName).length > 0, "Type name required");
		require(bytes(category).length > 0, "Category required");
		require(
			!credentialTypes[typeName].isActive,
			"Credential type already exists"
		);

		credentialTypes[typeName] = CredentialType({
			name: typeName,
			category: category,
			description: description,
			isActive: true,
			createdDate: block.timestamp
		});

		credentialTypeNames.push(typeName);

		emit CredentialTypeAdded(typeName, category, msg.sender);
	}

	/**
	 * @dev Authorize an issuer to issue a specific credential type
	 * @param issuerAddress Address of the issuer
	 * @param credentialType Type of credential to authorize
	 */
	function authorizeIssuerForCredentialType(
		address issuerAddress,
		string memory credentialType
	) external onlyRole(ADMIN_ROLE) whenNotPaused {
		require(issuers[issuerAddress].isActive, "Issuer not active");
		require(issuers[issuerAddress].isVerified, "Issuer not verified");
		require(
			credentialTypes[credentialType].isActive,
			"Invalid credential type"
		);
		require(
			!issuerCredentialTypes[issuerAddress][credentialType],
			"Already authorized"
		);

		issuerCredentialTypes[issuerAddress][credentialType] = true;
		issuers[issuerAddress].credentialTypes.push(credentialType);

		emit IssuerAuthorizedForCredentialType(
			issuerAddress,
			credentialType,
			msg.sender
		);
	}

	/**
	 * @dev Check if an issuer is authorized to issue a specific credential type
	 * @param issuerAddress Address of the issuer
	 * @param credentialType Type of credential
	 * @return authorized Whether the issuer is authorized
	 */
	function isIssuerAuthorized(
		address issuerAddress,
		string memory credentialType
	) external view returns (bool authorized) {
		return
			issuers[issuerAddress].isActive &&
			issuers[issuerAddress].isVerified &&
			issuerCredentialTypes[issuerAddress][credentialType];
	}

	/**
	 * @dev Get issuer information
	 * @param issuerAddress Address of the issuer
	 * @return issuerInfo Complete issuer information
	 */
	function getIssuerInfo(
		address issuerAddress
	) external view returns (IssuerInfo memory issuerInfo) {
		return issuers[issuerAddress];
	}

	/**
	 * @dev Get all authorized credential types for an issuer
	 * @param issuerAddress Address of the issuer
	 * @return credentialTypes Array of authorized credential types
	 */
	function getIssuerCredentialTypes(
		address issuerAddress
	) external view returns (string[] memory) {
		return issuers[issuerAddress].credentialTypes;
	}

	/**
	 * @dev Get all registered issuers
	 * @return addresses Array of issuer addresses
	 */
	function getAllIssuers()
		external
		view
		returns (address[] memory addresses)
	{
		return issuerAddresses;
	}

	/**
	 * @dev Get all available credential types
	 * @return types Array of credential type names
	 */
	function getAllCredentialTypes()
		external
		view
		returns (string[] memory types)
	{
		return credentialTypeNames;
	}

	/**
	 * @dev Get verified issuers only
	 * @return verifiedIssuers Array of verified issuer addresses
	 */
	function getVerifiedIssuers()
		external
		view
		returns (address[] memory verifiedIssuers)
	{
		uint256 verifiedCount = 0;

		// Count verified issuers
		for (uint256 i = 0; i < issuerAddresses.length; i++) {
			if (
				issuers[issuerAddresses[i]].isVerified &&
				issuers[issuerAddresses[i]].isActive
			) {
				verifiedCount++;
			}
		}

		// Create array of verified issuers
		verifiedIssuers = new address[](verifiedCount);
		uint256 currentIndex = 0;

		for (uint256 i = 0; i < issuerAddresses.length; i++) {
			if (
				issuers[issuerAddresses[i]].isVerified &&
				issuers[issuerAddresses[i]].isActive
			) {
				verifiedIssuers[currentIndex] = issuerAddresses[i];
				currentIndex++;
			}
		}

		return verifiedIssuers;
	}

	/**
	 * @dev Increment credential count for an issuer (called by VeriCredNFT contract)
	 * @param issuerAddress Address of the issuer
	 */
	function incrementCredentialCount(address issuerAddress) external {
		require(issuers[issuerAddress].isActive, "Issuer not active");
		issuers[issuerAddress].credentialsIssued++;
	}

	/**
	 * @dev Emergency pause
	 */
	function pause() external onlyRole(ADMIN_ROLE) {
		_pause();
	}

	/**
	 * @dev Unpause
	 */
	function unpause() external onlyRole(ADMIN_ROLE) {
		_unpause();
	}
}
