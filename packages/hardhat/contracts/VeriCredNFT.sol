// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title VeriCredNFT
 * @dev A tamper-proof credential verification system using NFTs on Lisk blockchain
 * @notice This contract allows approved issuers to mint verifiable credentials as NFTs
 * Each credential contains immutable data about educational achievements, certifications, or skills
 */
contract VeriCredNFT is
	ERC721URIStorage,
	AccessControl,
	Pausable,
	ReentrancyGuard
{
	// Role definitions
	bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
	bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
	bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

	// Credential struct to store essential credential data on-chain
	struct Credential {
		string credentialType; // e.g., "Bachelor of Science", "AWS Certification"
		string issuerName; // e.g., "Harvard University", "Amazon Web Services"
		string holderName; // Full name of the credential holder
		uint256 issuanceDate; // Unix timestamp
		uint256 expirationDate; // Unix timestamp (0 if never expires)
		bool isRevoked; // Revocation status
		string credentialId; // Unique identifier from issuer's system
		bytes32 dataHash; // Hash of additional credential data
	}

	// Storage
	mapping(uint256 => Credential) public credentials;
	mapping(address => string) public issuerProfiles; // Issuer address => profile data
	mapping(string => bool) public usedCredentialIds; // Prevent duplicate credential IDs

	uint256 private _nextTokenId = 1;

	// Events
	event CredentialIssued(
		uint256 indexed tokenId,
		address indexed holder,
		address indexed issuer,
		string credentialType,
		string credentialId
	);

	event CredentialRevoked(
		uint256 indexed tokenId,
		address indexed revoker,
		string reason
	);

	event IssuerRegistered(
		address indexed issuer,
		string issuerName,
		address indexed registeredBy
	);

	/**
	 * @dev Constructor initializes the contract with admin role
	 * @param initialAdmin Address that will receive admin role
	 */
	constructor(address initialAdmin) ERC721("VeriCred", "VCRED") {
		require(initialAdmin != address(0), "Invalid admin address");

		_grantRole(DEFAULT_ADMIN_ROLE, initialAdmin);
		_grantRole(ADMIN_ROLE, initialAdmin);
	}

	/**
	 * @dev Register a new issuer with their profile information
	 * @param issuer Address of the issuer to register
	 * @param issuerName Name of the institution/organization
	 * @param profileData Additional profile information (JSON string)
	 */
	function registerIssuer(
		address issuer,
		string memory issuerName,
		string memory profileData
	) external onlyRole(ADMIN_ROLE) {
		require(issuer != address(0), "Invalid issuer address");
		require(bytes(issuerName).length > 0, "Issuer name required");

		_grantRole(ISSUER_ROLE, issuer);
		issuerProfiles[issuer] = profileData;

		emit IssuerRegistered(issuer, issuerName, msg.sender);
	}

	/**
	 * @dev Issue a new credential as an NFT
	 * @param holder Address of the credential holder
	 * @param credentialData The credential information
	 * @param tokenURI URI pointing to additional credential metadata (JSON)
	 */
	function issueCredential(
		address holder,
		Credential memory credentialData,
		string memory tokenURI
	)
		external
		onlyRole(ISSUER_ROLE)
		whenNotPaused
		nonReentrant
		returns (uint256)
	{
		require(holder != address(0), "Invalid holder address");
		require(
			bytes(credentialData.credentialType).length > 0,
			"Credential type required"
		);
		require(
			bytes(credentialData.issuerName).length > 0,
			"Issuer name required"
		);
		require(
			bytes(credentialData.holderName).length > 0,
			"Holder name required"
		);
		require(
			bytes(credentialData.credentialId).length > 0,
			"Credential ID required"
		);
		require(
			!usedCredentialIds[credentialData.credentialId],
			"Credential ID already used"
		);
		require(
			credentialData.issuanceDate <= block.timestamp,
			"Invalid issuance date"
		);

		if (credentialData.expirationDate > 0) {
			require(
				credentialData.expirationDate > credentialData.issuanceDate,
				"Invalid expiration date"
			);
		}

		uint256 tokenId = _nextTokenId++;

		// Mark credential ID as used
		usedCredentialIds[credentialData.credentialId] = true;

		// Store credential data
		credentials[tokenId] = credentialData;

		// Mint the NFT
		_mint(holder, tokenId);
		_setTokenURI(tokenId, tokenURI);

		emit CredentialIssued(
			tokenId,
			holder,
			msg.sender,
			credentialData.credentialType,
			credentialData.credentialId
		);

		return tokenId;
	}

	/**
	 * @dev Revoke a credential
	 * @param tokenId Token ID of the credential to revoke
	 * @param reason Reason for revocation
	 */
	function revokeCredential(uint256 tokenId, string memory reason) external {
		require(_ownerOf(tokenId) != address(0), "Credential does not exist");

		Credential storage credential = credentials[tokenId];
		require(!credential.isRevoked, "Credential already revoked");

		// Only issuer or admin can revoke
		require(
			hasRole(ISSUER_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
			"Unauthorized to revoke"
		);

		credential.isRevoked = true;

		emit CredentialRevoked(tokenId, msg.sender, reason);
	}

	/**
	 * @dev Verify a credential's authenticity and validity
	 * @param tokenId Token ID of the credential to verify
	 * @return isValid Whether the credential is valid
	 * @return credential The credential data
	 */
	function verifyCredential(
		uint256 tokenId
	) external view returns (bool isValid, Credential memory credential) {
		require(_ownerOf(tokenId) != address(0), "Credential does not exist");

		credential = credentials[tokenId];

		// Check if credential is valid
		isValid =
			!credential.isRevoked &&
			(credential.expirationDate == 0 ||
				credential.expirationDate > block.timestamp);

		return (isValid, credential);
	}

	/**
	 * @dev Get all credentials owned by a specific address
	 * @param owner Address of the credential holder
	 * @return tokenIds Array of token IDs owned by the address
	 */
	function getCredentialsByOwner(
		address owner
	) external view returns (uint256[] memory tokenIds) {
		uint256 balance = balanceOf(owner);
		tokenIds = new uint256[](balance);

		uint256 currentIndex = 0;
		for (uint256 i = 1; i < _nextTokenId && currentIndex < balance; i++) {
			if (_ownerOf(i) == owner) {
				tokenIds[currentIndex] = i;
				currentIndex++;
			}
		}

		return tokenIds;
	}

	/**
	 * @dev Check if a credential is expired
	 * @param tokenId Token ID of the credential
	 * @return expired Whether the credential is expired
	 */
	function isCredentialExpired(
		uint256 tokenId
	) external view returns (bool expired) {
		require(_ownerOf(tokenId) != address(0), "Credential does not exist");

		Credential memory credential = credentials[tokenId];

		if (credential.expirationDate == 0) {
			return false; // Never expires
		}

		return credential.expirationDate <= block.timestamp;
	}

	/**
	 * @dev Get issuer profile information
	 * @param issuer Address of the issuer
	 * @return profileData Profile information of the issuer
	 */
	function getIssuerProfile(
		address issuer
	) external view returns (string memory profileData) {
		require(hasRole(ISSUER_ROLE, issuer), "Address is not an issuer");
		return issuerProfiles[issuer];
	}

	/**
	 * @dev Emergency pause function
	 */
	function pause() external onlyRole(ADMIN_ROLE) {
		_pause();
	}

	/**
	 * @dev Unpause function
	 */
	function unpause() external onlyRole(ADMIN_ROLE) {
		_unpause();
	}

	/**
	 * @dev Override transfer functions to make credentials soulbound (non-transferable)
	 * Only the credential holder can transfer to themselves (for wallet changes)
	 */
	function transferFrom(
		address from,
		address to,
		uint256 tokenId
	) public override(ERC721, IERC721) whenNotPaused {
		require(
			from == to || hasRole(ADMIN_ROLE, msg.sender),
			"Credentials are non-transferable"
		);
		super.transferFrom(from, to, tokenId);
	}

	function safeTransferFrom(
		address from,
		address to,
		uint256 tokenId,
		bytes memory data
	) public override(ERC721, IERC721) whenNotPaused {
		require(
			from == to || hasRole(ADMIN_ROLE, msg.sender),
			"Credentials are non-transferable"
		);
		super.safeTransferFrom(from, to, tokenId, data);
	}

	/**
	 * @dev Override supportsInterface to include AccessControl
	 */
	function supportsInterface(
		bytes4 interfaceId
	) public view override(ERC721URIStorage, AccessControl) returns (bool) {
		return super.supportsInterface(interfaceId);
	}

	/**
	 * @dev Get total number of credentials issued
	 */
	function totalSupply() external view returns (uint256) {
		return _nextTokenId - 1;
	}
}
