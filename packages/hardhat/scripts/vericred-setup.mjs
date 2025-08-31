#!/usr/bin/env node

/**
 * VeriCred Deployment Automation Script
 * This script automates the complete setup and deployment of VeriCred system
 */

import { execa } from "execa";
import inquirer from "inquirer";
import * as fs from "fs";
import { ethers } from "ethers";

const LISK_SEPOLIA_FAUCET = "https://app.optimism.io/faucet";
const LISK_DOCS = "https://docs.lisk.com/";

async function checkPrerequisites() {
  console.log("🔍 Checking prerequisites...");
  
  // Check if .env exists
  if (!fs.existsSync("./.env")) {
    console.log("❌ No deployer account found. Generating one...");
    await execa("yarn", ["generate"], { stdio: "inherit" });
  } else {
    console.log("✅ Deployer account exists");
  }

  // Show account info
  console.log("\n📊 Current deployer account:");
  await execa("yarn", ["account"], { stdio: "inherit" });
}

async function setupOptions() {
  const answers = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What would you like to do?",
      choices: [
        { name: "🚀 Full Setup (Deploy to Lisk Sepolia)", value: "full" },
        { name: "🧪 Local Development (Deploy to Hardhat)", value: "local" },
        { name: "🔧 Run Tests Only", value: "test" },
        { name: "📊 Check Account Balance", value: "balance" },
        { name: "💰 Get Testnet Funds", value: "faucet" },
        { name: "🔄 Redeploy Contracts", value: "redeploy" },
        { name: "🎯 Deploy to Multiple Networks", value: "multi" },
      ],
    },
  ]);

  return answers.action;
}

async function runTests() {
  console.log("🧪 Running comprehensive VeriCred tests...");
  await execa("yarn", ["compile"], { stdio: "inherit" });
  await execa("yarn", ["test"], { stdio: "inherit" });
}

async function deployToLiskSepolia() {
  console.log("🚀 Deploying VeriCred to Lisk Sepolia testnet...");
  
  // First check if we have funds
  console.log("💰 Checking Lisk Sepolia balance...");
  await execa("yarn", ["account"], { stdio: "inherit" });
  
  const { confirmed } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirmed",
      message: "Do you have enough Lisk Sepolia ETH for deployment? (Need ~0.01 ETH)",
      default: false,
    },
  ]);

  if (!confirmed) {
    console.log("❌ Please get testnet funds first:");
    console.log(`🔗 Superchain Faucet: ${LISK_SEPOLIA_FAUCET}`);
    console.log(`📚 Lisk Docs: ${LISK_DOCS}`);
    console.log("\nAlternative faucets:");
    console.log("🔗 https://faucet.paradigm.xyz/ (requires GitHub)");
    console.log("🔗 https://sepolia-faucet.pk910.de/ (PoW faucet)");
    return;
  }

  // Compile contracts
  console.log("🔨 Compiling contracts...");
  await execa("yarn", ["compile"], { stdio: "inherit" });

  // Deploy to Lisk Sepolia
  console.log("🌐 Deploying to Lisk Sepolia testnet...");
  await execa("yarn", ["deploy", "--network", "liskSepolia"], { stdio: "inherit" });

  console.log("\n🎉 Deployment Complete!");
  await showDeploymentInfo();
}

async function deployLocal() {
  console.log("🏠 Setting up local development environment...");
  
  // Start local blockchain in background
  console.log("⚡ Starting local Hardhat blockchain...");
  const localChain = execa("yarn", ["chain"], { stdio: "pipe" });
  
  // Wait a bit for the chain to start
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Deploy to local network
  console.log("🚀 Deploying to local network...");
  await execa("yarn", ["deploy", "--network", "localhost"], { stdio: "inherit" });
  
  console.log("\n✅ Local environment ready!");
  console.log("🔗 Local blockchain: http://127.0.0.1:8545");
  console.log("💻 You can now start the frontend with: yarn start");
  
  return localChain;
}

async function deployMultiple() {
  console.log("🌍 Multi-network deployment...");
  await execa("yarn", ["deploy", "--network-options"], { stdio: "inherit" });
}

async function showDeploymentInfo() {
  console.log("\n📋 Deployment Information:");
  
  const deploymentsPath = "./deployments/liskSepolia";
  if (fs.existsSync(deploymentsPath)) {
    const files = fs.readdirSync(deploymentsPath);
    const contracts = files.filter(f => f.endsWith('.json') && !f.startsWith('.'));
    
    console.log("🎯 Deployed Contracts on Lisk Sepolia:");
    for (const contractFile of contracts) {
      const contractData = JSON.parse(fs.readFileSync(`${deploymentsPath}/${contractFile}`, 'utf8'));
      console.log(`  📄 ${contractFile.replace('.json', '')}: ${contractData.address}`);
    }
    
    console.log("\n🔗 Useful Links:");
    console.log("🌐 Lisk Sepolia Explorer: https://sepolia-blockscout.lisk.com/");
    console.log("📚 Lisk Documentation: https://docs.lisk.com/");
    console.log("💬 Lisk Community: https://t.me/lisk_community");
  }
}

async function getFaucetInfo() {
  console.log("💰 Getting testnet funds for VeriCred deployment:");
  console.log("\n🔗 Recommended Faucets for Lisk Sepolia:");
  console.log(`1. Superchain Faucet: ${LISK_SEPOLIA_FAUCET}`);
  console.log("2. Paradigm Faucet: https://faucet.paradigm.xyz/ (requires GitHub)");
  console.log("3. PoW Faucet: https://sepolia-faucet.pk910.de/ (proof of work)");
  
  console.log("\n📋 Your wallet address:");
  await execa("yarn", ["account"], { stdio: "inherit" });
  
  console.log("\n💡 Tips:");
  console.log("• You need approximately 0.01-0.02 ETH for full deployment");
  console.log("• VeriCred contracts are optimized for low gas usage");
  console.log("• Deployment includes both VeriCredRegistry and VeriCredNFT contracts");
}

async function main() {
  console.log("🎓 VeriCred - Tamper-Proof Credential Verification System");
  console.log("🌍 Building on Lisk for emerging markets\n");

  await checkPrerequisites();
  
  const action = await setupOptions();
  
  switch (action) {
    case "full":
      await runTests();
      await deployToLiskSepolia();
      break;
      
    case "local":
      await runTests();
      const localChain = await deployLocal();
      
      const { startFrontend } = await inquirer.prompt([
        {
          type: "confirm",
          name: "startFrontend",
          message: "Start the frontend development server?",
          default: true,
        },
      ]);
      
      if (startFrontend) {
        console.log("🎨 Starting frontend...");
        await execa("yarn", ["start"], { stdio: "inherit" });
      }
      break;
      
    case "test":
      await runTests();
      break;
      
    case "balance":
      await execa("yarn", ["account"], { stdio: "inherit" });
      break;
      
    case "faucet":
      await getFaucetInfo();
      break;
      
    case "redeploy":
      await runTests();
      await deployToLiskSepolia();
      break;
      
    case "multi":
      await runTests();
      await deployMultiple();
      break;
      
    default:
      console.log("❌ Invalid option");
  }
  
  console.log("\n🎉 VeriCred automation complete!");
  console.log("📚 Next steps:");
  console.log("• Start the frontend: yarn start");
  console.log("• Run tests: yarn test");
  console.log("• Deploy to other networks: yarn deploy --network-options");
}

main().catch(error => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
