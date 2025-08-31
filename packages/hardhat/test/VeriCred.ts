import { expect } from "chai";
import { ethers } from "hardhat";
import { VeriCredNFT, VeriCredRegistry } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("VeriCred System", function () {
  let veriCredNFT: VeriCredNFT;
  let veriCredRegistry: VeriCredRegistry;
  let admin: HardhatEthersSigner;
  let issuer: HardhatEthersSigner;
  let student: HardhatEthersSigner;
  let verifier: HardhatEthersSigner;

  before(async () => {
    [admin, issuer, student, verifier] = await ethers.getSigners();

    // Deploy VeriCredRegistry
    const VeriCredRegistryFactory = await ethers.getContractFactory("VeriCredRegistry");
    veriCredRegistry = (await VeriCredRegistryFactory.deploy(admin.address)) as VeriCredRegistry;
    await veriCredRegistry.waitForDeployment();

    // Deploy VeriCredNFT
    const VeriCredNFTFactory = await ethers.getContractFactory("VeriCredNFT");
    veriCredNFT = (await VeriCredNFTFactory.deploy(admin.address)) as VeriCredNFT;
    await veriCredNFT.waitForDeployment();
  });

  describe("VeriCredRegistry", function () {
    it("Should deploy with correct admin", async function () {
      const adminRole = await veriCredRegistry.ADMIN_ROLE();
      expect(await veriCredRegistry.hasRole(adminRole, admin.address)).to.be.true;
    });

    it("Should register and verify issuer", async function () {
      await veriCredRegistry.connect(admin).registerIssuer(
        issuer.address,
        "Test University",
        "Test Country",
        "https://test.edu",
        "test@test.edu"
      );

      const issuerInfo = await veriCredRegistry.getIssuerInfo(issuer.address);
      expect(issuerInfo.name).to.equal("Test University");
      expect(issuerInfo.isActive).to.be.true;
      expect(issuerInfo.isVerified).to.be.false;

      await veriCredRegistry.connect(admin).verifyIssuer(issuer.address);
      const verifiedIssuerInfo = await veriCredRegistry.getIssuerInfo(issuer.address);
      expect(verifiedIssuerInfo.isVerified).to.be.true;
    });

    it("Should authorize issuer for credential types", async function () {
      await veriCredRegistry.connect(admin).authorizeIssuerForCredentialType(
        issuer.address,
        "Bachelor Degree"
      );

      const isAuthorized = await veriCredRegistry.isIssuerAuthorized(
        issuer.address,
        "Bachelor Degree"
      );
      expect(isAuthorized).to.be.true;
    });

    it("Should return all credential types", async function () {
      const credentialTypes = await veriCredRegistry.getAllCredentialTypes();
      expect(credentialTypes.length).to.be.greaterThan(0);
      expect(credentialTypes).to.include("Bachelor Degree");
    });
  });

  describe("VeriCredNFT", function () {
    beforeEach(async () => {
      // Register issuer in NFT contract
      await veriCredNFT.connect(admin).registerIssuer(
        issuer.address,
        "Test University",
        JSON.stringify({ description: "Test university for credentials" })
      );
    });

    it("Should deploy with correct admin", async function () {
      const adminRole = await veriCredNFT.ADMIN_ROLE();
      expect(await veriCredNFT.hasRole(adminRole, admin.address)).to.be.true;
    });

    it("Should register issuer", async function () {
      const issuerRole = await veriCredNFT.ISSUER_ROLE();
      expect(await veriCredNFT.hasRole(issuerRole, issuer.address)).to.be.true;
    });

    it("Should issue credential", async function () {
      const credentialData = {
        credentialType: "Bachelor of Science",
        issuerName: "Test University",
        holderName: "John Doe",
        issuanceDate: Math.floor(Date.now() / 1000),
        expirationDate: 0, // Never expires
        isRevoked: false,
        credentialId: "TESTUNI-2024-001",
        dataHash: ethers.keccak256(ethers.toUtf8Bytes("test-credential-data"))
      };

      const tokenURI = "https://test.edu/credentials/metadata/001";

      await veriCredNFT.connect(issuer).issueCredential(
        student.address,
        credentialData,
        tokenURI
      );

      // Check that NFT was minted
      expect(await veriCredNFT.balanceOf(student.address)).to.equal(1);
      expect(await veriCredNFT.ownerOf(1)).to.equal(student.address);

      // Check credential data
      const storedCredential = await veriCredNFT.credentials(1);
      expect(storedCredential.credentialType).to.equal("Bachelor of Science");
      expect(storedCredential.holderName).to.equal("John Doe");
      expect(storedCredential.credentialId).to.equal("TESTUNI-2024-001");
    });

    it("Should verify credential", async function () {
      const [isValid, credential] = await veriCredNFT.verifyCredential(1);
      expect(isValid).to.be.true;
      expect(credential.credentialType).to.equal("Bachelor of Science");
    });

    it("Should revoke credential", async function () {
      await veriCredNFT.connect(issuer).revokeCredential(1, "Test revocation");
      
      const [isValid] = await veriCredNFT.verifyCredential(1);
      expect(isValid).to.be.false;

      const credential = await veriCredNFT.credentials(1);
      expect(credential.isRevoked).to.be.true;
    });

    it("Should prevent duplicate credential IDs", async function () {
      const credentialData = {
        credentialType: "Master of Science",
        issuerName: "Test University",
        holderName: "Jane Doe",
        issuanceDate: Math.floor(Date.now() / 1000),
        expirationDate: 0,
        isRevoked: false,
        credentialId: "TESTUNI-2024-001", // Same ID as before
        dataHash: ethers.keccak256(ethers.toUtf8Bytes("test-credential-data-2"))
      };

      await expect(
        veriCredNFT.connect(issuer).issueCredential(
          student.address,
          credentialData,
          "https://test.edu/credentials/metadata/002"
        )
      ).to.be.revertedWith("Credential ID already used");
    });

    it("Should prevent transfers (soulbound)", async function () {
      // Try to transfer the credential from student to verifier
      await expect(
        veriCredNFT.connect(student).transferFrom(student.address, verifier.address, 1)
      ).to.be.revertedWith("Credentials are non-transferable");
    });

    it("Should get credentials by owner", async function () {
      const credentials = await veriCredNFT.getCredentialsByOwner(student.address);
      expect(credentials.length).to.equal(1);
      expect(credentials[0]).to.equal(1);
    });

    it("Should return total supply", async function () {
      const totalSupply = await veriCredNFT.totalSupply();
      expect(totalSupply).to.equal(1);
    });
  });

  describe("Integration Tests", function () {
    it("Should work with expired credentials", async function () {
      // Issue an expired credential
      const credentialData = {
        credentialType: "Temporary Certificate",
        issuerName: "Test University",
        holderName: "Alice Smith",
        issuanceDate: Math.floor(Date.now() / 1000) - 86400, // Yesterday
        expirationDate: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago (expired)
        isRevoked: false,
        credentialId: "TESTUNI-2024-002",
        dataHash: ethers.keccak256(ethers.toUtf8Bytes("expired-credential-data"))
      };

      await veriCredNFT.connect(issuer).issueCredential(
        student.address,
        credentialData,
        "https://test.edu/credentials/metadata/002"
      );

      const tokenId = 2;
      const [isValid] = await veriCredNFT.verifyCredential(tokenId);
      expect(isValid).to.be.false; // Should be invalid due to expiration

      const isExpired = await veriCredNFT.isCredentialExpired(tokenId);
      expect(isExpired).to.be.true;
    });

    it("Should handle never-expiring credentials", async function () {
      const credentialData = {
        credentialType: "Lifetime Achievement",
        issuerName: "Test University",
        holderName: "Bob Johnson",
        issuanceDate: Math.floor(Date.now() / 1000),
        expirationDate: 0, // Never expires
        isRevoked: false,
        credentialId: "TESTUNI-2024-003",
        dataHash: ethers.keccak256(ethers.toUtf8Bytes("lifetime-credential-data"))
      };

      await veriCredNFT.connect(issuer).issueCredential(
        student.address,
        credentialData,
        "https://test.edu/credentials/metadata/003"
      );

      const tokenId = 3;
      const isExpired = await veriCredNFT.isCredentialExpired(tokenId);
      expect(isExpired).to.be.false;
    });
  });
});
