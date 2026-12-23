import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;
    const diceGame = env.get("DiceGame");

    const riggedRoll = await env.deploy("RiggedRoll", {
      account: deployer,
      artifact: artifacts.RiggedRoll,
      args: [diceGame.address],
    });

    // Wallet used in the frontend, so it can call withdraw().
    // Set FRONTEND_ADDRESS in packages/hardhat/.env (defaults to the deployer).
    const owner = (process.env.FRONTEND_ADDRESS || deployer) as `0x${string}`;
    if (owner.toLowerCase() !== deployer.toLowerCase()) {
      await env.execute(riggedRoll, {
        functionName: "transferOwnership",
        args: [owner],
        account: deployer,
      });
    }
  },
  { tags: ["RiggedRoll"] },
);
