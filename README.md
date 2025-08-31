# 🎓 VeriCred - Tamper-Proof Credential Verification

<div align="center">
  <img alt="VeriCred Logo" src="https://via.placeholder.com/800x200/1e293b/60a5fa?text=VeriCred+-+Blockchain+Credential+Verification" width="100%">
</div>

<div align="center">
  <strong>Empowering emerging markets with blockchain-based credential verification on Lisk</strong>
</div>

<br />

VeriCred is a tamper-proof credential verification platform built on Lisk Layer-2. It enables educational institutions, employers, and certification bodies to issue verifiable digital credentials that cannot be forged, altered, or lost.

## 🌟 Features

- 🛡️ **Tamper-Proof**: Credentials stored on blockchain cannot be altered or forged
- ⚡ **Instant Verification**: Verify any credential in seconds without contacting the issuer
- 💰 **Cost Effective**: Low transaction costs on Lisk Layer-2 enable global accessibility
- 🌍 **Global Reach**: Accessible from anywhere with just an internet connection
- 🎓 **Soulbound NFTs**: Non-transferable tokens ensure credentials stay with rightful owners
- 🏢 **Issuer Registry**: Verified institutions can issue credentials with full transparency

## 🚀 Live Demo

- **Frontend**: [VeriCred Platform](http://localhost:3000)
- **Contracts**: Deployed on Lisk Sepolia Testnet
- **Block Explorer**: [View on Lisk Sepolia](https://sepolia-blockscout.lisk.com/)

## 📋 Contract Addresses (Lisk Sepolia)

| Contract         | Address                                      | Description                          |
| ---------------- | -------------------------------------------- | ------------------------------------ |
| VeriCredRegistry | `0xfcDB4564c18A9134002b9771816092C9693622e3` | Manages issuers and credential types |
| VeriCredNFT      | `0x927b167526bAbB9be047421db732C663a0b77B11` | Issues and manages credential NFTs   |

## 🎯 Use Cases

### 🎓 Educational Institutions

- Issue tamper-proof diplomas and certificates
- Reduce administrative burden of verification requests
- Enable students to instantly prove qualifications
- Combat credential fraud and forgery

### 🏢 Employers & Organizations

- Instantly verify candidate qualifications
- Reduce hiring risks and costs
- Issue professional certifications
- Create transparent development paths

### 🌍 Emerging Markets

- Access to global credential verification
- Enable cross-border education and employment
- Reduce barriers to international opportunities
- Build trust in local institutions

## 🛠 Technology Stack

- **Blockchain**: Lisk (Optimistic Layer-2)
- **Smart Contracts**: Solidity with OpenZeppelin security
- **Frontend**: Next.js 14 with TypeScript
- **Development**: Hardhat, Scaffold-Lisk
- **Authentication**: RainbowKit, Wagmi
- **Styling**: Tailwind CSS, DaisyUI

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │  Smart Contract │    │   Lisk L2       │
│   (Next.js)     │◄──►│   (Solidity)    │◄──►│  (Blockchain)   │
│                 │    │                 │    │                 │
│ • Issue UI      │    │ • VeriCredNFT   │    │ • Low Cost Tx   │
│ • Verify UI     │    │ • Registry      │    │ • Fast Finality │
│ • Wallet        │    │ • Access Control│    │ • OP Stack      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (>= v18.17)
- [Yarn](https://yarnpkg.com/)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/GeorgeNode/VeriCred.git
   cd VeriCred
   yarn install
   ```

2. **Environment Setup**

   ```bash
   cd packages/hardhat
   cp .env.example .env
   # Add your private key and Alchemy API key
   ```

3. **Run Local Development**

   ```bash
   # Terminal 1: Start local blockchain
   yarn chain

   # Terminal 2: Deploy contracts
   yarn deploy

   # Terminal 3: Start frontend
   yarn start
   ```

4. **Visit the App**
   Open [http://localhost:3000](http://localhost:3000) in your browser

### Automated Setup

Use our automated setup script for guided deployment:

```bash
# Run comprehensive setup wizard
yarn setup

# Check deployment status
yarn status

# Validate before deployment
yarn checklist
```

## 📖 How It Works

### 1. **Issuer Registration**

Authorized institutions register in the VeriCredRegistry contract with admin approval.

### 2. **Credential Issuance**

Verified issuers mint soulbound NFTs containing credential metadata to recipient wallets.

### 3. **Instant Verification**

Anyone can verify credential authenticity by checking the blockchain record.

### 4. **Tamper-Proof Storage**

All credential data is immutably stored on Lisk, preventing fraud and forgery.

## 🧪 Testing

Run comprehensive tests:

```bash
# Run all tests
yarn test

# Test with gas reporting
yarn test:gas

# Test coverage
yarn test:coverage
```

## 🌐 Deployment

### Lisk Sepolia Testnet

1. **Get testnet funds**

   - [Superchain Faucet](https://app.optimism.io/faucet)
   - [Paradigm Faucet](https://faucet.paradigm.xyz/)

2. **Deploy to testnet**

   ```bash
   yarn deploy --network liskSepolia
   ```

3. **Verify contracts**
   ```bash
   yarn verify --network liskSepolia
   ```

### Mainnet Deployment

1. **Security audit** (recommended)
2. **Update environment variables**
3. **Deploy with multi-sig** (recommended)

```bash
yarn deploy --network lisk
```

## 🔧 Smart Contract API

### VeriCredRegistry

```solidity
// Add authorized issuer
function addIssuer(address issuer) external onlyOwner

// Add credential type
function addCredentialType(string name, string description) external onlyOwner

// Verify credential
function verifyCredential(uint256 tokenId) external view returns (bool)
```

### VeriCredNFT

```solidity
// Issue credential
function issueCredential(
    address recipient,
    uint256 credentialTypeId,
    uint256 expiresAt,
    string metadata
) external onlyIssuer

// Check validity
function isValidCredential(uint256 tokenId) external view returns (bool)

// Revoke credential
function revokeCredential(uint256 tokenId) external onlyIssuer
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🎉 Hackathon Submission

This project was built for the **Lisk Hackathon**, focusing on:

- **Theme**: Emerging markets and global accessibility
- **Innovation**: Tamper-proof credential verification
- **Impact**: Reducing fraud and enabling opportunities
- **Technical Excellence**: Production-ready smart contracts
- **User Experience**: Intuitive and accessible interface

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Lisk](https://lisk.com/) for the Layer-2 infrastructure
- [Scaffold-Lisk](https://github.com/LiskHQ/scaffold-lisk) for the development framework
- [OpenZeppelin](https://openzeppelin.com/) for security standards
- The entire Lisk and Ethereum communities

## 📞 Contact

- **Project**: [VeriCred](https://github.com/GeorgeNode/VeriCred)
- **Developer**: GeorgeNode
- **Email**: george.uche2024@gmail.com
- **Social**: [@GeorgeNode](https://github.com/GeorgeNode)

---

<div align="center">
  <strong>🌍 Building trust in credentials, one verification at a time</strong>
</div>
