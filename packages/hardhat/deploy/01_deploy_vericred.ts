import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys the VeriCred smart contract system
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployVeriCred: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  /*
    On localhost, the deployer account is the one that comes with Hardhat, which is already funded.

    When deploying to live networks (e.g `yarn deploy --network sepolia`), the deployer account
    should have sufficient balance to pay for the gas fees for contract creation.

    You can generate a random account with `yarn generate` which will fill DEPLOYER_PRIVATE_KEY
    with a random private key in the .env file (then used on hardhat.config.ts)
    You can run the `yarn account` command to check your balance in every network.
  */
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🚀 Deploying VeriCred Smart Contract System...");
  console.log("📧 Deployer:", deployer);

  // Deploy VeriCredRegistry first
  console.log("\n📋 Deploying VeriCredRegistry...");
  const veriCredRegistry = await deploy("VeriCredRegistry", {
    from: deployer,
    // Constructor arguments: initialAdmin
    args: [deployer],
    log: true,
    // autoMine: can be passed to the deploy function to make the deployment process faster on local networks by
    // automatically mining the contract deployment transaction. There is no effect on live networks.
    autoMine: true,
  });

  // Get the deployed contract to interact with it after deploying.
  const veriCredRegistryContract = await hre.ethers.getContract<Contract>("VeriCredRegistry", deployer);
  console.log("✅ VeriCredRegistry deployed at:", await veriCredRegistryContract.getAddress());

  // Deploy VeriCredNFT
  console.log("\n🎫 Deploying VeriCredNFT...");
  const veriCredNFT = await deploy("VeriCredNFT", {
    from: deployer,
    // Constructor arguments: initialAdmin
    args: [deployer],
    log: true,
    autoMine: true,
  });

  // Get the deployed contract to interact with it after deploying.
  const veriCredNFTContract = await hre.ethers.getContract<Contract>("VeriCredNFT", deployer);
  console.log("✅ VeriCredNFT deployed at:", await veriCredNFTContract.getAddress());

  // Setup initial configuration
  console.log("\n⚙️ Setting up initial configuration...");

  try {
    // Register the deployer as an issuer for testing purposes
    console.log("🧪 Registering deployer as test issuer...");
    await veriCredRegistryContract.registerIssuer(
      deployer,
      "Lisk University",
      "Global",
      "https://lisk.com",
      "education@lisk.com"
    );
    
    await veriCredRegistryContract.verifyIssuer(deployer);
    
    // Authorize deployer for all credential types for testing
    const credentialTypes = await veriCredRegistryContract.getAllCredentialTypes();
    for (const credType of credentialTypes) {
      await veriCredRegistryContract.authorizeIssuerForCredentialType(deployer, credType);
    }
    
    // Grant issuer role to deployer in the NFT contract
    await veriCredNFTContract.registerIssuer(
      deployer,
      "Lisk University", 
      JSON.stringify({
        description: "Premier blockchain education institution",
        location: "Global",
        founded: "2024",
        accreditation: "International Blockchain Education Consortium"
      })
    );

    console.log("  ✅ Deployer registered as test issuer");

    // Display contract addresses and important information
    console.log("\n🎉 VeriCred Smart Contract System Deployed Successfully!");
    console.log("============================================================");
    console.log(`📋 VeriCredRegistry: ${await veriCredRegistryContract.getAddress()}`);
    console.log(`🎫 VeriCredNFT: ${await veriCredNFTContract.getAddress()}`);
    console.log(`👤 Admin/Deployer: ${deployer}`);
    console.log("============================================================");
    
    console.log("\n📊 System Status:");
    const allIssuers = await veriCredRegistryContract.getAllIssuers();
    const verifiedIssuers = await veriCredRegistryContract.getVerifiedIssuers();
    const allCredTypes = await veriCredRegistryContract.getAllCredentialTypes();
    
    console.log(`  • Total Registered Issuers: ${allIssuers.length}`);
    console.log(`  • Verified Issuers: ${verifiedIssuers.length}`);
    console.log(`  • Available Credential Types: ${allCredTypes.length}`);
    console.log(`  • Total Credentials Issued: ${await veriCredNFTContract.totalSupply()}`);

    console.log("\n🎓 Available Credential Types:");
    for (const credType of allCredTypes) {
      console.log(`  • ${credType}`);
    }

    console.log("\n✅ Ready to issue tamper-proof credentials on Lisk blockchain!");
    
  } catch (error) {
    console.error("❌ Error during setup:", error);
    throw error;
  }
};

export default deployVeriCred;

// Tags are useful if you have multiple deploy files and only want to run one of them.
// e.g. yarn deploy --tags VeriCred
deployVeriCred.tags = ["VeriCred"];
