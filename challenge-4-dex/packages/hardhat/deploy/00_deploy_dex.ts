import { parseEther } from "viem";
import { artifacts, deployScript } from "../rocketh/deploy.js";

/**
 * Deploys "Balloons" and "DEX".
 *
 * On localhost, the deployer account is the one that comes with Hardhat, which is already funded.
 *
 * When deploying to live networks (e.g `yarn deploy --network sepolia`), the deployer account
 * should have sufficient balance to pay for the gas fees for contract creation.
 *
 * You can generate a random account with `yarn generate` which will fill DEPLOYER_PRIVATE_KEY_ENCRYPTED
 * in the .env file (used in hardhat.config.ts).
 * Run `yarn account` to check the deployer balance on every network.
 */
export default deployScript(
  async ({ deploy, execute, read, namedAccounts }) => {
    const { deployer } = namedAccounts;

    const balloons = await deploy("Balloons", {
      account: deployer,
      artifact: artifacts.Balloons,
      args: [],
    });

    const dex = await deploy("DEX", {
      account: deployer,
      artifact: artifacts.DEX,
      args: [balloons.address],
    });

    // Send 10 BAL to the wallet used in the frontend.
    // Set FRONTEND_ADDRESS in packages/hardhat/.env (defaults to the deployer, which already holds BAL).
    const frontendAddress = (process.env.FRONTEND_ADDRESS || deployer) as `0x${string}`;
    if (frontendAddress.toLowerCase() !== deployer.toLowerCase()) {
      await execute(balloons, {
        functionName: "transfer",
        args: [frontendAddress, parseEther("10")],
        account: deployer,
      });
    }

    // Seed the pool with equal amounts of ETH and BAL.
    // Testnet ETH is scarce, so INIT_LIQUIDITY can lower the default of 5 (e.g. INIT_LIQUIDITY=0.01).
    const initLiquidity = parseEther(process.env.INIT_LIQUIDITY || "5");
    const totalLiquidity = await read(dex, { functionName: "totalLiquidity", args: [] });
    if (totalLiquidity === 0n) {
      console.log(`Approving DEX (${dex.address}) to take Balloons from main account...`);
      await execute(balloons, { functionName: "approve", args: [dex.address, initLiquidity], account: deployer });
      console.log("INIT exchange...");
      await execute(dex, { functionName: "init", args: [initLiquidity], value: initLiquidity, account: deployer });
    }
  },
  // Tags are useful if you have multiple deploy files and only want to run one of them.
  // e.g. yarn deploy --tags DEX
  { tags: ["Balloons", "DEX"] },
);
