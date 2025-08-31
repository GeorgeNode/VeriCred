#!/usr/bin/env node

/**
 * VeriCred Deployment Status Summary
 * Shows current deployment status and contract information
 */

import * as fs from "fs";
import * as path from "path";

const NETWORKS = {
  liskSepolia: {
    name: "Lisk Sepolia Testnet",
    explorer: "https://sepolia-blockscout.lisk.com",
    chainId: 4202,
    rpc: "https://rpc.sepolia-api.lisk.com"
  },
  localhost: {
    name: "Local Hardhat",
    explorer: "http://localhost:8545",
    chainId: 31337,
    rpc: "http://127.0.0.1:8545"
  }
};

function getDeploymentInfo(networkName) {
  const deploymentsPath = `./deployments/${networkName}`;
  
  if (!fs.existsSync(deploymentsPath)) {
    return null;
  }

  const info = {
    network: networkName,
    contracts: {},
    deployer: null,
    timestamp: null
  };

  try {
    // Get deployer info
    const chainIdFile = path.join(deploymentsPath, ".chainId");
    if (fs.existsSync(chainIdFile)) {
      info.chainId = fs.readFileSync(chainIdFile, "utf8").trim();
    }

    // Get contract deployments
    const files = fs.readdirSync(deploymentsPath);
    const contractFiles = files.filter(f => f.endsWith('.json') && !f.startsWith('.'));

    for (const contractFile of contractFiles) {
      const contractName = contractFile.replace('.json', '');
      const contractPath = path.join(deploymentsPath, contractFile);
      const contractData = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
      
      info.contracts[contractName] = {
        address: contractData.address,
        deployer: contractData.receipt?.from || "Unknown",
        blockNumber: contractData.receipt?.blockNumber || "Unknown",
        gasUsed: contractData.receipt?.gasUsed || "Unknown",
        timestamp: new Date(contractData.timestamp || 0).toISOString()
      };
      
      if (!info.deployer) {
        info.deployer = contractData.receipt?.from;
      }
      
      if (!info.timestamp || contractData.timestamp > info.timestamp) {
        info.timestamp = contractData.timestamp;
      }
    }

  } catch (error) {
    console.error(`Error reading deployment info for ${networkName}:`, error.message);
  }

  return info;
}

function formatGasUsed(gasUsed) {
  if (typeof gasUsed === 'string' && gasUsed !== 'Unknown') {
    return parseInt(gasUsed).toLocaleString();
  }
  return gasUsed;
}

function formatAddress(address) {
  if (!address || address === 'Unknown') return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function displayDeploymentSummary() {
  console.log("🎓 VeriCred Deployment Status");
  console.log("=" + "=".repeat(40));

  let hasDeployments = false;

  for (const [networkKey, networkInfo] of Object.entries(NETWORKS)) {
    const deployment = getDeploymentInfo(networkKey);
    
    if (deployment && Object.keys(deployment.contracts).length > 0) {
      hasDeployments = true;
      
      console.log(`\n🌐 ${networkInfo.name}`);
      console.log("-".repeat(30));
      console.log(`📍 Chain ID: ${deployment.chainId || networkInfo.chainId}`);
      console.log(`🔗 Explorer: ${networkInfo.explorer}`);
      console.log(`👤 Deployer: ${formatAddress(deployment.deployer)}`);
      
      if (deployment.timestamp) {
        console.log(`📅 Last Deployment: ${new Date(deployment.timestamp).toLocaleString()}`);
      }

      console.log("\n📋 Deployed Contracts:");
      
      for (const [contractName, contractInfo] of Object.entries(deployment.contracts)) {
        console.log(`\n  📄 ${contractName}`);
        console.log(`     Address: ${contractInfo.address}`);
        console.log(`     Block: ${contractInfo.blockNumber}`);
        console.log(`     Gas Used: ${formatGasUsed(contractInfo.gasUsed)}`);
        
        if (networkInfo.explorer && contractInfo.address) {
          const explorerUrl = `${networkInfo.explorer}/address/${contractInfo.address}`;
          console.log(`     🔗 View: ${explorerUrl}`);
        }
      }
    }
  }

  if (!hasDeployments) {
    console.log("\n❌ No deployments found");
    console.log("\n💡 To deploy VeriCred:");
    console.log("   yarn setup          # Interactive setup");
    console.log("   yarn checklist      # Pre-deployment check");
    console.log("   yarn deploy --network liskSepolia");
  }

  console.log("\n" + "=".repeat(50));
}

function displayContractInterfaces() {
  console.log("\n🔧 Contract Interfaces");
  console.log("-".repeat(30));

  // VeriCredRegistry interface
  console.log("\n📋 VeriCredRegistry:");
  console.log("  • addIssuer(address issuer)");
  console.log("  • removeIssuer(address issuer)"); 
  console.log("  • addCredentialType(string name, string description)");
  console.log("  • verifyCredential(uint256 tokenId) → bool");
  console.log("  • getCredentialMetadata(uint256 tokenId) → (issuer, credentialType, issuedAt, expiresAt)");

  console.log("\n🎓 VeriCredNFT:");
  console.log("  • issueCredential(address recipient, uint256 credentialTypeId, uint256 expiresAt, string metadata)");
  console.log("  • revokeCredential(uint256 tokenId)");
  console.log("  • isValidCredential(uint256 tokenId) → bool");
  console.log("  • getCredentialDetails(uint256 tokenId) → (issuer, holder, credentialType, issuedAt, expiresAt, revoked)");
}

function displayUsageExamples() {
  console.log("\n💡 Usage Examples");
  console.log("-".repeat(30));
  
  console.log("\n🚀 Quick Commands:");
  console.log("  yarn setup           # Interactive deployment wizard");
  console.log("  yarn checklist       # Pre-deployment validation");
  console.log("  yarn test            # Run comprehensive tests");
  console.log("  yarn account         # Show deployer account & balance");
  console.log("  yarn generate        # Create new deployer account");

  console.log("\n🎯 Deployment Commands:");
  console.log("  yarn deploy --network liskSepolia    # Deploy to Lisk Sepolia");
  console.log("  yarn deploy --network localhost       # Deploy locally");
  console.log("  yarn chain                           # Start local blockchain");

  console.log("\n🔧 Development:");
  console.log("  yarn compile         # Compile contracts");
  console.log("  yarn lint            # Code quality check");
  console.log("  yarn format          # Format code");

  console.log("\n🌍 Frontend Integration:");
  console.log("  # After deployment, TypeScript definitions are auto-generated");
  console.log("  # Frontend can import from: ../hardhat/deployments/<network>/<Contract>.json");
}

async function main() {
  displayDeploymentSummary();
  displayContractInterfaces();
  displayUsageExamples();
  
  console.log("\n🎉 VeriCred is ready for global credential verification!");
  console.log("🌍 Empowering emerging markets with tamper-proof credentials on Lisk");
}

main().catch(error => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
