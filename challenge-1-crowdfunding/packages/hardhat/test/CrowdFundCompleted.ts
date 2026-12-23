import { network } from "hardhat";
import { expect } from "chai";
import type { CrowdFund, FundingRecipient } from "../types/ethers-contracts/index.js";

// Side quest "It's a trap!": nothing may enter or leave the contract once the recipient has been funded.
describe("CrowdFund: after the recipient is funded", function () {
  it("rejects contribute, direct transfers, withdraw and execute with AlreadyCompleted", async function () {
    const { ethers, networkHelpers } = await network.create();
    const [owner] = await ethers.getSigners();

    const recipient = (await (
      await ethers.getContractFactory("FundingRecipient")
    ).deploy()) as unknown as FundingRecipient;
    const crowdFund = (await (
      await ethers.getContractFactory("CrowdFund")
    ).deploy(await recipient.getAddress())) as unknown as CrowdFund;
    const crowdFundAddress = await crowdFund.getAddress();

    await crowdFund.contribute({ value: ethers.parseEther("1") });
    await networkHelpers.time.increaseTo((await crowdFund.deadline()) + 1n);
    await crowdFund.execute();
    expect(await recipient.completed()).to.equal(true);

    await expect(crowdFund.contribute({ value: 1n })).to.be.revertedWithCustomError(crowdFund, "AlreadyCompleted");
    await expect(owner.sendTransaction({ to: crowdFundAddress, value: 1n })).to.be.revertedWithCustomError(
      crowdFund,
      "AlreadyCompleted",
    );
    await expect(crowdFund.withdraw()).to.be.revertedWithCustomError(crowdFund, "AlreadyCompleted");
    await expect(crowdFund.execute()).to.be.revertedWithCustomError(crowdFund, "AlreadyCompleted");
    expect(await ethers.provider.getBalance(crowdFundAddress)).to.equal(0n);
  });
});
